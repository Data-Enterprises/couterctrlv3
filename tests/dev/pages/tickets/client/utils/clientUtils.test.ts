import { describe, expect, it } from "vitest";
import type { Ticket, TicketComment, TicketStatus } from "@/api/tickets";
import {
  clientFacts,
  clientGroups,
  clientOutcome,
  clientThread,
  messageOf,
  openGroupKeys,
  rowLine,
  sentFrom,
  stepsOf,
  toggleGroup,
} from "@/pages/tickets/dev/client/utils";

const ticket = (id: number, over: Partial<Ticket> = {}): Ticket =>
  ({
    id,
    ticket_number: `TCK-${id}`,
    title: `Ticket ${id}`,
    description: "",
    status: "open",
    priority: "normal",
    created_at: "2026-10-21T17:48:00",
    updated_at: "2026-10-21T17:48:00",
    closed_at: null,
    opened_by: 525,
    opened_by_name: "Stephen Multi",
    category_name: null,
    assignee_id: null,
    assigned_tech: null,
    labels: [],
    stores: [],
    ...over,
  }) as Ticket;

const withTech = { assignee_id: 7, assigned_tech: "Erica Tech" };

describe("the client list's open groups", () => {
  const tickets = [
    ticket(1, { status: "waiting", ...withTech }),
    ticket(2, { status: "in_progress", ...withTech }),
    ticket(3, { status: "open", ...withTech }),
    ticket(4, { status: "open" }),
    ticket(5, { status: "closed", closed_at: "2026-10-26T20:00:00" }),
  ];

  it("files each status under its own group, in order", () => {
    const groups = clientGroups(tickets, "open");
    expect(groups.map((g) => [g.name, g.rows.map((t) => t.id)])).toEqual([
      ["Needs your reply", [1]],
      ["In progress", [2]],
      ["With a tech", [3]],
      ["Waiting for a tech", [4]],
    ]);
  });

  it("never loses an open ticket, whatever its status and tech", () => {
    const statuses: TicketStatus[] = ["open", "in_progress", "waiting"];
    const many = statuses.flatMap((status, i) => [
      ticket(10 + i, { status }),
      ticket(20 + i, { status, ...withTech }),
    ]);
    const filed = clientGroups(many, "open").flatMap((g) => g.rows);
    expect(filed.map((t) => t.id).sort()).toEqual(many.map((t) => t.id).sort());
  });

  it("leaves empty groups out", () => {
    expect(clientGroups([ticket(4)], "open").map((g) => g.name)).toEqual([
      "Waiting for a tech",
    ]);
  });
});

describe("which groups are open", () => {
  const groups = clientGroups(
    [ticket(1, { status: "waiting", ...withTech }), ticket(4)],
    "open",
  );

  it("is the first group only, until the reader picks", () => {
    expect(openGroupKeys(groups, null)).toEqual(["reply"]);
    expect(openGroupKeys([], null)).toEqual([]);
  });

  it("is the reader's picks once there are any, even none", () => {
    expect(openGroupKeys(groups, ["reply", "wait"])).toEqual(["reply", "wait"]);
    expect(openGroupKeys(groups, [])).toEqual([]);
  });

  it("opens or folds one group without touching the others", () => {
    expect(toggleGroup(["reply"], "wait")).toEqual(["reply", "wait"]);
    expect(toggleGroup(["reply", "wait"], "reply")).toEqual(["wait"]);
  });
});

describe("the client list's closed groups", () => {
  it("groups by the month each closed, newest month first", () => {
    const groups = clientGroups(
      [
        ticket(1, { status: "closed", closed_at: "2026-09-25T16:57:00" }),
        ticket(2, { status: "closed", closed_at: "2026-10-26T20:00:00" }),
        ticket(3, { status: "open" }),
      ],
      "closed",
    );
    expect(groups.map((g) => g.rows.map((t) => t.id))).toEqual([[2], [1]]);
    expect(groups[0].name).toMatch(/October 2026/);
  });
});

describe("a row's second line", () => {
  it("leaves out the reader's own name and says how many stores", () => {
    const stores = [
      { storeid: 36, store_name: "002 - IGA IRVINGTON KY" },
      { storeid: 111, store_name: "001 - IGA GLASGOW KY" },
    ] as Ticket["stores"];
    expect(rowLine(ticket(1, { stores, category_name: "Sales" }), 525)).toBe(
      "2 stores | Sales",
    );
  });

  it("names someone else, one store, and No category", () => {
    const stores = [{ storeid: 36, store_name: "002 - IGA IRVINGTON KY" }] as Ticket["stores"];
    expect(rowLine(ticket(1, { stores, opened_by: 900, opened_by_name: "Sample Cashier" }), 525)).toBe(
      "Sample Cashier | 002 - IGA IRVINGTON KY | No category",
    );
  });
});

describe("Sent from", () => {
  it("drops the store number and id from a store search", () => {
    const d =
      "kjhkjgf\n\n—\nSales · 002 - IGA IRVINGTON KY · #2 · storeid 36 · week of 09/22/2026 – 09/28/2026";
    expect(sentFrom(d)).toEqual([
      "Sales",
      "002 - IGA IRVINGTON KY",
      "week of 09/22/2026 – 09/28/2026",
    ]);
  });

  it("drops the group id and the stores' ids from a group search", () => {
    const d =
      "Dylan should get this\n\n—\nOrders · Two Stores · group 896 · seen on 001 - IGA GLASGOW KY #1 (storeid 111) · 10/14/2026 – 10/20/2026";
    expect(sentFrom(d)).toEqual([
      "Orders",
      "Two Stores",
      "001 - IGA GLASGOW KY",
      "10/14/2026 – 10/20/2026",
    ]);
  });

  it("is empty for a ticket written without one", () => {
    expect(sentFrom("testing the auto updates")).toEqual([]);
  });

  it("is cut from the opening message, and only from that one", () => {
    const d = "spam this\n\n—\nOrders · Two Stores";
    expect(messageOf(d)).toBe("spam this");
    const comments = [
      { id: 1, comment: d },
      { id: 2, comment: "A reply" },
    ] as TicketComment[];
    expect(clientThread(comments, d).map((c) => c.comment)).toEqual([
      "spam this",
      "A reply",
    ]);
  });
});

describe("how a closed ticket reads to a client", () => {
  const closedAs = (type: string) =>
    ticket(1, {
      status: "closed",
      labels: [{ id: 1, name: `type:${type}`, color: "#000" }],
    } as Partial<Ticket>);

  it("has a word for each of the five ways to close", () => {
    expect(
      ["fixed", "config", "user_error", "no_action", "duplicate"].map((t) =>
        clientOutcome(closedAs(t)),
      ),
    ).toEqual([
      "Fixed",
      "Settings changed",
      "Explained",
      "No change needed",
      "Already reported",
    ]);
  });

  it("says nothing when the tech picked none", () => {
    expect(clientOutcome(ticket(1, { status: "closed" }))).toBeNull();
  });
});

describe("the facts and the steps", () => {
  it("calls the reader You, and says Unassigned and Not set", () => {
    expect(clientFacts(ticket(1), 525).map((f) => f.value)).toEqual([
      "You",
      expect.any(String),
      "Not set",
      "Unassigned",
    ]);
  });

  it("walks a waiting ticket to its reply step", () => {
    const steps = stepsOf(ticket(1, { status: "waiting", ...withTech }));
    expect(steps.map((s) => [s.name, s.done])).toEqual([
      ["Opened", true],
      ["With Erica Tech", true],
      ["Waiting on your reply", true],
      ["Closed", false],
    ]);
  });

  it("names the outcome on a closed ticket's last step", () => {
    const steps = stepsOf(
      ticket(1, {
        status: "closed",
        closed_at: "2026-10-26T20:00:00",
        labels: [{ id: 1, name: "type:fixed", color: "#000" }],
        ...withTech,
      } as Partial<Ticket>),
    );
    expect(steps[3]).toMatchObject({ name: "Closed | Fixed", done: true });
  });
});
