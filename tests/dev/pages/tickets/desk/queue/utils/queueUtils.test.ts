import { describe, expect, it } from "vitest";
import type { Ticket, TicketComment } from "@/api/tickets";
import type { LastWord } from "@/features/dev/devTicketsSlice";
import {
  ageText,
  ageTone,
  closedGroupOf,
  closedGroups,
  deskGroups,
  inView,
  lastWordOf,
  needsReading,
  queueGroupOf,
  savedViews,
} from "@/pages/tickets/dev/desk/queue/utils";

const ticket = (id: number, over: Partial<Ticket> = {}): Ticket =>
  ({
    id,
    ticket_number: `TCK-${id}`,
    title: `Ticket ${id}`,
    status: "in_progress",
    priority: "normal",
    is_internal: false,
    created_at: "2026-12-01T10:00:00",
    updated_at: "2026-12-10T10:00:00",
    closed_at: null,
    opened_by: 525,
    assignee_id: 7,
    assigned_tech: "Erica Tech",
    stores: [],
    ...over,
  }) as Ticket;

const comment = (userid: number, at: string, internal = false): TicketComment =>
  ({ id: 1, ticket_id: 1, userid, comment: "x", is_internal: internal, created_at: at }) as TicketComment;

const word = (t: Ticket, client: boolean, at = "2026-12-10T10:00:00"): LastWord => ({
  updated: t.updated_at,
  at,
  client,
});

describe("who wrote last", () => {
  const t = ticket(1);
  const desk = new Set([7, 8]);

  it("is the client when they wrote the last public message", () => {
    const w = lastWordOf([comment(7, "2026-12-09T10:00:00"), comment(525, "2026-12-10T09:00:00")], t, desk);
    expect(w).toEqual({ at: "2026-12-10T09:00:00", client: true });
  });

  it("is the desk when a tech answered, and an internal note does not count", () => {
    const w = lastWordOf(
      [comment(525, "2026-12-09T10:00:00"), comment(8, "2026-12-10T09:00:00"), comment(525, "2026-12-10T11:00:00", true)],
      t,
      desk,
    );
    expect(w.client).toBe(false);
  });

  it("is the desk when the assigned tech wrote, even off the roster", () => {
    expect(lastWordOf([comment(7, "2026-12-10T09:00:00")], t, new Set()).client).toBe(false);
  });
});

describe("the open queue's groups", () => {
  const unassigned = ticket(1, { assignee_id: null, assigned_tech: null, status: "open" });
  const replied = ticket(2);
  const answered = ticket(3);
  const waiting = ticket(4, { status: "waiting" });
  const waitingReplied = ticket(5, { status: "waiting" });
  const internal = ticket(6, { is_internal: true });
  const lastWord = {
    2: word(replied, true),
    3: word(answered, false),
    4: word(waiting, false),
    5: word(waitingReplied, true),
    6: word(internal, true),
  };

  it("puts each ticket in one group", () => {
    expect(queueGroupOf(unassigned, lastWord)).toBe("unassigned");
    expect(queueGroupOf(replied, lastWord)).toBe("needs");
    expect(queueGroupOf(answered, lastWord)).toBe("progress");
    expect(queueGroupOf(waiting, lastWord)).toBe("waiting");
    // The client answered a question: it is the desk's move again.
    expect(queueGroupOf(waitingReplied, lastWord)).toBe("needs");
    // An Internal ticket has no client.
    expect(queueGroupOf(internal, lastWord)).toBe("progress");
  });

  it("does not trust an answer read before the ticket changed", () => {
    const moved = { ...replied, updated_at: "2026-12-11T10:00:00" };
    expect(queueGroupOf(moved, lastWord)).toBe("progress");
    expect(needsReading([moved], lastWord)).toEqual([moved]);
  });

  it("reads only assigned, open, client tickets that changed", () => {
    const closed = ticket(9, { status: "closed" });
    expect(needsReading([unassigned, replied, internal, closed], lastWord)).toEqual([]);
  });

  it("orders the groups as they are worked and leaves no ticket out", () => {
    const rows = [unassigned, replied, answered, waiting, waitingReplied, internal];
    const groups = deskGroups(rows, lastWord, "queue");
    expect(groups.map((g) => g.name)).toEqual(["Needs response", "Unassigned", "In progress", "Waiting on the customer"]);
    expect(groups.flatMap((g) => g.rows).length).toBe(rows.length);
  });

  it("lists each group newest opened first, the ticket number breaking a tie", () => {
    const older = ticket(30, { assignee_id: null, assigned_tech: null, created_at: "2026-12-01T10:00:00" });
    const newer = ticket(31, { assignee_id: null, assigned_tech: null, created_at: "2026-12-14T10:00:00" });
    const twin = ticket(32, { assignee_id: null, assigned_tech: null, created_at: "2026-12-14T10:00:00" });
    const [group] = deskGroups([older, newer, twin], {}, "queue");
    expect(group.rows.map((t) => t.id)).toEqual([32, 31, 30]);
  });

  it("drops a group with nothing in it", () => {
    expect(deskGroups([answered], lastWord, "queue").map((g) => g.key)).toEqual(["progress"]);
  });
});

describe("the closed list's groups", () => {
  // Wednesday 16 Dec 2026, mid-morning: the week began Monday the 14th.
  const now = new Date(2026, 11, 16, 10, 0);
  // The server sends UTC; these are local times, whatever the machine's zone.
  const at = (day: number, hour: number, month = 11) =>
    new Date(2026, month, day, hour, 30).toISOString();

  it("puts a closing in Today, This week, This month or Older", () => {
    expect(closedGroupOf(at(16, 8), now)).toBe("today");
    expect(closedGroupOf(at(14, 0), now)).toBe("week");
    expect(closedGroupOf(at(13, 23), now)).toBe("month");
    expect(closedGroupOf(at(30, 9, 10), now)).toBe("older");
  });

  it("lists the newest closing first and drops empty groups", () => {
    const groups = closedGroups(
      [
        ticket(1, { status: "closed", closed_at: at(16, 7) }),
        ticket(2, { status: "closed", closed_at: at(16, 9) }),
        ticket(3, { status: "closed", closed_at: at(2, 9, 9) }),
      ],
      now,
    );
    expect(groups.map((g) => g.name)).toEqual(["Today", "Older"]);
    expect(groups[0].rows.map((t) => t.id)).toEqual([2, 1]);
  });
});

describe("a row's age", () => {
  const now = Date.parse("2026-12-15T12:00:00Z");

  it("reads short", () => {
    expect(ageText("2026-12-15T11:55:00", now)).toBe("5m");
    expect(ageText("2026-12-15T09:00:00", now)).toBe("3h");
    expect(ageText("2026-12-13T12:00:00", now)).toBe("2d");
    expect(ageText("2026-11-24T12:00:00", now)).toBe("3w");
  });

  it("turns watch at a day and critical at three, only in Needs response", () => {
    expect(ageTone("2026-12-15T09:00:00", "needs", now)).toBe("none");
    expect(ageTone("2026-12-14T09:00:00", "needs", now)).toBe("watch");
    expect(ageTone("2026-12-11T12:00:00", "needs", now)).toBe("crit");
    expect(ageTone("2026-12-01T12:00:00", "progress", now)).toBe("none");
  });
});

describe("the saved views", () => {
  const houchens = { storeid: 36, store_number: "2", store_name: "002 - IGA IRVINGTON KY", company: 1, company_name: "Houchens" };
  const bt = { storeid: 112, store_number: "112", store_name: "112 - B&T MARKET", company: 6, company_name: "B&T Foods" };
  const tickets = [
    ticket(1, { stores: [houchens] }),
    ticket(2, { stores: [bt], priority: "urgent", assignee_id: null }),
    ticket(3, { stores: [houchens, bt], assignee_id: 525 }),
    ticket(4, { status: "closed", stores: [houchens] }),
  ];

  it("counts the open tickets in each, companies by name", () => {
    expect(savedViews(tickets, 525).map((v) => [v.label, v.count])).toEqual([
      ["All open", 3],
      ["Mine", 1],
      ["Unassigned", 1],
      ["Urgent", 1],
      ["B&T Foods", 2],
      ["Houchens", 2],
    ]);
  });

  it("heads the company views", () => {
    expect(savedViews(tickets, 525).find((v) => v.caption)?.label).toBe("B&T Foods");
  });

  it("puts a ticket in each of its stores' companies", () => {
    expect(inView(tickets[2], "co:1")).toBe(true);
    expect(inView(tickets[2], "co:6")).toBe(true);
    expect(inView(tickets[0], "co:6")).toBe(false);
    expect(inView(tickets[0], "mine")).toBe(true);
  });
});
