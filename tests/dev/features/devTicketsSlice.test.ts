import { describe, expect, it } from "vitest";
import reducer, {
  initialState,
  openFollowUp,
  openNew,
  selectTicket,
  setDeskSection,
  setDeskView,
  setLastWord,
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

describe("devTicketsSlice: the desk", () => {
  it("reads a saved view through its tab, and a company view through All", () => {
    expect(reducer(initialState, setDeskView("mine")).tab).toBe("mine");
    const co = reducer(initialState, setDeskView("co:4"));
    expect(co.tab).toBe("all");
    expect(co.deskView).toBe("co:4");
  });

  it("shows closed tickets in Closed and goes back to the saved view after", () => {
    const viewing = reducer(initialState, setDeskView("urgent"));
    const closed = reducer(viewing, setDeskSection("closed"));
    expect(closed.tab).toBe("closed");
    expect(reducer(closed, setDeskSection("queue")).tab).toBe("urgent");
  });

  it("starts each view on its first group", () => {
    const s = reducer(reducer(initialState, setOpenGroups(["waiting"])), setDeskView("mine"));
    expect(s.openGroups).toBeNull();
  });

  it("keeps who wrote last per ticket", () => {
    const s = reducer(initialState, setLastWord({ id: 2, word: { updated: "u", at: "a", client: true } }));
    expect(s.lastWord[2].client).toBe(true);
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
