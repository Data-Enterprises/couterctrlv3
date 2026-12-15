// Utils
import { parseServerTime, isMine, isUnassigned } from "../../../utils/ticketsUtils";
import { companyText, storeChipText, storesOf } from "../../../utils";

// Interfaces
import type { Ticket, TicketComment, TicketStatus } from "../../../../../../api/tickets";
import type { DeskSection, LastWord } from "../../../../../../features/dev/devTicketsSlice";
import type { AgeTone, DeskGroup, SavedView } from "../interfaces";

/** Closed has its own folder in the rail, so it is not one of the statuses
 *  you narrow an open pile by. */
export const STATUSES: TicketStatus[] = ["open", "in_progress", "waiting"];

export const PRIORITIES = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

/** The desk's parts, as the header's switch shows them. */
export const DESK_SECTIONS: { key: DeskSection; label: string }[] = [
  { key: "queue", label: "Queue" },
  { key: "closed", label: "Closed" },
  { key: "techs", label: "Techs" },
];

/** The open queue's groups, in the order they are worked. */
export const QUEUE_GROUPS: { key: string; name: string }[] = [
  { key: "needs", name: "Needs response" },
  { key: "unassigned", name: "Unassigned" },
  { key: "progress", name: "In progress" },
  { key: "waiting", name: "Waiting on the customer" },
];

/** Each age tone's look. */
export const AGE_TONE: Record<AgeTone, string> = {
  crit: "bg-severity_critical_bg text-severity_critical_text",
  watch: "bg-severity_watch_bg text-severity_watch_text",
  none: "text-content",
};

const HOUR = 3600000;

/**
 * Who wrote a thread's last public message. The opener's description is the
 * first message, so a ticket nobody has answered reads as the client's.
 */
export const lastWordOf = (
  comments: TicketComment[],
  ticket: Ticket,
  deskIds: Set<number>,
): Omit<LastWord, "updated"> => {
  const last = [...comments].reverse().find((c) => !c.is_internal);
  if (!last) return { at: ticket.created_at, client: true };
  const desk = last.userid === ticket.assignee_id || deskIds.has(last.userid);
  return { at: last.created_at, client: !desk };
};

/** The tickets whose thread has to be read to know who wrote last: assigned, open, a client's, and changed since. */
export const needsReading = (
  tickets: Ticket[],
  lastWord: Record<number, LastWord>,
): Ticket[] =>
  tickets.filter(
    (t) =>
      t.status !== "closed" &&
      !t.is_internal &&
      !isUnassigned(t) &&
      lastWord[t.id]?.updated !== t.updated_at,
  );

/** A client wrote last on a ticket a tech has. An Internal ticket has no client. */
export const needsResponse = (
  ticket: Ticket,
  lastWord: Record<number, LastWord>,
): boolean => {
  const word = lastWord[ticket.id];
  return (
    !ticket.is_internal &&
    !isUnassigned(ticket) &&
    ticket.status !== "closed" &&
    word !== undefined &&
    word.updated === ticket.updated_at &&
    word.client
  );
};

/** Which open group a ticket sits in. */
export const queueGroupOf = (
  ticket: Ticket,
  lastWord: Record<number, LastWord>,
): string => {
  if (isUnassigned(ticket)) return "unassigned";
  if (needsResponse(ticket, lastWord)) return "needs";
  return ticket.status === "waiting" ? "waiting" : "progress";
};

/** What a row's age counts from: the client's last word, when a new ticket came in, or its last change. */
export const sinceOf = (
  ticket: Ticket,
  group: string,
  lastWord: Record<number, LastWord>,
): string =>
  group === "needs"
    ? (lastWord[ticket.id]?.at ?? ticket.updated_at)
    : group === "unassigned"
      ? ticket.created_at
      : ticket.updated_at;

/** The queue in its groups, oldest first in each; empty groups left out. Closed is one list, newest first. */
export const deskGroups = (
  rows: Ticket[],
  lastWord: Record<number, LastWord>,
  section: DeskSection,
): DeskGroup[] => {
  if (section === "closed") return closedGroups(rows);
  return QUEUE_GROUPS.map((g) => ({
    ...g,
    rows: rows
      .filter((t) => queueGroupOf(t, lastWord) === g.key)
      .sort(
        (a, b) =>
          parseServerTime(sinceOf(a, g.key, lastWord)) -
          parseServerTime(sinceOf(b, g.key, lastWord)),
      ),
  })).filter((g) => g.rows.length > 0);
};

/** The closed list's groups, by when each closed. */
export const CLOSED_GROUPS = [
  { key: "today", name: "Today" },
  { key: "week", name: "This week" },
  { key: "month", name: "This month" },
  { key: "older", name: "Older" },
];

/** Which closed group a closing falls in: today, since Monday, since the 1st, or older. */
export const closedGroupOf = (iso: string, now = new Date()): string => {
  const at = parseServerTime(iso);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  if (at >= today.getTime()) return "today";
  if (at >= monday.getTime()) return "week";
  if (at >= first.getTime()) return "month";
  return "older";
};

/** Closed tickets in Today, This week, This month and Older, newest first; empty groups dropped. */
export const closedGroups = (rows: Ticket[], now = new Date()): DeskGroup[] => {
  const closedAt = (t: Ticket) => t.closed_at ?? t.updated_at;
  const sorted = [...rows].sort(
    (a, b) => parseServerTime(closedAt(b)) - parseServerTime(closedAt(a)),
  );
  return CLOSED_GROUPS.map((g) => ({
    ...g,
    rows: sorted.filter((t) => closedGroupOf(closedAt(t), now) === g.key),
  })).filter((g) => g.rows.length > 0);
};

/** An age as the queue shows it: 5m, 3h, 2d, 3w. */
export const ageText = (iso: string, now = Date.now()): string => {
  const at = parseServerTime(iso);
  if (Number.isNaN(at)) return "";
  const mins = Math.max(0, Math.floor((now - at) / 60000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return days < 14 ? `${days}d` : `${Math.floor(days / 7)}w`;
};

/** Watch at a day, critical at three: only for Needs response. */
export const ageTone = (iso: string, group: string, now = Date.now()): AgeTone => {
  if (group !== "needs") return "none";
  const hours = (now - parseServerTime(iso)) / HOUR;
  return hours >= 72 ? "crit" : hours >= 24 ? "watch" : "none";
};

/** Whether a ticket is in a saved view. The four fixed views are the tabs; a company view is any of its stores' companies. */
export const inView = (ticket: Ticket, view: string): boolean => {
  if (!view.startsWith("co:")) return true;
  const id = Number(view.slice(3));
  return storesOf(ticket).some((s) => s.company === id);
};

/** The rail: All open, Mine, Unassigned, Urgent, then a view per company with open tickets. */
export const savedViews = (tickets: Ticket[], userid: number): SavedView[] => {
  const open = tickets.filter((t) => t.status !== "closed");
  const companies = new Map<number, string>();
  open.forEach((t) =>
    storesOf(t).forEach((s) => {
      if (s.company != null && s.company_name) {
        companies.set(s.company, s.company_name.trim());
      }
    }),
  );
  return [
    { key: "all", label: "All open", count: open.length },
    { key: "mine", label: "Mine", count: open.filter((t) => isMine(t, userid)).length },
    { key: "unassigned", label: "Unassigned", count: open.filter(isUnassigned).length },
    { key: "urgent", label: "Urgent", count: open.filter((t) => t.priority === "urgent").length },
    ...[...companies.entries()]
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([id, name], i) => ({
        key: `co:${id}`,
        label: name,
        count: open.filter((t) => inView(t, `co:${id}`)).length,
        ...(i === 0 ? { caption: "Companies" } : {}),
      })),
  ];
};

/** A row's second line after the number: the company (unless the view is one) and the stores. */
export const rowScope = (ticket: Ticket, showCompany: boolean): string =>
  [showCompany ? companyText(ticket) : "", storeChipText(storesOf(ticket))]
    .filter(Boolean)
    .join(" | ");
