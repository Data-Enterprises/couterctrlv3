import { describe, expect, it } from "vitest";
import {
  editorGroups,
  sameStores,
  scopeByCompany,
  scopeChange,
  scopeCount,
} from "@/pages/tickets/dev/desk/scope/utils";
import { matchesStoreQuery } from "@/pages/tickets/dev/utils";
import type { TicketStoreOption } from "@/api/tickets";

const store = (storeid: number, company_name: string | null) => ({
  storeid,
  store_number: String(storeid),
  store_name: `${storeid} - STORE`,
  company: company_name ? 1 : null,
  company_name,
});

describe("a ticket's scope", () => {
  it("counts companies and stores, or says it is not about one", () => {
    expect(scopeCount(2, 4)).toBe("2 companies | 4 stores");
    expect(scopeCount(1, 1)).toBe("1 company | 1 store");
    expect(scopeCount(0, 0)).toBe("Not about a store");
  });

  it("groups the stores by company, No company last", () => {
    const groups = scopeByCompany([store(5, null), store(2, "Houchens"), store(9, "B&T Foods")]);
    expect(groups.map((g) => g.name)).toEqual(["B&T Foods", "Houchens", "No company"]);
  });

  it("says what a save would add and take away", () => {
    expect(scopeChange([1, 2, 3], [2, 3, 4])).toEqual({ adding: [4], removing: [1] });
  });

  it("knows an untouched draft in any order", () => {
    expect(sameStores([1, 2], [2, 1])).toBe(true);
    expect(sameStores([1, 2], [1])).toBe(false);
  });

  it("shows a company's every store when its name matches, else the stores that do", () => {
    const groups = [
      { company: 1, company_name: "Houchens", stores: [store(2, "Houchens"), store(69, "Houchens")] },
      { company: 6, company_name: "B&T Foods", stores: [store(112, "B&T Foods")] },
    ] as unknown as { company: number; company_name: string; stores: TicketStoreOption[] }[];
    expect(editorGroups(groups, "houch", matchesStoreQuery)[0].stores.length).toBe(2);
    const found = editorGroups(groups, "69", matchesStoreQuery);
    expect(found.map((g) => g.stores.map((s) => s.storeid))).toEqual([[69]]);
  });
});
