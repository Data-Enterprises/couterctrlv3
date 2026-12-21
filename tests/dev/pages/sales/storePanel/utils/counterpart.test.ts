import { beforeEach, describe, expect, it, vi } from "vitest";
import { matchWeeks, readCounterpartHours } from "@/pages/sales/dev/storePanel/utils/counterpart";

/* The other store's weeks, for the two-store tabs and the export. */

const api = vi.hoisted(() => ({ hourly: vi.fn() }));
vi.mock("@/api/sales", async (original) => ({ ...(await original<object>()), getHourly: api.hourly }));

const row = (date: string) => ({ sale_date: `${date}T00:00:00` });
const dates = { lwWeekDates: ["2026-12-01"], lyWeekDates: ["2025-12-02"] };
const weeks = {
  tw: [row("2026-12-08"), row("2026-12-09")],
  lw: [row("2026-12-01"), row("2026-12-02")],
  ly: [row("2025-12-02"), row("2025-12-09"), row("2025-12-10")],
};
const spans = {
  twStart: "2026-12-06",
  twEnd: "2026-12-12",
  lwStart: "2026-11-29",
  lwEnd: "2026-12-05",
  lyStart: "2025-12-07",
  lyEnd: "2025-12-13",
};
const read = (strict?: boolean) =>
  readCounterpartHours({ url: "", token: "" }, { storeid: 9, storeNumber: "9" }, spans, strict);

describe("matchWeeks", () => {
  it("keeps only the days that match the week's", () => {
    const out = matchWeeks(weeks, null, dates);
    expect([out.tw.length, out.lw.length, out.ly.length]).toEqual([2, 1, 1]);
  });

  it("narrows all three to a picked day", () => {
    const out = matchWeeks(weeks, "2026-12-09", dates);
    expect(out.tw).toEqual([row("2026-12-09")]);
    expect(out.lw).toEqual([row("2026-12-02")]);
    expect(out.ly).toEqual([row("2025-12-10")]);
  });
});

describe("readCounterpartHours", () => {
  beforeEach(() => api.hourly.mockReset());

  it("has no rows for an answer that carries an error, and throws when strict", async () => {
    api.hourly.mockResolvedValue({ data: { error: 1, msg: "No access" } });
    expect(await read()).toEqual({ tw: [], lw: [], ly: [] });
    await expect(read(true)).rejects.toThrow("No access");
  });
});
