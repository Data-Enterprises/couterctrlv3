import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadWeekExceptions } from "@/pages/sales/prod/storePanel/summary/utils/recapExceptionsLoad";

const getSummary = vi.fn();
vi.mock("@/api/lossPrevention", () => ({
  getCashierDetails: (...args: unknown[]) => getSummary(...args),
}));

const voids = (n: number) => ({
  data: { error: 0, transaction_count: n, sales: [{ sale_type: "Voided", transaction_count: n, amount: -5, qty: 1 }] },
});

describe("the week's exceptions", () => {
  beforeEach(() => getSummary.mockReset());

  it("reads each day on its own, for one store and the exception types", async () => {
    getSummary.mockResolvedValueOnce(voids(1)).mockResolvedValueOnce(voids(3));
    const byDay = await loadWeekExceptions("u/", "t", 685, ["2026-10-27", "2026-10-28"]);
    expect(byDay["2026-10-27"].transactions).toBe(1);
    expect(byDay["2026-10-28"]).toMatchObject({ transactions: 3, amount: 5 });
    expect(getSummary.mock.calls.map((c) => c.slice(2))).toEqual([
      ["2026-10-27", "2026-10-27", 0, 685, 1, ["Voided", "Cancelled", "Refunded", "No Sale", "Backup"]],
      ["2026-10-28", "2026-10-28", 0, 685, 1, ["Voided", "Cancelled", "Refunded", "No Sale", "Backup"]],
    ]);
  });

  it("reads 'no records' as a day with no exceptions, in either API's wording", async () => {
    getSummary
      .mockResolvedValueOnce({ data: { error: 1, msg: "No records returned" } })
      .mockResolvedValueOnce({ data: { error: 1, msg: "400: no records were returned" } });
    const byDay = await loadWeekExceptions("u/", "t", 1, ["a", "b"]);
    expect(byDay).toEqual({
      a: { transactions: 0, amount: 0, types: [] },
      b: { transactions: 0, amount: 0, types: [] },
    });
  });

  it("does not pass any other error off as a clean week", async () => {
    getSummary.mockResolvedValue({ data: { error: 1, msg: "relation does not exist" } });
    await expect(loadWeekExceptions("u/", "t", 1, ["a"])).rejects.toThrow();
  });
});
