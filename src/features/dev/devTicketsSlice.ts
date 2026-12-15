// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type {
  Ticket,
  TicketAssignee,
  TicketAttachment,
  TicketCaps,
  TicketComment,
  TicketLookups,
  TicketScope,
} from "../../api/tickets";

/**
 * The Client Help Desk.
 *
 * One page serving two views. Which one a person gets is not decided here and
 * not derived from their user level — it arrives with the data, as
 * `canViewAll` and `canManage` on every list and detail response. The page
 * reads those; nothing else is allowed to guess.
 */

/** All / Unassigned / Mine / Urgent, and the client's Open / Closed. Every
 *  one of them is a filter over rows already in hand. */
export type QueueTab = "all" | "unassigned" | "mine" | "urgent" | "closed";

/** The desk's three parts: the open queue, the closed tickets and the roster. */
export type DeskSection = "queue" | "closed" | "techs";

/** Who wrote a ticket's last public message, read from its thread. */
export interface LastWord {
  /** The ticket's updated_at when it was read: a newer one means read again. */
  updated: string;
  /** When that message was written. */
  at: string;
  /** Somebody off the desk wrote it, so the desk owes an answer. */
  client: boolean;
}

/** The tab a saved view reads; the company views narrow All open themselves. */
const tabOfView = (view: string): QueueTab =>
  view === "mine" || view === "unassigned" || view === "urgent" ? view : "all";

export interface TicketsState {
  loading: boolean;
  error: string | null;
  tickets: Ticket[];
  caps: TicketCaps;
  /**
   * Which tickets the server is showing this reader: their own, their
   * stores', their companies', or all. Null until a response says, and from
   * an API older than the store tiers.
   */
  scope: TicketScope | null;
  lookups: TicketLookups | null;
  assignees: TicketAssignee[];

  /** The open ticket, its thread and its files. */
  selectedId: number | null;
  detail: Ticket | null;
  comments: TicketComment[];
  attachments: TicketAttachment[];
  detailLoading: boolean;
  /**
   * The highest comment id already rendered — the whole of the polling
   * bookkeeping.
   *
   * Set when a ticket loads, when a poll brings comments, and when a reply is
   * posted. That last one matters: the POST hands back the comment, so it is
   * on screen immediately, and raising the mark is what stops the next poll
   * handing it back a second time.
   */
  lastCommentId: number;
  /**
   * A newer queue, fetched and deliberately not applied.
   *
   * The list sorts by updated_at, so refreshing it in place moves rows under
   * the hands of whoever is reaching for one. Held here and offered instead.
   */
  pending: Ticket[] | null;
  /** Set while a reply, an assign or a status change is in flight, so the
   *  thread cannot be double-posted. */
  working: boolean;

  tab: QueueTab;
  search: string;
  company: number | null;
  /**
   * The column filters, the same client-side pass the tabs make.
   *
   * Every field they read is already on the row, so a filter costs nothing
   * and the grid answers while someone is still reading down it.
   */
  filters: TicketFilters;

  newOpen: boolean;
  /** The closed ticket a new one follows up on, while the form is open for it. */
  newAbout: number | null;
  closingOpen: boolean;

  /** The server has answered once, so the page knows which view to draw. */
  answered: boolean;
  /**
   * The list groups the reader has open, by key ("reply", "2026-10"). Null
   * until they fold or open one: the list then opens its first group only.
   */
  openGroups: string[] | null;

  deskSection: DeskSection;
  /** The desk's saved view: all, mine, unassigned, urgent, or co:<company id>. */
  deskView: string;
  /** Who wrote last on each assigned open ticket, by ticket id. */
  lastWord: Record<number, LastWord>;
}

export interface TicketFilters {
  status: string[];
  priority: string[];
  title: string;
  company: string;
  openedBy: string;
  assignee: string;
  /** Storeids as strings, the picker's currency. A ticket matches if it
   *  names any of them. */
  stores: string[];
}

export const noFilters: TicketFilters = {
  status: [],
  priority: [],
  title: "",
  company: "",
  openedBy: "",
  assignee: "",
  stores: [],
};

export const initialState: TicketsState = {
  loading: false,
  error: null,
  tickets: [],
  caps: { canViewAll: false, canManage: false, canManageTechs: false },
  scope: null,
  lookups: null,
  assignees: [],
  selectedId: null,
  detail: null,
  comments: [],
  attachments: [],
  detailLoading: false,
  lastCommentId: 0,
  pending: null,
  working: false,
  tab: "all",
  search: "",
  company: null,
  filters: noFilters,
  newOpen: false,
  newAbout: null,
  closingOpen: false,
  answered: false,
  openGroups: null,
  deskSection: "queue",
  deskView: "all",
  lastWord: {},
};

const devTicketsSlice = createSlice({
  name: "devTickets",
  initialState,
  reducers: {
    startLoad: (state) => {
      state.loading = true;
      state.error = null;
    },
    setTickets: (
      state,
      action: PayloadAction<{
        tickets: Ticket[];
        caps: TicketCaps;
        scope?: TicketScope | null;
      }>,
    ) => {
      state.loading = false;
      state.tickets = action.payload.tickets;
      state.caps = action.payload.caps;
      state.scope = action.payload.scope ?? null;
      state.answered = true;
      // This IS the up-to-date list, so there is nothing left to offer.
      state.pending = null;
    },
    failLoad: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    setLookups: (state, action: PayloadAction<TicketLookups>) => {
      state.lookups = action.payload;
    },
    setAssignees: (state, action: PayloadAction<TicketAssignee[]>) => {
      state.assignees = action.payload;
    },

    selectTicket: (state, action: PayloadAction<number | null>) => {
      state.selectedId = action.payload;
      state.detailLoading = action.payload !== null;
      // Opening a ticket puts away a new one being written.
      if (action.payload !== null) {
        state.newOpen = false;
        state.newAbout = null;
      }
      // A different ticket's ids mean nothing here.
      state.lastCommentId = 0;
      if (action.payload === null) {
        state.detail = null;
        state.comments = [];
        state.attachments = [];
      }
    },
    setDetail: (
      state,
      action: PayloadAction<{
        ticket: Ticket;
        comments: TicketComment[];
        attachments: TicketAttachment[];
        caps: TicketCaps;
        scope?: TicketScope | null;
      }>,
    ) => {
      state.detailLoading = false;
      state.detail = action.payload.ticket;
      state.comments = action.payload.comments;
      state.attachments = action.payload.attachments;
      state.lastCommentId = action.payload.comments.reduce(
        (high, c) => (c.id > high ? c.id : high),
        0,
      );
      // The detail carries the flags too, and it is the more recent answer.
      state.caps = action.payload.caps;
      if (action.payload.scope) state.scope = action.payload.scope;
    },
    setAttachments: (state, action: PayloadAction<TicketAttachment[]>) => {
      state.attachments = action.payload;
    },
    failDetail: (state, action: PayloadAction<string>) => {
      state.detailLoading = false;
      state.error = action.payload;
    },
    /**
     * The open ticket answered 404: it has left this reader's view.
     *
     * New with the store tiers. A manager sees a ticket because it names one of
     * their stores, so a tech changing its stores, or the manager losing the
     * store, takes it away while it is open. That is not an error to retry:
     * the pane closes, the row goes, and the page says why.
     */
    lostTicket: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      state.tickets = state.tickets.filter((t) => t.id !== id);
      if (state.pending) {
        state.pending = state.pending.filter((t) => t.id !== id);
      }
      if (state.selectedId === id) {
        state.selectedId = null;
        state.detail = null;
        state.comments = [];
        state.attachments = [];
        state.detailLoading = false;
        state.lastCommentId = 0;
      }
      state.working = false;
      state.error = "That ticket is no longer in your view.";
    },

    startWork: (state) => {
      state.working = true;
      state.error = null;
    },
    endWork: (state) => {
      state.working = false;
    },
    /**
     * A ticket that has just changed, from whichever endpoint returned it.
     *
     * The list row is replaced in place rather than refetched, and moved to
     * the front, because the list is ordered by updated_at and anything that
     * returns a ticket has just bumped it.
     */
    upsertTicket: (state, action: PayloadAction<Ticket>) => {
      const next = action.payload;
      state.tickets = [
        next,
        ...state.tickets.filter((t) => t.id !== next.id),
      ];
      if (state.detail?.id === next.id) state.detail = next;
      state.working = false;
    },
    addComment: (state, action: PayloadAction<TicketComment>) => {
      state.comments = [...state.comments, action.payload];
      if (action.payload.id > state.lastCommentId) {
        state.lastCommentId = action.payload.id;
      }
      state.working = false;
    },
    /**
     * What a poll brought back.
     *
     * Ids already held are dropped rather than trusted away — a reply posted
     * and a poll in flight can cross, and the same comment appearing twice is
     * the one bug people notice immediately.
     */
    appendComments: (state, action: PayloadAction<TicketComment[]>) => {
      const known = new Set(state.comments.map((c) => c.id));
      const fresh = action.payload.filter((c) => !known.has(c.id));
      if (fresh.length === 0) return;
      state.comments = [...state.comments, ...fresh];
      state.lastCommentId = fresh.reduce(
        (high, c) => (c.id > high ? c.id : high),
        state.lastCommentId,
      );
    },
    /**
     * The ticket as a poll found it, without disturbing the thread.
     *
     * Separate from upsertTicket because that one ends a piece of work; a poll
     * is not work, and must never clear a spinner somebody else's reply is
     * waiting on.
     */
    refreshHeader: (state, action: PayloadAction<Ticket>) => {
      const next = action.payload;
      if (state.detail?.id === next.id) state.detail = next;
      state.tickets = state.tickets.map((t) => (t.id === next.id ? next : t));
    },
    /**
     * A queue a poll fetched — held only if it is genuinely different.
     *
     * The comparison happens HERE, against the state as it actually is,
     * rather than in the hook. An interval created once holds the closure it
     * was created with, so a comparison out there was measuring every poll
     * against the empty list the page started with, and announcing news on a
     * queue nobody had touched.
     */
    setPending: (state, action: PayloadAction<Ticket[]>) => {
      const next = action.payload;
      const held = new Map(state.tickets.map((t) => [t.id, t.updated_at]));
      const moved =
        next.length !== state.tickets.length ||
        next.some((t) => held.get(t.id) !== t.updated_at);
      state.pending = moved ? next : null;
    },
    /** Apply the held queue, which is the only thing that reorders it. */
    applyPending: (state) => {
      if (!state.pending) return;
      state.tickets = state.pending;
      state.pending = null;
    },

    setTab: (state, action: PayloadAction<QueueTab>) => {
      state.tab = action.payload;
    },
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setCompany: (state, action: PayloadAction<number | null>) => {
      state.company = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<TicketFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = noFilters;
    },
    openNew: (state, action: PayloadAction<boolean>) => {
      state.newOpen = action.payload;
      state.newAbout = null;
    },
    openFollowUp: (state, action: PayloadAction<number>) => {
      state.newOpen = true;
      state.newAbout = action.payload;
    },
    openClosing: (state, action: PayloadAction<boolean>) => {
      state.closingOpen = action.payload;
    },
    setOpenGroups: (state, action: PayloadAction<string[] | null>) => {
      state.openGroups = action.payload;
    },
    setDeskSection: (state, action: PayloadAction<DeskSection>) => {
      state.deskSection = action.payload;
      if (action.payload !== "techs") {
        state.tab =
          action.payload === "closed" ? "closed" : tabOfView(state.deskView);
      }
      state.openGroups = null;
    },
    setDeskView: (state, action: PayloadAction<string>) => {
      state.deskView = action.payload;
      state.tab = tabOfView(action.payload);
      state.openGroups = null;
    },
    setLastWord: (
      state,
      action: PayloadAction<{ id: number; word: LastWord }>,
    ) => {
      state.lastWord[action.payload.id] = action.payload.word;
    },
    resetTickets: () => initialState,
  },
});

export const {
  startLoad,
  setTickets,
  failLoad,
  setLookups,
  setAssignees,
  selectTicket,
  setDetail,
  setAttachments,
  failDetail,
  lostTicket,
  startWork,
  endWork,
  upsertTicket,
  addComment,
  appendComments,
  refreshHeader,
  setPending,
  applyPending,
  setTab,
  setSearch,
  setCompany,
  setFilters,
  clearFilters,
  openNew,
  openFollowUp,
  openClosing,
  setOpenGroups,
  setDeskSection,
  setDeskView,
  setLastWord,
  resetTickets,
} = devTicketsSlice.actions;

export default devTicketsSlice.reducer;
