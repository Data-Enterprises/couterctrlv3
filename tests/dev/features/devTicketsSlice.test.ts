import { describe, expect, it } from "vitest";
import reducer, {
  initialState,
  openFollowUp,
  openNew,
  selectTicket,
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

describe("devTicketsSlice: the new ticket form", () => {
  it("opens for a follow-up with the ticket it follows", () => {
    const s = reducer(initialState, openFollowUp(20));
    expect(s.newOpen).toBe(true);
    expect(s.newAbout).toBe(20);
  });

  it("a plain New ticket follows nothing", () => {
    const s = reducer(reducer(initialState, openFollowUp(20)), openNew(true));
    expect(s.newAbout).toBeNull();
  });

  it("is put away when a ticket is opened", () => {
    const s = reducer(reducer(initialState, openFollowUp(20)), selectTicket(31));
    expect(s.newOpen).toBe(false);
    expect(s.newAbout).toBeNull();
  });
});
