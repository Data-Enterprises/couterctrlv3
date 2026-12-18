import { describe, expect, it } from "vitest";
import { openGroupKeys, toggleGroup } from "@/pages/tickets/dev/utils";

describe("which list groups are open", () => {
  const groups = [{ key: "reply" }, { key: "wait" }];

  it("is the first group only, until the reader picks", () => {
    expect(openGroupKeys(groups, null)).toEqual(["reply"]);
    expect(openGroupKeys([], null)).toEqual([]);
  });

  it("is the reader's picks once there are any, even none", () => {
    expect(openGroupKeys(groups, ["reply", "wait"])).toEqual(["reply", "wait"]);
    expect(openGroupKeys(groups, [])).toEqual([]);
  });

  it("opens or folds one group without touching the others", () => {
    expect(toggleGroup(["reply"], "wait")).toEqual(["reply", "wait"]);
    expect(toggleGroup(["reply", "wait"], "reply")).toEqual(["wait"]);
  });
});
