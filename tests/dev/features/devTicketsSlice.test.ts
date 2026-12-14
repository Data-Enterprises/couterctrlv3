import { describe, expect, it } from "vitest";
import reducer, {
  initialState,
  setOpenGroups,
  setTickets,
} from "@/features/dev/devTicketsSlice";

const caps = { canViewAll: false, canManage: false, canManageTechs: false };

describe("devTicketsSlice: which view, and the list's open groups", () => {
  it("has not been answered until the list arrives", () => {
    expect(initialState.answered).toBe(false);
    const next = reducer(initialState, setTickets({ tickets: [], caps }));
    expect(next.answered).toBe(true);
  });

  it("starts with nothing picked, so the list opens its first group", () => {
    expect(initialState.openGroups).toBeNull();
  });

  it("holds the groups the reader opened, several at once", () => {
    const s = reducer(initialState, setOpenGroups(["reply", "progress"]));
    expect(s.openGroups).toEqual(["reply", "progress"]);
  });
});
