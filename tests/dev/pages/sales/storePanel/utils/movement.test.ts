import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchItemMovement, fetchMovements, movementFigures } from "@/pages/sales/dev/storePanel/utils/movement";
import type { ItemMovement } from "@/pages/sales/dev/storePanel/interfaces";

/* One item's last 14 days: received, sold and the count between them. */

const api = vi.hoisted(() => ({ receivers: vi.fn(), sales: vi.fn() }));
vi.mock("@/api/receivers", async (orig) => ({ ...(await orig<object>()), searchReceiversByItem: api.receivers }));
vi.mock("@/api/subMargins", async (orig) => ({ ...(await orig<object>()), getItemActions: api.sales }));

const scope = { url: "u/", token: "t", storeid: 685, end: "2026-12-17" };
const receiver = (store_number: string, qty: number, weight = 0) => ({
  store_number,
  invoice_date: "2026-12-08T00:00:00",
  lines: [{ product_code: "111.0", qty, weight, cases: 0 }],
});
const sale = (store_number: string, qty: number, weight = 0, product_code = "111") => ({ store_number, product_code, qty, weight, sale_date: "2026-12-10" });
const answer = (receivers: object[], sales: object[]) => {
  api.receivers.mockResolvedValue({ data: { error: 0, receivers, total_pages: 1, page_size: 75, receiver_count: receivers.length } });
  api.sales.mockResolvedValue({ data: { error: 0, data: sales } });
};
const said = (m: ItemMovement) => movementFigures(m).map((f) => f.value);

beforeEach(() => vi.clearAllMocks());

describe("fetchItemMovement", () => {
  it("asks both reads for the same 14 days, ending on the day given", async () => {
    answer([], []);
    await fetchItemMovement(scope, "111.0", null);
    expect(api.receivers).toHaveBeenCalledWith("u/", "t", 685, ["111"], "2026-12-04", "2026-12-17", 1);
    expect(api.sales).toHaveBeenCalledWith("u/", "t", "2026-12-04", "2026-12-17", 0, 685, 1, ["111"]);
  });

  it("takes what sold from what was received", async () => {
    answer([receiver("1", 48), receiver("1", 24)], [sale("1", 30), sale("1", 12), sale("1", 99, 0, "222")]);
    expect(said(await fetchItemMovement(scope, "111", null))).toEqual(["72", "42", "+30"]);
  });

  it("keeps to the open store when two share an id, even if only the other received it", async () => {
    answer([receiver("369", 48)], [sale("369", 30), sale("370", 5)]);
    expect(said(await fetchItemMovement(scope, "111", "370"))).toEqual(["0", "5", "-5"]);
    expect(said(await fetchItemMovement(scope, "111", null))).toEqual(["48", "35", "+13"]);
  });

  it("receives a weighed item by weight, and by quantity where the receiver has none", async () => {
    answer([receiver("1", 10, 412.512), receiver("1", 20)], [sale("1", 90, 340.207)]);
    expect(said(await fetchItemMovement(scope, "111", null))).toEqual(["432.512 lb", "340.207 lb", "+92.305 lb"]);
  });

  it("leaves an item sold by the each on its quantity, whatever the case weighs", async () => {
    answer([receiver("1", 48, 36)], [sale("1", 30)]);
    expect(said(await fetchItemMovement(scope, "111", null))).toEqual(["48", "30", "+18"]);
  });

  it("reads a list of items in one go, each with its own 14 days", async () => {
    api.receivers.mockResolvedValue({
      data: {
        error: 0, total_pages: 1, page_size: 75, receiver_count: 1,
        receivers: [{ store_number: "1", invoice_date: "2026-12-08T00:00:00", lines: [
          { product_code: "111", qty: 12, weight: 0, cases: 1 },
          { product_code: "222.0", qty: 3, weight: 40.5, cases: 3 },
        ] }],
      },
    });
    api.sales.mockResolvedValue({ data: { error: 0, data: [sale("1", 5), sale("1", 9, 30.2, "222")] } });
    const parts = vi.fn();
    const moved = await fetchMovements(scope, ["111", "222", "222.0", "333", ""], null, parts);
    expect([...moved.keys()]).toEqual(["111", "222", "333"]);
    expect(moved.get("111")).toMatchObject({ weighed: false, movement: { received: 12, sold: 5 } });
    expect(moved.get("222")).toMatchObject({ weighed: true, movement: { received: 40.5, sold: 30.2 } });
    expect(moved.get("333")).toEqual({ movement: null, weighed: false });
    expect(parts).toHaveBeenCalledTimes(2);
  });

  it("keeps the days and receivers behind the figures, a pound's cost worked out from its line", async () => {
    const line = (qty: number, weight: number, ucost: number) => ({ product_code: "111", qty, weight, ucost, cases: 0 });
    const on = (date: string, vendor_name: string, l: object) => ({ store_number: "1", invoice_date: `${date}T00:00:00`, vendor_name, lines: [l] });
    answer(
      [on("2026-12-05", "A", line(2, 80, 100)), on("2026-12-16", "B", line(30, 0, 3)), on("2026-12-01", "Old", line(9, 9, 9))],
      [{ ...sale("1", 4, 12.5), net_sales: 50 }, { ...sale("1", 1, 2.5), net_sales: 10 }, { ...sale("1", 2, 6), net_sales: 24, sale_date: "2026-12-17T00:00:00" }],
    );
    const { movement, detail } = await fetchItemMovement(scope, "111", null);
    expect(movement).toMatchObject({ received: 110, sold: 21 });
    expect(detail).toMatchObject({
      start: "2026-12-04",
      receivers: [{ date: "2026-12-16", vendor: "B", qty: 30, cost: 3 }, { date: "2026-12-05", vendor: "A", qty: 80, cost: 2.5 }],
    });
    expect(detail?.sold).toHaveLength(14);
    expect([detail?.sold[6], detail?.sold[13], detail?.net[6], detail?.net[13]]).toEqual([15, 6, 60, 24]);
  });

  it("asks for more items than one request takes in several", async () => {
    answer([], []);
    await fetchMovements(scope, Array.from({ length: 4668 }, (_, i) => String(i + 1)), null);
    expect(api.sales.mock.calls.map((c) => c[7].length)).toEqual([2000, 2000, 668]);
    expect(api.receivers).toHaveBeenCalledTimes(3);
  });

  it("fails when there are more receivers than it can read, never a part of them", async () => {
    answer([], []);
    api.receivers.mockResolvedValue({ data: { error: 0, receivers: [], total_pages: 1, page_size: 75, receiver_count: 9 } });
    await expect(fetchMovements(scope, ["111"], null)).rejects.toThrow("Too many receivers");
  });

  it("fails rather than reading as nothing received or sold", async () => {
    answer([], [sale("1", 5)]);
    api.receivers.mockResolvedValue({ data: { error: 1, msg: "down" } });
    await expect(fetchItemMovement(scope, "111", null)).rejects.toThrow("down");
    answer([], []);
    api.sales.mockResolvedValue({ data: { error: 1, msg: "no sales" } });
    await expect(fetchItemMovement(scope, "111", null)).rejects.toThrow("no sales");
  });
});

describe("movementFigures", () => {
  const of = (received: number, sold: number, deliveries = 1, weighed = false): ItemMovement => ({
    movement: { days: 14, start: "2026-12-04", received, sold, net: Math.round((received - sold) * 10) / 10, deliveries },
    weighed,
  });

  it("names the three figures", () => {
    expect(movementFigures(of(1, 1)).map((f) => f.label)).toEqual(["Received", "Sold", "Inventory Count"]);
  });

  it("signs the count, and leaves a level one bare", () => {
    expect(said(of(24, 29))).toEqual(["24", "29", "-5"]);
    expect(said(of(1640, 596))).toEqual(["1,640", "596", "+1,044"]);
    expect(said(of(20, 20))).toEqual(["20", "20", "0"]);
  });

  it("counts nothing received as 0, so the count is what sold", () => {
    expect(said(of(0, 18, 0))).toEqual(["0", "18", "-18"]);
    expect(said({ movement: null, weighed: false })).toEqual(["0", "0", "0"]);
  });

  it("reads a weighed item in pounds", () => {
    expect(said(of(180, 164.3, 2, true))).toEqual(["180.000 lb", "164.300 lb", "+15.700 lb"]);
  });
});
