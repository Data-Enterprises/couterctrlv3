// Hooks
import { useEffect, useMemo, useRef } from "react";
import { useDevApi } from "../../../../../../hooks/useDevApi";
import { useTicketsCtx } from "../../../hooks";

// Redux
import { setLastWord } from "../../../../../../features/dev/devTicketsSlice";

// API
import {
  listTicketComments,
  ticketFailed,
  type TicketComment,
} from "../../../../../../api/tickets";

// Utils
import { lastWordOf, needsReading } from "../utils";

/** How many threads are read at once. */
const AT_ONCE = 4;

/**
 * Reads the thread of every assigned open ticket that changed since it was
 * last read, to know whether a client wrote last (Needs response). Answers are
 * kept in Redux against each ticket's updated_at, so only changed ones are read.
 */
export const useLastWord = () => {
  const ctx = useTicketsCtx();
  const { url, token } = useDevApi();
  const deskIds = useMemo(
    () => new Set(ctx.assignees.map((a) => a.userid)),
    [ctx.assignees],
  );
  const toRead = useMemo(
    () => needsReading(ctx.tickets, ctx.lastWord),
    [ctx.tickets, ctx.lastWord],
  );
  const inFlight = useRef<Set<number>>(new Set());
  const live = useRef<boolean>(true);

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  useEffect(() => {
    const fresh = toRead.filter((t) => !inFlight.current.has(t.id));
    if (fresh.length === 0) return;
    fresh.forEach((t) => inFlight.current.add(t.id));
    void (async () => {
      for (let i = 0; i < fresh.length; i += AT_ONCE) {
        await Promise.all(
          fresh.slice(i, i + AT_ONCE).map(async (t) => {
            let comments: TicketComment[] | null = null;
            try {
              const resp = await listTicketComments(url, token, t.id);
              if (!ticketFailed(resp.data)) comments = resp.data.comments ?? [];
            } catch {
              // Unread: it stays where its status puts it until it changes.
            }
            inFlight.current.delete(t.id);
            if (!live.current) return;
            const word = comments
              ? lastWordOf(comments, t, deskIds)
              : { at: t.updated_at, client: false };
            ctx.dispatch(setLastWord({ id: t.id, word: { ...word, updated: t.updated_at } }));
          }),
        );
      }
    })();
  }, [toRead]);
};
