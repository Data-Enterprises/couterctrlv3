// Utils
import { isUnassigned, parseServerTime, stampText } from "../../utils/ticketsUtils";
import { storesOf } from "../../utils";

// Interfaces
import type { Ticket, TicketComment } from "../../../../../api/tickets";
import type { ClientGroup, ClientStep, ClientView } from "../interfaces";

/** The segment in the list's header. */
export const CLIENT_VIEWS: { key: ClientView; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "closed", label: "Closed" },
];

/** The open view's groups, in the order a client works down them. Every open
 *  ticket lands in exactly one. */
const OPEN_GROUPS: {
  key: string;
  name: string;
  holds: (t: Ticket) => boolean;
}[] = [
  { key: "reply", name: "Needs your reply", holds: (t) => t.status === "waiting" },
  { key: "progress", name: "In progress", holds: (t) => t.status === "in_progress" },
  { key: "tech", name: "With a tech", holds: (t) => t.status === "open" && !isUnassigned(t) },
  { key: "wait", name: "Waiting for a tech", holds: (t) => t.status === "open" && isUnassigned(t) },
];

/** When a closed ticket closed, as yyyy-mm in the reader's own time. */
const closedMonth = (t: Ticket) => {
  const at = new Date(parseServerTime(t.closed_at ?? t.updated_at));
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}`;
};

const monthName = (key: string) =>
  new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" },
  );

/**
 * The list's groups, empty ones left out: by where each ticket stands when
 * open, by the month it closed (newest first) when closed.
 */
export const clientGroups = (tickets: Ticket[], view: ClientView): ClientGroup[] => {
  if (view === "open") {
    const open = tickets.filter((t) => t.status !== "closed");
    return OPEN_GROUPS.map((g) => ({
      key: g.key,
      name: g.name,
      rows: open.filter(g.holds),
    })).filter((g) => g.rows.length > 0);
  }
  const closed = tickets.filter((t) => t.status === "closed");
  const months = [...new Set(closed.map(closedMonth))].sort().reverse();
  return months.map((m) => ({
    key: m,
    name: monthName(m),
    rows: closed.filter((t) => closedMonth(t) === m),
  }));
};

/**
 * Which groups are open: the reader's own picks once they have made any;
 * until then only the first group with tickets (Needs your reply, when it has
 * some), the rest folded.
 */
export const openGroupKeys = (
  groups: ClientGroup[],
  picked: string[] | null,
): string[] => picked ?? (groups[0] ? [groups[0].key] : []);

/** The open keys after one group is opened or folded. */
export const toggleGroup = (open: string[], key: string): string[] =>
  open.includes(key) ? open.filter((k) => k !== key) : [...open, key];

/** A row's second line: who opened it (when not you), its store or stores,
 *  and its category. */
export const rowLine = (ticket: Ticket, userid: number) => {
  const stores = storesOf(ticket);
  return [
    ticket.opened_by === userid ? "" : ticket.opened_by_name,
    stores.length > 1 ? `${stores.length} stores` : (stores[0]?.store_name ?? ""),
    ticket.category_name ?? "No category",
  ]
    .filter(Boolean)
    .join(" | ");
};

/** Where the New ticket form joins what happened to where it was sent from. */
const TRAILER = "\n\n\u2014\n";

/** What the opener wrote, without the line about where it was sent from. */
export const messageOf = (text: string) => text.split(TRAILER)[0];

/**
 * Where it was sent from, as chips a client can read: the page, the store or
 * group, the dates. Store and group ids, and the store numbers already in the
 * names, are left out.
 */
export const sentFrom = (description: string): string[] => {
  const tail = description.split(TRAILER)[1];
  if (!tail) return [];
  return tail
    .split(" \u00b7 ")
    .map((part) =>
      part
        .replace(/^seen on /, "")
        .replace(/ #\d+ \(storeid \d+\)/g, "")
        .trim(),
    )
    .filter((part) => part && !/^(#\d+|storeid \d+|group \d+)$/.test(part));
};

/** The thread a client reads: the opening message without its Sent from line. */
export const clientThread = (
  comments: TicketComment[],
  description: string,
): TicketComment[] => {
  let done = false;
  return comments.map((c) => {
    if (done || c.comment !== description) return c;
    done = true;
    return { ...c, comment: messageOf(c.comment) };
  });
};

/** How each way of closing reads to a client (the desk keeps its own words). */
const OUTCOME: Record<string, string> = {
  fixed: "Fixed",
  config: "Settings changed",
  user_error: "Explained",
  no_action: "No change needed",
  duplicate: "Already reported",
};

/** How it was closed, in a client's words, or null when the tech picked none. */
export const clientOutcome = (ticket: Ticket): string | null => {
  const label = ticket.labels?.find((l) => l.name.startsWith("type:"));
  return label ? (OUTCOME[label.name.slice("type:".length)] ?? null) : null;
};

/** The facts row under the header. */
export const clientFacts = (ticket: Ticket, userid: number) => [
  {
    label: "Opened by",
    value: ticket.opened_by === userid ? "You" : ticket.opened_by_name,
  },
  { label: "Opened", value: stampText(ticket.created_at) },
  { label: "Category", value: ticket.category_name ?? "Not set" },
  { label: "Tech", value: ticket.assigned_tech ?? "Unassigned" },
];

/** "Where it stands", top to bottom. */
export const stepsOf = (ticket: Ticket): ClientStep[] => {
  const outcome = clientOutcome(ticket);
  const working = ticket.status === "in_progress" || ticket.status === "waiting";
  return [
    { key: "opened", name: "Opened", sub: stampText(ticket.created_at), done: true },
    {
      key: "tech",
      name: ticket.assigned_tech ? `With ${ticket.assigned_tech}` : "Waiting for a tech",
      sub: "",
      done: !isUnassigned(ticket),
    },
    {
      key: "work",
      name: ticket.status === "waiting" ? "Waiting on your reply" : "Being worked on",
      sub: working ? `Updated ${stampText(ticket.updated_at)}` : "",
      done: ticket.status !== "open",
    },
    {
      key: "closed",
      name: ticket.status === "closed" && outcome ? `Closed | ${outcome}` : "Closed",
      sub: ticket.closed_at ? stampText(ticket.closed_at) : "",
      done: ticket.status === "closed",
    },
  ];
};
