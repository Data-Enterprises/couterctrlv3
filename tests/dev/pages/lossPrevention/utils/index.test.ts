import { describe, expect, it } from "vitest";
import { COLUMN_FILL } from "@/pages/lossPrevention/dev/utils";
import { gradeOf, pctChange } from "@/pages/lossPrevention/dev/utils/signals";

/* The column fills by grade, shared by the By day and By hour slides and the Hours comparison. */

describe("the column fills", () => {
  it("follow the grade, pale navy when not up", () => {
    expect(COLUMN_FILL[gradeOf(pctChange(947, 82), 5)]).toBe("bg-red-500");
    expect(COLUMN_FILL[gradeOf(pctChange(90, 100), 5)]).toBe("bg-brand_navy/30");
  });
});
