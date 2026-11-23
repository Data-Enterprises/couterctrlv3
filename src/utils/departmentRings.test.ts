import { describe, expect, it } from "vitest";
import { DEPT_RING_KEY, DEPT_RING_NOTE, upcText, upcToCopy } from "./departmentRings";

describe("the department ring's UPC", () => {
  it("has none to copy or look up", () => {
    expect(upcToCopy(DEPT_RING_KEY)).toBe("");
    expect(upcToCopy("0041000")).toBe("0041000");
  });

  it("prints the note where the UPC would be", () => {
    expect(upcText(DEPT_RING_KEY)).toBe(DEPT_RING_NOTE);
    expect(upcText("0041000")).toBe("0041000");
  });
});
