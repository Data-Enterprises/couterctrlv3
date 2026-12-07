import { describe, expect, it } from "vitest";
import type { CashierDetails } from "@/interfaces";
import { dayExceptions } from "@/pages/sales/prod/storePanel/summary/utils/recapExceptions";

const row = (sale_type: string, transaction_count: number, amount: number, qty = 1) =>
  ({ sale_type, transaction_count, amount, qty }) as CashierDetails;

describe("a day's exceptions, from Loss Prevention's summary", () => {
  const day = dayExceptions(
    [row("No Sale", 2, 0, 0), row("Refunded", 1, -2, -1), row("Voided", 2, 13, 4)],
    4,
  );

  it("takes the day's transactions from the overall receipt count", () => {
    expect(day.transactions).toBe(4);
    expect(day.types.find((t) => t.type === "Voided")).toMatchObject({ transactions: 2, qty: 4 });
  });

  it("adds amounts as positive, so a refund adds to the total", () => {
    expect(day.types.find((t) => t.type === "Refunded")).toMatchObject({ amount: 2, qty: 1 });
    expect(day.amount).toBe(15);
  });

  it("gives a No Sale a count but no qty or amount", () => {
    expect(day.types.find((t) => t.type === "No Sale")).toMatchObject({
      label: "No sale",
      transactions: 2,
      qty: null,
      amount: null,
    });
  });

  it("lists the types in a fixed order, only those with a transaction", () => {
    expect(day.types.map((t) => t.type)).toEqual(["Voided", "Refunded", "No Sale"]);
    expect(dayExceptions([row("Backup", 0, 0)], 0).types).toEqual([]);
  });
});
