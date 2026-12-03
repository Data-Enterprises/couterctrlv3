import axios from "axios";

/**
 * The Client Help Desk endpoints.
 *
 * Ported from the old `ticket_api` service onto the main API, so it takes the
 * bearer token the app already has — no API key, and no `userid` parameter
 * anywhere in it. Scope is enforced in the SQL rather than in the route, by
 * tier (see `TicketScope`), and a ticket outside it is a 404 rather than a
 * 403, so nobody learns what they cannot see.
 */

const headers = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + token,
});

/** open | in_progress | waiting | closed — four, not the mock's three. */
export type TicketStatus = "open" | "in_progress" | "waiting" | "closed";
export type TicketPriority = "low" | "normal" | "high" | "urgent";

export interface TicketLabel {
  id: number;
  name: string;
  color: string;
}

/** A store a ticket is about. */
export interface TicketStore {
  storeid: number;
  store_number: string;
  store_name: string;
  /** The store's own company, which is what the page shows as a ticket's
   *  company. Absent from an API older than 3 Dec 2026. */
  company?: number | null;
  company_name?: string | null;
}

/**
 * Which tickets the server is showing this reader, by tier.
 *
 * `own` (below Manager): what they opened. `stores` (Manager and Owner): also
 * tickets naming one of their stores, and store-less tickets their stores'
 * staff filed. `all`: a tech on the roster, level 9, or a DCR employee.
 */
export type TicketScope = "own" | "stores" | "all";

export interface Ticket {
  id: number;
  ticket_number: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  due_at: string | null;
  /** The client who filed it, as a users.id. */
  opened_by: number;
  opened_by_username: string;
  opened_by_name: string;
  /** What the ticket is filed under: its stores' company (or their family's
   *  parent), else DCR or the opener's own. The page shows the stores'
   *  companies instead (`companyText`). */
  company: number | null;
  company_name: string | null;
  category_id: number | null;
  category_name: string | null;
  /**
   * The assigned tech, in two id spaces.
   *
   * `assigned_tech_id` is a ticket_techs row and is never sent anywhere;
   * `assignee_id` is the SAME person as a users.id, which is what the assign
   * endpoint takes and what "Mine" compares against. Comparing the other one
   * happens to work for a single tech and fails for everybody else.
   */
  assigned_tech_id: number | null;
  assignee_id: number | null;
  assigned_tech: string | null;
  labels: TicketLabel[];
  /**
   * The stores it is about, in store-number order. Empty means "Not about a
   * store". Optional only until the API that sends it is deployed; read it
   * through `storesOf`.
   */
  stores?: TicketStore[];
  /** DCR's own work, hidden from every client. Only the desk sets it.
   *  Absent from an API older than 3 Dec 2026. */
  is_internal?: boolean;
}

export interface TicketComment {
  id: number;
  ticket_id: number;
  userid: number;
  comment: string;
  /** Only ever true in a payload for someone with canViewAll — internal notes
   *  are filtered out in the query, never sent to a client at all. */
  is_internal: boolean;
  created_at: string;
  author_username: string;
  author_name: string;
}

export interface TicketAttachment {
  id: number;
  original_filename: string;
  content_type: string;
  file_size: number;
  uploaded_at: string;
  uploaded_by_name: string;
}

export interface TicketAssignee {
  tech_id: number;
  /** What the assign endpoint takes. */
  userid: number;
  name: string;
  tech_code: string | null;
  is_active: boolean;
  username: string;
}

export interface TicketLookups {
  labels: TicketLabel[];
  categories: { id: number; name: string }[];
  statuses: TicketStatus[];
  priorities: TicketPriority[];
  resolutionTypes: { value: string; description: string }[];
  attachments: { maxBytes: number; extensions: string[] };
}

/**
 * The capability flags, on every list and detail response.
 *
 * `canViewAll` sees every company's queue and reads internal notes;
 * `canManage` assigns, edits, changes status and writes internal notes;
 * `canManageTechs` changes the roster, which is the programmer level and
 * nothing less. Gate the UI on these rather than on user levels: the rule
 * lives server-side and the two would otherwise drift.
 */
export interface TicketCaps {
  canViewAll: boolean;
  canManage: boolean;
  canManageTechs: boolean;
}

interface Answered {
  error?: number;
  success?: boolean;
  msg?: string;
}

/**
 * Whether an answer failed, whatever the status line said.
 *
 * The house convention: validation and permission failures raise properly,
 * but an unexpected error is caught at the bottom of each endpoint and
 * returned as HTTP 200 with `success: false`. Anything that reads only the
 * status code takes a database failure for a success.
 */
export const ticketFailed = (j: Answered) =>
  j.error !== 0 || j.success === false;

export interface TicketListResp extends TicketCaps {
  error: number;
  success: boolean;
  count: number;
  tickets: Ticket[];
  /** On detail too. Absent from an API older than the store tiers. */
  scope?: TicketScope;
}

/** Newest-updated first, so a ticket with a new reply or attachment rises. */
export const listTickets = (
  url: string,
  token: string,
  params: { status?: string; company?: number } = {},
) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/",
    params,
  });

export interface TicketDetailResp extends TicketCaps {
  error: number;
  success: boolean;
  ticket: Ticket;
  comments: TicketComment[];
  /**
   * The files, in the same call — and whole on every poll.
   *
   * `since` trims the comments only. Attaching writes no comment, so there is
   * no id for a cursor to move past: a list trimmed the same way would never
   * show a screenshot the client just sent, which is the one thing a tech
   * most wants to see.
   */
  attachments: TicketAttachment[];
  scope?: TicketScope;
}

/**
 * The detail pane in one call, and the polling call.
 *
 * `since` is the highest comment id already held: only `comments` is trimmed
 * by it. The ticket itself comes back in full every time on purpose — status
 * and assignee can move under an open pane, and a thread that grew while the
 * header quietly lied would be worse than not polling at all.
 */
export const getTicket = (
  url: string,
  token: string,
  id: number,
  since?: number,
) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/" + id,
    params: since ? { since } : {},
  });

export const getTicketLookups = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/lookups",
  });

export const getTicketAssignees = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/assignees",
  });

/**
 * File one.
 *
 * No `opened_by` — that is the token. No assignee: it lands in the queue
 * unassigned and a tech takes it. The description is written as the first
 * message in the thread, so the tech reads the problem where the conversation
 * is. The server files it under the company its stores belong to.
 *
 * `is_internal` is for the desk only; anyone else sending `true` gets a 403.
 *
 * `storeids` are the stores it is about; `[]` is "Not about a store". A store
 * the opener does not have is a 400 whose `detail` names it (`#27`).
 */
export const createTicket = (
  url: string,
  token: string,
  body: {
    title: string;
    description: string;
    priority?: TicketPriority;
    category_id?: number | null;
    due_at?: string | null;
    label_ids?: number[];
    storeids?: number[];
    is_internal?: boolean;
  },
) =>
  axios({
    method: "POST",
    headers: headers(token),
    url: url + "tickets/",
    data: body,
  });

/** A store a picker may offer: exactly the set the server will accept. */
export interface TicketStoreOption extends TicketStore {
  /** Null for a store not assigned to any company (Crossroads 782 and 785,
   *  ACE 316 and 399, Houchens Corp and Sonic 0 on 29 Oct). */
  company: number | null;
  company_name: string;
  deactivated: boolean;
  /** With `ticket_id` only: on that ticket now. */
  selected: boolean;
}

export interface TicketStoreOptionsResp {
  error: number;
  success: boolean;
  count: number;
  stores: TicketStoreOption[];
}

/**
 * What a store picker offers, fed by the same rule as the guard behind it.
 *
 * Without `ticketId`: the stores this person can file against — their own
 * assigned stores, or every store for a tech. With it (techs only, else 403):
 * the stores that ticket may be given, with `selected` marking its current
 * ones.
 */
export const getTicketStoreOptions = (
  url: string,
  token: string,
  ticketId?: number,
) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/store_options",
    params: ticketId ? { ticket_id: ticketId } : {},
  });

/**
 * Replace a ticket's stores. Techs only.
 *
 * The whole list, every time; `[]` is "Not about a store". The same set as now
 * answers `changed: false` and writes nothing. A change writes an internal
 * note, which arrives through the ordinary thread poll.
 */
export const setTicketStores = (
  url: string,
  token: string,
  id: number,
  storeids: number[],
) =>
  axios({
    method: "PUT",
    headers: headers(token),
    url: url + "tickets/" + id + "/stores",
    data: { storeids },
  });

/** Only the fields sent change. Status and assignment are deliberately not
 *  here — they carry consequences a field edit must not be able to skip. */
export const patchTicket = (
  url: string,
  token: string,
  id: number,
  body: Partial<
    Pick<
      Ticket,
      | "title"
      | "description"
      | "priority"
      | "category_id"
      | "due_at"
      | "is_internal"
    >
  >,
) =>
  axios({
    method: "PATCH",
    headers: headers(token),
    url: url + "tickets/" + id,
    data: body,
  });

/** The thread alone. `getTicket` is the one to poll while a pane is open,
 *  since this leaves the header and the files behind. */
export const listTicketComments = (
  url: string,
  token: string,
  id: number,
  since?: number,
) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/" + id + "/comments",
    params: since ? { since } : {},
  });

/** `is_internal` needs canManage: a client asking for one gets a 403 rather
 *  than a silent downgrade to a public reply. */
export const addTicketComment = (
  url: string,
  token: string,
  id: number,
  body: { comment: string; is_internal: boolean },
) =>
  axios({
    method: "POST",
    headers: headers(token),
    url: url + "tickets/" + id + "/comments",
    data: body,
  });

/**
 * Take it, hand it over, or release it with null.
 *
 * Assigning an `open` ticket also moves it to `in_progress` — picking it up is
 * when work starts. Only from open: waiting and closed keep their status.
 */
export const assignTicket = (
  url: string,
  token: string,
  id: number,
  assignee_id: number | null,
) =>
  axios({
    method: "POST",
    headers: headers(token),
    url: url + "tickets/" + id + "/assign",
    data: { assignee_id },
  });

/**
 * Move it, and on the way to closed say what was done.
 *
 * Closing without a `resolution` is a 400. The resolution posts to the thread
 * as a VISIBLE reply, which is how the client is told. `resolution_type` is
 * closing-only and is stored as a `type:` label — it is what makes a year of
 * tickets answerable later.
 */
export const setTicketStatus = (
  url: string,
  token: string,
  id: number,
  body: { status: TicketStatus; resolution?: string; resolution_type?: string },
) =>
  axios({
    method: "POST",
    headers: headers(token),
    url: url + "tickets/" + id + "/status",
    data: body,
  });

/**
 * The files on a ticket, on their own.
 *
 * Rarely the one to reach for: `getTicket` already carries the same list, and
 * carries it whole on every poll, so the pane keeps itself current without
 * this. Here because the endpoint exists and something outside the pane may
 * one day want it.
 */
export const listTicketAttachments = (url: string, token: string, id: number) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/" + id + "/attachments",
  });

export const uploadTicketAttachment = (
  url: string,
  token: string,
  id: number,
  file: File,
) => {
  const form = new FormData();
  form.append("file", file);
  return axios({
    method: "POST",
    headers: { Authorization: "Bearer " + token },
    url: url + "tickets/" + id + "/attachments",
    data: form,
  });
};

/** A signed link, minted on click rather than when the ticket opens, so
 *  nothing signs urls for files nobody opens. */
export const getAttachmentUrl = (
  url: string,
  token: string,
  id: number,
  attachmentId: number,
) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/" + id + "/attachments/" + attachmentId + "/url",
  });

/* ───────────────────────────────────────────────────────────────────────
 * The roster.
 *
 * Who tickets can be assigned to. Reading it needs the desk; changing it
 * needs the programmer level — `canManageTechs`, which arrives beside the
 * other two flags on every list and detail response.
 * ─────────────────────────────────────────────────────────────────────── */

export interface TicketTech {
  tech_id: number;
  /** The users.id. What `/assign` and `reassign_to` both take. */
  userid: number;
  tech_code: string | null;
  display_name: string | null;
  is_active: boolean;
  created_at: string;
  username: string;
  user_level: number | null;
  /** The account behind the row. A tech can be on the desk with a disabled
   *  login, which is the one failure the roster cannot fix itself. */
  user_active: number | null;
  /** display_name, else the user's full name, else the username. The sheet
   *  leads with `username` instead and keeps this as the second line. */
  name: string;
  /** Open tickets only. Matches what a stand-down reports, so the roster and
   *  the confirmation cannot disagree. */
  ticket_count: number;
}

export interface TicketTechsResp extends TicketCaps {
  error: number;
  success: boolean;
  count: number;
  techs: TicketTech[];
}

/** Somebody who could be put on the desk: active, on the support domain, and
 *  not already there. */
export interface TechCandidate {
  userid: number;
  username: string;
  email: string;
  user_level: number | null;
  name: string;
  /** Has a stood-down row. Adding them is a reactivation — same row, same id,
   *  so every ticket already pointing at it keeps pointing at it. */
  was_a_tech: boolean;
  previous_tech_code: string | null;
}

export interface TechCandidatesResp {
  error: number;
  success: boolean;
  count: number;
  candidates: TechCandidate[];
}

export interface TechWriteResp {
  error: number;
  success: boolean;
  tech?: TicketTech;
  /** POST: which of the two things just happened. */
  created?: boolean;
  reactivated?: boolean;
  /** PATCH: what became of the work. Zero once a reassignment has run. */
  open_tickets_still_assigned?: number;
  reassigned?: number;
  reassigned_to?: number | null;
  msg?: string;
}

/** The management list: inactive techs included, because bringing one back is
 *  half the job. The assignee picker wants `getTicketAssignees` instead. */
export const listTicketTechs = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/techs",
  });

export const listTechCandidates = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "tickets/techs/candidates",
  });

/**
 * Put somebody on the desk.
 *
 * One row per user, so this upserts: adding somebody who has a stood-down row
 * brings that row back rather than failing on the constraint. `created` and
 * `reactivated` in the response say which happened.
 */
export const createTicketTech = (
  url: string,
  token: string,
  body: { userid: number; display_name?: string; tech_code?: string },
) =>
  axios({
    method: "POST",
    headers: headers(token),
    url: url + "tickets/techs",
    data: body,
  });

/**
 * Rename one, or take one off the desk.
 *
 * `is_active: false` is the removal — there is no delete, because the row is
 * what every ticket that tech ever held points at. `reassign_to` hands their
 * OPEN tickets to another tech in the same transaction; without it the work
 * stays with somebody who can no longer see the queue.
 */
export const updateTicketTech = (
  url: string,
  token: string,
  techId: number,
  body: {
    display_name?: string;
    tech_code?: string;
    is_active?: boolean;
    reassign_to?: number;
  },
) =>
  axios({
    method: "PATCH",
    headers: headers(token),
    url: url + "tickets/techs/" + techId,
    data: body,
  });
