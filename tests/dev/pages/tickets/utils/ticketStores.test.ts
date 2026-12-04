import { describe, expect, it } from "vitest";
import type { Ticket, TicketStoreOption, TicketTech } from "@/api/tickets";
import reducer, {
  initialState,
  lostTicket,
} from "@/features/dev/devTicketsSlice";
import {
  assignedAsOptions,
  canMarkInternal,
  canSeeTicket,
  cleanStoreOptions,
  companyText,
  groupByCompany,
  initialStorePicks,
  matchesStoreQuery,
  optionsForGroup,
  storeChipText,
  storeFullText,
  storesOnTickets,
} from "@/pages/tickets/dev/utils";

const store = (n: string, id = Number(n) * 10) => ({
  storeid: id,
  store_number: n,
  store_name: `S&C Foods ${n}`,
});

const option = (
  n: string,
  over: Partial<TicketStoreOption> = {},
): TicketStoreOption => ({
  ...store(n),
  company: 15,
  company_name: "S&C Foods",
  deactivated: false,
  selected: false,
  ...over,
});

const ticket = (id: number, stores?: ReturnType<typeof store>[]) =>
  ({ id, stores }) as Ticket;

describe("who may mark a ticket internal", () => {
  const tech = (is_active: boolean) =>
    ({ tech_id: 3, userid: 411, is_active }) as TicketTech;

  it("is an active ticket tech, at any level, or a programmer", () => {
    expect(canMarkInternal(tech(true), 7)).toBe(true);
    expect(canMarkInternal(tech(true), 2)).toBe(true);
    expect(canMarkInternal(null, 9)).toBe(true);
  });

  it("is nobody else: not a stood-down tech, not DCR staff off the roster", () => {
    expect(canMarkInternal(tech(false), 7)).toBe(false);
    expect(canMarkInternal(null, 8)).toBe(false);
  });
});

describe("who may see a ticket, checked again on the page", () => {
  const reader = (over = {}) => ({
    canViewAll: false,
    scope: "stores" as const,
    userid: 600,
    storeIds: new Set([50, 60]),
    ...over,
  });
  const about = (over: Partial<Ticket> = {}) =>
    ({ opened_by: 517, stores: [store("5")], ...over }) as Ticket;

  it("shows a Manager or Owner tickets naming their stores and hides the rest", () => {
    expect(canSeeTicket(about(), reader())).toBe(true);
    expect(canSeeTicket(about({ stores: [store("9")] }), reader())).toBe(false);
  });

  it("hides another company's ticket however it was filed", () => {
    // TCK-99: filed under Houchens by its opener, about a B and T store.
    const tck99 = about({
      company: 1,
      company_name: "Houchens",
      stores: [{ ...store("6", 2006), company: 20, company_name: "B and T" }],
    });
    expect(canSeeTicket(tck99, reader())).toBe(false);
  });

  it("always shows what they opened, and lets a store-less ticket through for the roll-up", () => {
    expect(canSeeTicket(about({ opened_by: 600, stores: [store("9")] }), reader())).toBe(true);
    expect(canSeeTicket(about({ stores: [] }), reader())).toBe(true);
  });

  it("shows someone below Manager only their own", () => {
    const own = reader({ scope: "own" });
    expect(canSeeTicket(about(), own)).toBe(false);
    expect(canSeeTicket(about({ opened_by: 600 }), own)).toBe(true);
  });

  it("hides an internal ticket from everyone but the desk, even one naming their store", () => {
    expect(canSeeTicket(about({ is_internal: true }), reader())).toBe(false);
    expect(canSeeTicket(about({ is_internal: true, opened_by: 600 }), reader())).toBe(false);
    expect(canSeeTicket(about({ is_internal: true }), reader({ canViewAll: true, scope: "all" }))).toBe(true);
  });
});

describe("a ticket's company", () => {
  it("is its stores' companies, each once, in store order", () => {
    const t = {
      company_name: "Houchens",
      stores: [
        { ...store("5"), company: 1, company_name: "Houchens" },
        { ...store("6"), company: 20, company_name: "B and T" },
        { ...store("7"), company: 1, company_name: "Houchens" },
      ],
    } as Ticket;
    expect(companyText(t)).toBe("Houchens, B and T");
  });

  it("is nothing for a store-less ticket, whatever it is filed under", () => {
    expect(companyText({ company_name: "Houchens", stores: [] } as unknown as Ticket)).toBe("");
    expect(companyText({ company_name: "Houchens" } as Ticket)).toBe("");
  });
});

describe("how a ticket's stores read", () => {
  it("names the first store, then counts the rest", () => {
    expect(storeChipText([store("54")])).toBe("S&C Foods 54");
    expect(storeChipText([store("54"), store("75")])).toBe("S&C Foods 54 · +1");
    expect(
      storeChipText(["2", "5", "27", "136", "140"].map((n) => store(n))),
    ).toBe("S&C Foods 2 · +4");
  });

  it("draws nothing on a row with no stores", () => {
    expect(storeChipText([])).toBe("");
  });

  it("says Not about a store in full, rather than nothing", () => {
    expect(storeFullText([])).toBe("Not about a store");
    expect(storeFullText([store("54")])).toBe("S&C Foods 54");
  });
});

describe("the picker's list", () => {
  it("groups by company, and puts closed stores last within one", () => {
    const groups = groupByCompany([
      option("27"),
      option("3", { deactivated: true }),
      option("5"),
      option("9", { company: 1, company_name: "Houchens" }),
    ]);
    expect(groups.map((g) => g.company_name)).toEqual([
      "Houchens",
      "S&C Foods",
    ]);
    // 5 before 27 as numbers, and the closed 3 after both.
    expect(groups[1].stores.map((s) => s.store_number)).toEqual([
      "5",
      "27",
      "3",
    ]);
  });

  it("finds a store by number, with or without the #, or by name", () => {
    expect(matchesStoreQuery(option("54"), "#54")).toBe(true);
    expect(matchesStoreQuery(option("54"), "54")).toBe(true);
    expect(matchesStoreQuery(option("54"), "foods 54")).toBe(true);
    expect(matchesStoreQuery(option("54"), "75")).toBe(false);
  });
});

describe("what the picker starts with", () => {
  const mine = [option("54"), option("75")];

  it("ticks the searched store when it is one of theirs", () => {
    expect(
      initialStorePicks({ options: mine, isTech: false, searchedStoreId: 540 }),
    ).toEqual({ picked: [540], ask: true });
  });

  it("does not tick a searched store they cannot file against", () => {
    // A shared group is search-only: the store on screen can be one the
    // server would refuse, so it must not be the form's default.
    expect(
      initialStorePicks({ options: mine, isTech: false, searchedStoreId: 999 }),
    ).toEqual({ picked: [], ask: true });
  });

  it("answers for someone with one store, and does not ask", () => {
    expect(
      initialStorePicks({
        options: [option("54")],
        isTech: false,
        searchedStoreId: null,
      }),
    ).toEqual({ picked: [540], ask: false });
  });

  it("still asks a tech, whatever the list holds", () => {
    expect(
      initialStorePicks({
        options: [option("54")],
        isTech: true,
        searchedStoreId: null,
      }).ask,
    ).toBe(true);
  });
});

describe("a group search", () => {
  const mine = [option("54"), option("75"), option("80")];

  it("lists the group's stores that are also theirs", () => {
    expect(
      optionsForGroup(mine, [540, 750, 9990]).map((o) => o.store_number),
    ).toEqual(["54", "75"]);
  });

  it("falls back to all of theirs when the group holds none of them", () => {
    expect(optionsForGroup(mine, [9990])).toHaveLength(3);
  });
});

describe("the queue's store filter", () => {
  it("offers each store on the tickets once, in number order", () => {
    const found = storesOnTickets([
      ticket(1, [store("75"), store("54")]),
      ticket(2, [store("54")]),
      ticket(3, []),
      ticket(4), // an API that sends no stores
    ]);
    expect(found.map((s) => s.store_number)).toEqual(["54", "75"]);
  });
});

describe("a ticket that leaves the reader's view", () => {
  const held = {
    ...initialState,
    tickets: [ticket(7, []), ticket(8, [])],
    pending: [ticket(7, []), ticket(8, [])],
    selectedId: 7,
    detail: ticket(7, []),
    lastCommentId: 40,
    working: true,
  };

  it("closes the pane, drops the row and says why", () => {
    const next = reducer(held, lostTicket(7));
    expect(next.selectedId).toBeNull();
    expect(next.detail).toBeNull();
    expect(next.tickets.map((t) => t.id)).toEqual([8]);
    expect(next.pending?.map((t) => t.id)).toEqual([8]);
    expect(next.working).toBe(false);
    expect(next.error).toBe("That ticket is no longer in your view.");
  });

  it("leaves the open ticket alone when another one is lost", () => {
    const next = reducer(held, lostTicket(8));
    expect(next.selectedId).toBe(7);
    expect(next.tickets.map((t) => t.id)).toEqual([7]);
  });
});

describe("store options with nulls in them", () => {
  // store_options left-joins companies: a store whose company has no row
  // arrives with company_name null, and the picker used to throw on it.
  const raw = [
    option("5"),
    option("7", { company: null, company_name: null as unknown as string }),
    option("9", {
      store_number: null as unknown as string,
      store_name: null as unknown as string,
    }),
  ];

  it("sorts, groups and searches without throwing", () => {
    const clean = cleanStoreOptions(raw);
    expect(() => groupByCompany(clean)).not.toThrow();
    expect(groupByCompany(clean).map((g) => g.company_name)).toEqual([
      "S&C Foods",
      "",
    ]);
    expect(
      clean.filter((o) => matchesStoreQuery(o, "foods")).map((o) => o.storeid),
    ).toEqual([50, 70, 90]);
  });

  it("turns a numeric store number into text", () => {
    const [o] = cleanStoreOptions([
      option("1", { store_number: 12 as unknown as string }),
    ]);
    expect(o.store_number).toBe("12");
  });
});

describe("the signed-in person's stores as picker options", () => {
  it("keeps their stores, flags a closed one, and fills the option fields", () => {
    const opts = assignedAsOptions([
      {
        storeid: 54,
        store_number: "10",
        store_name: "010 - IGA LEITCHFIELD KY",
        company: 1,
        company_name: "Houchens",
      },
      {
        storeid: 29,
        store_number: "29",
        store_name: "029 - IGA CLOSED",
        company: 1,
        company_name: "Houchens",
        deactivated_at: "2026-01-02",
      },
    ]);
    expect(opts.map((o) => [o.storeid, o.deactivated, o.selected])).toEqual([
      [54, false, false],
      [29, true, false],
    ]);
    expect(groupByCompany(opts)[0].stores.map((o) => o.storeid)).toEqual([
      54, 29,
    ]);
  });
});
