// Hooks
import { useCallback, useEffect, useState } from "react";
import { useAppDispatch } from "../../../../../../hooks";
import { useDevApi } from "../../../../../../hooks/useDevApi";

// Redux
import { upsertTicket } from "../../../../../../features/dev/devTicketsSlice";

// API
import {
  assignTicket,
  listTechCandidates,
  listTicketTechs,
  ticketFailed,
  type TechCandidate,
  type TechCandidatesResp,
  type Ticket,
  type TicketTechsResp,
  type TicketTech,
} from "../../../../../../api/tickets";

/** The roster, and for someone who can add techs, who could be added. `load` reads both again. */
export const useRoster = (canManageTechs: boolean) => {
  const { url, token } = useDevApi();
  const [techs, setTechs] = useState<TicketTech[] | null>(null);
  const [candidates, setCandidates] = useState<TechCandidate[]>([]);
  const [problem, setProblem] = useState<string | null>(null);

  const load = useCallback(() => {
    setProblem(null);
    listTicketTechs(url, token)
      .then((resp) => {
        const j = resp.data as TicketTechsResp;
        if (ticketFailed(j)) setProblem("The roster could not be read.");
        else setTechs(j.techs ?? []);
      })
      .catch(() => setProblem("The roster could not be read."));
    // Only someone who can add pays for the list.
    if (!canManageTechs) return;
    listTechCandidates(url, token)
      .then((resp) => {
        const j = resp.data as TechCandidatesResp;
        if (!ticketFailed(j)) setCandidates(j.candidates ?? []);
      })
      .catch(() => {
        /* Adding is simply unavailable; the roster still reads. */
      });
  }, [url, token, canManageTechs]);

  useEffect(load, [load]);

  return { techs, candidates, problem, load };
};

/** Hands tickets to a tech one at a time with the assign call. Resolves to the numbers of any that did not move. */
export const useReassign = () => {
  const dispatch = useAppDispatch();
  const { url, token } = useDevApi();
  return async (tickets: Ticket[], assigneeId: number): Promise<string[]> => {
    const failed: string[] = [];
    for (const t of tickets) {
      try {
        const resp = await assignTicket(url, token, t.id, assigneeId);
        if (ticketFailed(resp.data) || !resp.data.ticket) failed.push(t.ticket_number);
        else dispatch(upsertTicket(resp.data.ticket));
      } catch {
        failed.push(t.ticket_number);
      }
    }
    return failed;
  };
};
