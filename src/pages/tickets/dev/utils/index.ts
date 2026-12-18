// Utils
import { PROGRAMMER_LEVEL } from "../../../../utils/userLevels";

// Interfaces
import type {
  Ticket,
  TicketComment,
  TicketScope,
  TicketStore,
  TicketStoreOption,
  TicketTech,
} from "../../../../api/tickets";
import type { Store } from "../../../../interfaces";
import type { StoreCompanyGroup, TicketReader } from "../interfaces";

/** The thread as one reader sees it: an internal note shows only to whoever wrote it. */
export const visibleComments = (comments: TicketComment[], userid: number): TicketComment[] =>
  comments.filter((c) => !c.is_internal || c.userid === userid);

/**
 * Who may mark a ticket internal: an active ticket tech, or a programmer. The
 * server refuses anyone else, so DCR staff who file internal tickets go on the
 * roster.
 */
export const canMarkInternal = (
  ticketTech: TicketTech | null,
  userLevel: number,
): boolean => Boolean(ticketTech?.is_active) || userLevel >= PROGRAMMER_LEVEL;

/**
 * Which list groups are open: the reader's own picks once they have made any;
 * until then only the first group with tickets, the rest folded.
 */
export const openGroupKeys = (
  groups: { key: string }[],
  picked: string[] | null,
): string[] => picked ?? (groups[0] ? [groups[0].key] : []);

/** The open keys after one group is opened or folded. */
export const toggleGroup = (open: string[], key: string): string[] =>
  open.includes(key) ? open.filter((k) => k !== key) : [...open, key];

/**
 * The stores a ticket is about, and who that lets see it. The server scopes by
 * them; empty means "Not about a store". These helpers only draw and ask.
 */

/** A ticket's stores, safe before the API sends them. */
export const storesOf = (ticket: Ticket): TicketStore[] => ticket.stores ?? [];

/**
 * The companies a ticket is about, from its stores, in store order: "B and T"
 * or "Houchens, Food Giant". Empty for a store-less ticket. Never the ticket's
 * own `company`, which was the opener's until 3 Dec 2026.
 */
export const companyText = (ticket: Ticket): string =>
  [
    ...new Set(
      storesOf(ticket)
        .map((s) => s.company_name?.trim() ?? "")
        .filter(Boolean),
    ),
  ].join(", ");

/**
 * The compact form for a queue row: `S&C Foods 54 · +3`. One store name then
 * a count, so a ticket about a whole group does not wrap. The name already
 * carries the store's number.
 */
export const storeChipText = (stores: TicketStore[], shown = 1): string => {
  if (stores.length === 0) return "";
  const head = stores.slice(0, shown).map((s) => s.store_name);
  const rest = stores.length - shown;
  return rest > 0 ? [...head, `+${rest}`].join(" · ") : head.join(" · ");
};

/**
 * Whether this reader may see a ticket: the server's rule checked again here,
 * so a server that sends too much still shows nothing it should not.
 *
 * - The desk (`canViewAll`) sees every ticket.
 * - Nobody else sees an internal ticket.
 * - Below Manager (`own`): only what they opened.
 * - Manager and Owner: also a ticket naming one of their stores. A store-less
 *   ticket is let through, since the server's roll-up (staff below Manager who
 *   share a store) needs who works where, which the page does not hold.
 */
export const canSeeTicket = (ticket: Ticket, reader: TicketReader): boolean => {
  if (reader.canViewAll) return true;
  if (ticket.is_internal) return false;
  if (ticket.opened_by === reader.userid) return true;
  if (reader.scope === "own") return false;
  const stores = storesOf(ticket);
  return (
    stores.length === 0 || stores.some((s) => reader.storeIds.has(s.storeid))
  );
};

/** The full form, for the ticket's own header. */
export const storeFullText = (stores: TicketStore[]): string =>
  stores.length === 0
    ? "Not about a store"
    : stores.map((s) => s.store_name).join(", ");

/**
 * What the inbox is showing, in words, from the server's `scope` (never from
 * a level).
 */
export const SCOPE_TEXT: Record<TicketScope, string> = {
  own: "Tickets you opened.",
  stores:
    "Tickets you opened, tickets about your stores, and tickets your stores' staff filed without a store.",
  all: "Every ticket.",
};

/** The inbox heading for someone off the desk. */
export const SCOPE_HEADING: Record<TicketScope, string> = {
  own: "Your tickets",
  stores: "Your stores' tickets",
  all: "Queue",
};

/** Store numbers sort as numbers: 2, 5, 27, 136 rather than 136, 2, 27.
 *  A store with no number sorts first rather than throwing. */
const byNumber = (a: { store_number: string }, b: { store_number: string }) => {
  const na = a.store_number ?? "";
  const nb = b.store_number ?? "";
  return (
    (parseInt(na, 10) || 0) - (parseInt(nb, 10) || 0) || na.localeCompare(nb)
  );
};

/**
 * The filer's own stores, as the New Ticket picker's options: their `assigned`
 * stores from sign-in, the same set the server files against.
 */
export const assignedAsOptions = (stores: Store[]): TicketStoreOption[] =>
  cleanStoreOptions(
    stores.map((s) => ({
      storeid: s.storeid,
      store_number: s.store_number,
      store_name: s.store_name,
      company: s.company ?? null,
      company_name: s.company_name,
      deactivated: Boolean(s.deactivated_at),
      selected: false,
    })),
  );

/**
 * The server's options with every text field a string. A store with no
 * company comes back with nulls, and one null broke the picker's sort.
 */
export const cleanStoreOptions = (
  raw: TicketStoreOption[],
): TicketStoreOption[] =>
  raw.map((o) => ({
    ...o,
    store_number: String(o.store_number ?? ""),
    store_name: o.store_name ?? "",
    company_name: o.company_name ?? "",
  }));

/**
 * The picker's list, a block per company (two companies can both have a
 * store 5). Closed stores go last: pickable, but rarely the one meant.
 */
export const groupByCompany = (
  options: TicketStoreOption[],
): StoreCompanyGroup[] => {
  const groups = new Map<number | null, StoreCompanyGroup>();
  for (const o of options) {
    const g = groups.get(o.company) ?? {
      company: o.company,
      company_name: o.company_name,
      stores: [],
    };
    g.stores.push(o);
    groups.set(o.company, g);
  }
  return (
    [...groups.values()]
      .map((g) => ({
        ...g,
        stores: [...g.stores].sort(
          (a, b) =>
            Number(a.deactivated) - Number(b.deactivated) || byNumber(a, b),
        ),
      }))
      // Stores with no company go last, as the server orders them.
      .sort(
        (a, b) =>
          Number(!a.company_name) - Number(!b.company_name) ||
          a.company_name.localeCompare(b.company_name),
      )
  );
};

/** Whether a store answers what was typed in the picker's search box. */
export const matchesStoreQuery = (o: TicketStoreOption, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    o.store_number.toLowerCase().includes(q.replace(/^#/, "")) ||
    o.store_name.toLowerCase().includes(q) ||
    o.company_name.toLowerCase().includes(q)
  );
};

/**
 * What the picker starts with: only stores the person can file against (a
 * shared group's store may not be, and the server would answer 400).
 *
 * - A store search ticks that store, if it is one of theirs.
 * - Someone with exactly one store, who is not a tech, gets it ticked and is
 *   not asked (`ask: false`).
 * - Everything else starts with nothing ticked.
 */
export const initialStorePicks = ({
  options,
  isTech,
  searchedStoreId,
}: {
  options: TicketStoreOption[];
  isTech: boolean;
  searchedStoreId: number | null;
}): { picked: number[]; ask: boolean } => {
  if (!isTech && options.length === 1) {
    return { picked: [options[0].storeid], ask: false };
  }
  const searched =
    searchedStoreId !== null &&
    options.some((o) => o.storeid === searchedStoreId)
      ? [searchedStoreId]
      : [];
  return { picked: searched, ask: true };
};

/**
 * Which options to list first for a group search: the group's stores that are
 * also theirs, or all of theirs when there are none.
 */
export const optionsForGroup = (
  options: TicketStoreOption[],
  groupStoreIds: number[],
): TicketStoreOption[] => {
  if (groupStoreIds.length === 0) return options;
  const inGroup = new Set(groupStoreIds);
  const mine = options.filter((o) => inGroup.has(o.storeid));
  return mine.length ? mine : options;
};

/**
 * Every store on the tickets in hand, for the queue's store filter.
 */
export const storesOnTickets = (tickets: Ticket[]): TicketStore[] => {
  const seen = new Map<number, TicketStore>();
  for (const t of tickets) {
    for (const s of storesOf(t)) seen.set(s.storeid, s);
  }
  return [...seen.values()].sort(byNumber);
};
