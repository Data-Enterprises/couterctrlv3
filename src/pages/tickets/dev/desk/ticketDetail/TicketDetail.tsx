// Hooks
import { useMemo, useRef, useState } from "react";
import { useFollowThread, usePolling, useTicketsCtx } from "../../hooks";

// Redux
import { openClosing } from "../../../../../features/dev/devTicketsSlice";

// Utils
import { STATUS_LABEL, attachmentProblem } from "../../utils/ticketsUtils";
import { storesOf, visibleComments } from "../../utils";
import { sameStores, scopeByCompany, scopeCount } from "../scope/utils";

// Interfaces
import type { DeskTab } from "./interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";
import TicketHeader from "../../components/TicketHeader";
import Thread from "../../components/conversation/Thread";
import Composer from "../../components/conversation/Composer";
import ScopeTab from "../scope/ScopeTab";
import DeskFacts from "./components/DeskFacts";
import ManageBar from "./components/ManageBar";
import ClosedStrip from "./components/ClosedStrip";
import TicketTabs from "./components/TicketTabs";

/** The desk's open ticket: header, facts and controls, then Conversation (thread and reply box) or Scope. It checks the ticket every five seconds. */
const TicketDetail = () => {
  const ctx = useTicketsCtx();
  const [draft, setDraft] = useState<string>("");
  const [internal, setInternal] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [filesOpen, setFilesOpen] = useState<boolean>(false);
  const [tab, setTab] = useState<DeskTab>("conversation");
  /** The scope being edited; null while it is only read. */
  const [scopeDraft, setScopeDraft] = useState<number[] | null>(null);
  const [leaving, setLeaving] = useState<boolean>(false);
  const picker = useRef<HTMLInputElement>(null);
  // Until the server stops sending them, other people's internal notes are dropped here.
  const comments = useMemo(() => visibleComments(ctx.comments, ctx.userid), [ctx.comments, ctx.userid]);
  const { thread, wasAtBottom } = useFollowThread(comments.length);
  usePolling(ctx.poll, 5000, ctx.selectedId !== null);

  const ticket = ctx.detail;
  const stores = useMemo(() => (ticket ? storesOf(ticket) : []), [ticket]);

  // Opening a ticket: its header and thread as bars, where they will land.
  if (!ticket && ctx.detailLoading) {
    return (
      <div aria-busy="true" className="cc-panel flex-1 min-h-0 shadow-lg gap-3 p-5">
        <SkeletonStatus label="Opening the ticket" />
        <Bar w="55%" h={18} />
        <Bar w="35%" h={10} />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-1.5 pt-3">
            <Bar w="30%" h={10} />
            <Bar h={48} />
          </div>
        ))}
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-0 flex-1">
        <EmptyPrompt title="Pick a ticket" />
      </div>
    );
  }

  const closed = ticket.status === "closed";

  // Leaving Scope with unsaved changes asks first.
  const pickTab = (next: DeskTab) => {
    if (next === tab) return;
    const ids = stores.map((s) => s.storeid);
    if (scopeDraft !== null && !sameStores(scopeDraft, ids)) {
      setLeaving(true);
      return;
    }
    setScopeDraft(null);
    setLeaving(false);
    setTab(next);
  };

  // On a closed ticket a reply reopens it first; a note leaves it closed.
  const send = async () => {
    if (closed && !internal) {
      if (await ctx.reopenAndSend(draft)) setDraft("");
      return;
    }
    ctx.reply(draft, internal);
    setDraft("");
    setInternal(false);
  };

  const chooseFile = (file: File | undefined) => {
    if (!file) return;
    const problem = attachmentProblem(file, ctx.lookups?.attachments);
    setFileError(problem);
    if (!problem) ctx.attach(file);
  };

  const statusOptions = (
    ctx.lookups?.statuses ?? ["open", "in_progress", "waiting", "closed"]
  ).map((s) => ({ value: s, label: STATUS_LABEL[s] }));

  // No empty row here: SelectFilter draws one from `placeholder` already.
  const assigneeOptions = ctx.assignees
    .filter((a) => a.is_active || a.userid === ticket.assignee_id)
    .map((a) => ({
      value: String(a.userid),
      // An inactive tech still renders, so a ticket assigned to someone
      // since deactivated shows a name rather than a gap.
      label: a.is_active ? a.name : `${a.name} (inactive)`,
    }));

  return (
    <section className="cc-panel min-h-0 flex-1 shadow-lg">
      <TicketHeader ticket={ticket} />

      <div className="flex flex-none flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-line_hair bg-brand_paper px-4 py-2.5">
        <DeskFacts ticket={ticket} showTech={!ctx.canManage} />
        {ctx.canManage && (
          <ManageBar
            ticket={ticket}
            userid={ctx.userid}
            working={ctx.working}
            assigneeOptions={assigneeOptions}
            statusOptions={statusOptions}
            assign={ctx.assign}
            markInternal={ctx.markInternal}
            canFileInternal={ctx.canFileInternal}
            move={ctx.move}
            onClosing={() => ctx.dispatch(openClosing(true))}
          />
        )}
      </div>

      {closed && <ClosedStrip ticket={ticket} />}

      <TicketTabs
        tab={tab}
        onTab={pickTab}
        messages={comments.length}
        scope={scopeCount(scopeByCompany(stores).length, stores.length)}
        editing={scopeDraft !== null}
      />

      {tab === "scope" ? (
        <ScopeTab
          ticket={ticket}
          draft={scopeDraft}
          setDraft={setScopeDraft}
          leaving={leaving}
          onDiscard={() => {
            setScopeDraft(null);
            setLeaving(false);
            setTab("conversation");
          }}
          onKeep={() => setLeaving(false)}
        />
      ) : (
        <>
          <Thread
            thread={thread}
            wasAtBottom={wasAtBottom}
            attachments={ctx.attachments}
            comments={comments}
            userid={ctx.userid}
            detailLoading={ctx.detailLoading}
            openAttachment={ctx.openAttachment}
            filesOpen={filesOpen}
            setFilesOpen={setFilesOpen}
          />
          {/* On a closed ticket only the desk's managers write: a reply reopens it. */}
          {(!closed || ctx.canManage) && (
            <Composer
              draft={draft}
              setDraft={setDraft}
              isTech={ctx.isTech}
              canManage={ctx.canManage}
              internal={internal}
              setInternal={setInternal}
              fileError={fileError}
              picker={picker}
              chooseFile={chooseFile}
              working={ctx.working}
              send={() => void send()}
              closed={closed}
            />
          )}
        </>
      )}
    </section>
  );
};

export default TicketDetail;
