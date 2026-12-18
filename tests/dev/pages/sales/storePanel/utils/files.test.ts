import { describe, expect, it } from "vitest";
import { fileDateLabel } from "@/pages/sales/dev/storePanel/utils/files";

describe("an export's file name dates", () => {
  it("names one date, a range, or a range across years", () => {
    expect(fileDateLabel("2026-11-03", "2026-11-03")).toBe("Nov 3, 2026");
    expect(fileDateLabel("2026-11-01", "2026-11-03")).toBe(
      "Nov 1 – Nov 3, 2026",
    );
    expect(fileDateLabel("2026-12-30", "2027-01-02")).toBe(
      "Dec 30, 2026 – Jan 2, 2027",
    );
  });
});
