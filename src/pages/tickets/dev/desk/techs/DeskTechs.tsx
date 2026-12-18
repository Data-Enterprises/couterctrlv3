// Hooks
import { useMemo, useState } from "react";
import { useTicketsCtx } from "../../hooks";
import { useDevApi } from "../../../../../hooks/useDevApi";
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useReassign, useRoster } from "./hooks";

// Redux
import { setDeskSection } from "../../../../../features/dev/devTicketsSlice";

// API
import {
  createTicketTech,
  ticketFailed,
  updateTicketTech,
  type Ticket,
  type TechWriteResp,
} from "../../../../../api/tickets";

// Utils
import { techMatches } from "./utils";

// Interfaces
import type { TechChanges } from "./interfaces";

// Components
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";
import HeaderIconButton from "../../../../../components-dev/HeaderIconButton";
import { XMarkIcon } from "@heroicons/react/20/solid";
import DeskHeader from "../components/DeskHeader";
import TechList from "./components/TechList";
import TechRecord from "./components/TechRecord";
import AddTech from "./components/AddTech";

/** The desk's Techs: the roster beside a picked tech's record and tickets, or Add a tech. Only canManageTechs changes anything. */
const DeskTechs = () => {
  const ctx = useTicketsCtx();
  const { url, token } = useDevApi();
  const toast = useToast();
  const { techs, candidates, problem, load } = useRoster(ctx.canManageTechs);
  const reassign = useReassign();
  const [query, setQuery] = useState<string>("");
  const [pick, setPick] = useState<number | null>(null);
  const [adding, setAdding] = useState<boolean>(false);
  const [working, setWorking] = useState<boolean>(false);
  const [moveError, setMoveError] = useState<string | null>(null);

  // A tech reads the desk as it is; a programmer also sees who is off it.
  const roster = useMemo(
    () => (techs === null ? null : ctx.canManageTechs ? techs : techs.filter((t) => t.is_active)),
    [techs, ctx.canManageTechs],
  );
  const shown = (roster ?? []).filter((t) => techMatches(t, query));
  const tech = (roster ?? []).find((t) => t.tech_id === pick) ?? null;
  const held = useMemo(
    () => (tech ? ctx.tickets.filter((t) => t.assignee_id === tech.userid && t.status !== "closed") : []),
    [tech, ctx.tickets],
  );

  // The assign picker lists active techs, so it is stale once the roster moves.
  const changed = (said: string) => {
    toast.success(said);
    load();
    ctx.loadAssignees();
  };

  const write = async (call: () => Promise<{ data: unknown }>, said: (j: TechWriteResp) => string) => {
    setWorking(true);
    try {
      const j = (await call()).data as TechWriteResp;
      if (ticketFailed(j)) {
        toast.error(j.msg ?? "That did not stick.");
        return null;
      }
      changed(said(j));
      return j;
    } catch {
      toast.error("That did not stick.");
      return null;
    } finally {
      setWorking(false);
    }
  };

  const save = (changes: TechChanges) => {
    if (!tech) return;
    void write(
      () => updateTicketTech(url, token, tech.tech_id, changes),
      () =>
        changes.is_active === false
          ? `${tech.name} is off the desk`
          : changes.is_active
            ? `${tech.name} is back on the desk`
            : `${tech.name} is saved`,
    );
  };

  const add = async (body: { userid: number; display_name?: string; tech_code?: string }) => {
    const j = await write(
      () => createTicketTech(url, token, body),
      (r) => `${r.tech?.name ?? "They"} ${r.reactivated ? "is back on the desk" : "is on the desk"}`,
    );
    if (!j) return;
    setAdding(false);
    setPick(j.tech?.tech_id ?? null);
  };

  const move = async (tickets: Ticket[], assigneeId: number) => {
    setMoveError(null);
    setWorking(true);
    const failed = await reassign(tickets, assigneeId);
    setWorking(false);
    if (failed.length) setMoveError(`${failed.join(", ")} did not move.`);
    load();
    ctx.loadAssignees();
  };

  const onPick = (techId: number) => {
    setPick(techId);
    setAdding(false);
    setMoveError(null);
  };

  return (
    <>
      <section className="cc-panel h-full w-[400px] flex-none shadow-lg xl:w-[440px] 2xl:w-[560px]">
        <DeskHeader
          section="techs"
          onSection={(s) => ctx.dispatch(setDeskSection(s))}
          pending={false}
          onRefresh={load}
          onAdd={
            ctx.canManageTechs
              ? () => {
                  setAdding(true);
                  setPick(null);
                }
              : undefined
          }
        />
        <TechList
          roster={roster}
          shown={shown}
          query={query}
          setQuery={setQuery}
          pick={pick}
          onPick={onPick}
          problem={problem}
        />
      </section>

      {adding ? (
        <section className="cc-panel max-h-full w-[480px] flex-none self-start shadow-lg">
          <div className="cc-navy-panel-header flex-none">
            <div className="flex min-h-[26px] items-center gap-2">
              <span className="flex-1 text-[13px] cc-navy-title">Add a tech</span>
              <HeaderIconButton onClick={() => setAdding(false)} title="Cancel adding a tech">
                <XMarkIcon className="h-3.5 w-3.5" />
              </HeaderIconButton>
            </div>
          </div>
          <AddTech
            candidates={candidates}
            techs={techs ?? []}
            working={working}
            onCancel={() => setAdding(false)}
            onConfirm={(body) => void add(body)}
          />
        </section>
      ) : tech ? (
        <TechRecord
          tech={tech}
          techs={techs ?? []}
          held={held}
          canManageTechs={ctx.canManageTechs}
          working={working}
          moveError={moveError}
          onClose={() => setPick(null)}
          onSave={save}
          onMove={(tickets, assigneeId) => void move(tickets, assigneeId)}
        />
      ) : (
        <div className="min-h-0 flex-1">
          <EmptyPrompt title="Pick a tech" />
        </div>
      )}
    </>
  );
};

export default DeskTechs;
