import { describe, expect, it } from "vitest";
import reducer, {
  initialState,
  setTickets,
  toggleFolded,
} from "@/features/dev/devTicketsSlice";

const caps = { canViewAll: false, canManage: false, canManageTechs: false };

describe("devTicketsSlice: which view, and the client's folded groups", () => {
  it("has not been answered until the list arrives", () => {
    expect(initialState.answered).toBe(false);
    const next = reducer(initialState, setTickets({ tickets: [], caps }));
    expect(next.answered).toBe(true);
  });

  it("folds a group, and opens it again on a second click", () => {
    const once = reducer(initialState, toggleFolded("reply"));
    expect(once.folded).toEqual(["reply"]);
    const twice = reducer(once, toggleFolded("reply"));
    expect(twice.folded).toEqual([]);
  });

  it("keeps each group's fold apart", () => {
    const s = reducer(
      reducer(initialState, toggleFolded("reply")),
      toggleFolded("2026-10"),
    );
    expect(s.folded).toEqual(["reply", "2026-10"]);
  });
});
