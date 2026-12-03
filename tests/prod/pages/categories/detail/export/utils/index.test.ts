import { describe, expect, it } from "vitest";
import { buildItemsGradedCsv } from "@/pages/categories/prod/detail/export/utils";
import { DEPT_RING_LABEL } from "@/utils/departmentRings";
import type { CatItem } from "@/interfaces";

const row = (date: string, code: unknown, desc: string, total: number) =>
  ({
    sale_date: `${date}T00:00:00`,
    product_code: code,
    product_description: desc,
    total_sales: total,
    total_tax: 0,
    qty: 1,
    weight: 0,
    cost: 0,
    case_size: 1,
    cost_fees: 0,
    net_cost: 0,
  }) as unknown as CatItem;

describe("buildItemsGradedCsv", () => {
  it("carries the department ring as a row with no UPC, as the table shows it", () => {
    const csv = buildItemsGradedCsv(
      {
        tw: [row("2026-11-05", 0, "Nonfood", 2), row("2026-11-05", "0041000", "PAPER TOWEL", 5)],
        lw: [row("2026-10-29", 0, "Nonfood", 10), row("2026-10-29", "0041000", "PAPER TOWEL", 5)],
        ly: [],
      },
      9,
      "sales",
      new Set(["critical", "watch", "healthy"] as const),
    );
    const lines = csv.split(/\r?\n/);
    const ring = lines.find((l) => l.includes(DEPT_RING_LABEL));
    expect(ring?.split(",")[0].replace(/"/g, "")).toBe("");
    expect(lines.some((l) => l.includes("0041000"))).toBe(true);
  });
});
