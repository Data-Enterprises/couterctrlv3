import { describe, expect, it } from "vitest";
import { evohCsv } from "@/pages/sales/dev/storePanel/evoh/utils/csv";
import { evohRow } from "@/pages/sales/dev/storePanel/evoh/utils";
import { money } from "@/pages/sales/dev/storePanel/evoh/utils/format";

/* The file reads as the tab does: the KPIs of the items in it, then the items. */

const row = (code: string, name: string, cogs: number, received: number, sold: number, weighed = false) =>
  evohRow(
    {
      code, name, subDeptId: 1, subDeptName: "Grocery", units: 10, pounds: weighed ? 10 : 0,
      net: 40, cogs, costed: cogs ? 10 : 0, vendors: [],
    },
    { weighed, movement: { days: 14, start: "", received, sold, net: 0, deliveries: 1 } },
  );
const about = {
  store: "Sample Store 101",
  week: { from: "2026-12-06", to: "2026-12-12" },
  days: { from: "2026-11-29", to: "2026-12-12" },
  scope: "All items",
};
const lines = (csv: string) => csv.split("\n");

describe("an EVOH file", () => {
  const csv = evohCsv(
    [row("1", "Rice", 20, 50, 20), row("2", "Beef, ground", 30, 10.5, 12, true), row("3", "Juice", 0, 0, 4)],
    about,
  );

  it("opens on the store, its dates and what it shows", () => {
    expect(lines(csv).slice(0, 5)).toEqual([
      "Store,Sample Store 101",
      'Items Sold,"Dec 6 – Dec 12, 2026"',
      'Received and Sold,"Nov 29 – Dec 12, 2026"',
      "Showing,All items",
      "Items,3",
    ]);
  });

  it("carries the KPIs and averages of its own items, blank where there is none", () => {
    expect(lines(csv)).toContain("Est. Value on Hand,60");
    expect(lines(csv)).toContain("Negative on Hand,-4.5");
    expect(lines(csv)).toContain("No Receiver Items,1");
    expect(lines(csv)).toContain("No Receiver on Hand,-16");
    expect(lines(csv)).toContain("Avg Inventory per Item (units),30");
    expect(lines(csv)).toContain("Avg Cost per lb,");
  });

  it("rounds half a cent up, as the grid does", () => {
    const ham = row("4", "Ham", 41.3, 0, 297.5, true);
    expect(money(ham.value)).toBe("−$1,228.68");
    expect(lines(evohCsv([ham], about)).at(-1)).toContain(",-1228.68,");
  });

  it("writes a weight to the thousandth", () => {
    const beef = lines(evohCsv([row("5", "Beef", 30, 20.255, 4.13, true)], about));
    expect(beef.at(-1)).toContain(",lb,20.255,4.130,16.125,");
    expect(beef).toContain("Avg Inventory per Item (lb),16.125");
  });

  it("lists each item in plain numbers, minus signs kept", () => {
    const list = lines(csv).slice(lines(csv).indexOf("") + 1);
    expect(list[0]).toContain("Received,Sold,Count,Sell-through %,Cost,Cost Source");
    expect(list[1]).toBe("1,Rice,Grocery,,each,50,20,30,40,2,Cost,4,60,120");
    expect(list[2]).toBe('2,"Beef, ground",Grocery,Negative,lb,10.500,12.000,-1.500,114.3,3,Cost,4,-4.5,-6');
    expect(list[3]).toBe("3,Juice,Grocery,No receiver,each,0,4,-4,,4,Avg sold price,4,-16,-16");
  });
});
