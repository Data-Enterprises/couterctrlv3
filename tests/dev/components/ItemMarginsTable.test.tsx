import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ItemMarginsTable from "@/components-dev/ItemMarginsTable";
import { DEPT_RING_LABEL, DEPT_RING_NOTE } from "@/utils/departmentRings";
import type { MarginSourceRow } from "@/utils/itemMargins";

/**
 * What a cashier rings on the department key comes back as product code 0. It
 * is real money, so the item list shows it as one labelled row (Jason, 23 Nov:
 * #485 Nonfood's open ring was missing from the list).
 */
const row = (code: unknown, desc: string, total: number): MarginSourceRow => ({
  sale_date: "2026-11-05T00:00:00",
  product_code: code as string,
  product_description: desc,
  total_sales: total,
  total_tax: 0,
  qty: 1,
  weight: 0,
  cost: 0,
  case_size: 1,
  cost_fees: 0,
  net_cost: 0,
});

describe("ItemMarginsTable", () => {
  it("lists the department ring as one row with the note for its UPC", () => {
    render(
      <ItemMarginsTable
        items={{
          tw: [row(0, "Nonfood", 2.33), row(0, "CPN: Nonfood", -0.42), row("0041000", "PAPER TOWEL", 5)],
          lw: [],
          ly: [],
        }}
        gradingMetric="sales"
        threshold={9}
        thresholdDefault={9}
        onThresholdChange={vi.fn()}
        selectedDay={null}
      />,
    );
    expect(screen.getAllByText(DEPT_RING_LABEL)).toHaveLength(1);
    expect(screen.getByText(DEPT_RING_NOTE)).toBeTruthy();
    expect(screen.getByText("PAPER TOWEL")).toBeTruthy();
    expect(screen.queryByText("Nonfood")).toBeNull();
  });
});
