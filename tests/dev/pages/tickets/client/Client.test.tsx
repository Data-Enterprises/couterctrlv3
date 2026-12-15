import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import type { Ticket, TicketComment } from "@/api/tickets";
import type { TicketsCtx } from "@/pages/tickets/dev/hooks";
import Client from "@/pages/tickets/dev/client/Client";

vi.mock("@/pages/tickets/dev/client/components/ClientNewTicket", () => ({
  default: ({ about }: { about: { ticket_number: string } | null }) => (
    <div>the form{about ? ` about ${about.ticket_number}` : ""}</div>
  ),
}));

let ctx: TicketsCtx;
vi.mock("@/pages/tickets/dev/hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/pages/tickets/dev/hooks")>()),
  useTicketsCtx: () => ctx,
}));

const ticket = (id: number, over: Partial<Ticket> = {}): Ticket =>
  ({
    id,
    ticket_number: `TCK-${id}`,
    title: `Ticket ${id}`,
    description: `About ${id}`,
    status: "open",
    priority: "normal",
    is_internal: false,
    created_at: "2026-10-21T17:48:00",
    updated_at: "2026-10-21T17:48:00",
    closed_at: null,
    opened_by: 525,
    opened_by_name: "Stephen Multi",
    category_name: "Sales",
    assignee_id: null,
    assigned_tech: null,
    labels: [],
    stores: [],
    ...over,
  }) as Ticket;

const waiting = ticket(39, {
  title: "Register 3 totals missing",
  status: "waiting",
  assignee_id: 7,
  assigned_tech: "Erica Tech",
  description:
    "Register 3 shows nothing.\n\n—\nSales · 002 - IGA IRVINGTON KY · #2 · storeid 36",
});
const closed = ticket(20, {
  title: "Suspicious grading",
  status: "closed",
  closed_at: "2026-09-25T16:57:00",
  assignee_id: 7,
  assigned_tech: "Erica Tech",
  labels: [{ id: 1, name: "type:fixed", color: "#000" }],
} as Partial<Ticket>);
const tickets = [waiting, ticket(31), ticket(22, { status: "in_progress", assignee_id: 7, assigned_tech: "Erica Tech" }), closed];

const ctxWith = (over: Partial<TicketsCtx> = {}) =>
  ({
    tickets,
    tab: "all",
    search: "",
    openGroups: null,
    scope: "stores",
    pending: null,
    loading: false,
    error: null,
    selectedId: null,
    userid: 525,
    detail: null,
    comments: [],
    attachments: [],
    detailLoading: false,
    lookups: null,
    working: false,
    newOpen: false,
    newAbout: null,
    isTech: false,
    canManage: false,
    canFileInternal: false,
    dispatch: vi.fn(),
    open: vi.fn(),
    refresh: vi.fn(),
    poll: vi.fn(() => Promise.resolve()),
    reply: vi.fn(),
    attach: vi.fn(),
    openAttachment: vi.fn(),
    ...over,
  }) as unknown as TicketsCtx;

const draw = () =>
  render(
    <Provider store={setupStore()}>
      <Client />
    </Provider>,
  );

describe("Tickets for a client", () => {
  beforeEach(() => {
    ctx = ctxWith();
  });

  it("files the open tickets under where each stands", () => {
    draw();
    expect(screen.getByRole("button", { name: /Needs your reply/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /In progress/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Waiting for a tech/ })).toBeInTheDocument();
    expect(screen.queryByText("Suspicious grading")).not.toBeInTheDocument();
  });

  it("counts Open and Closed in the header", () => {
    draw();
    expect(screen.getByRole("button", { name: "Open 3" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Closed 1" })).toBeInTheDocument();
  });

  it("names the heading for the scope", () => {
    draw();
    expect(screen.getByText("Your stores' tickets")).toBeInTheDocument();
  });

  it("opens a ticket when its row is clicked", async () => {
    draw();
    await userEvent.click(screen.getByText("Register 3 totals missing"));
    expect(ctx.open).toHaveBeenCalledWith(39);
  });

  it("asks for a New ticket from the list", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: "New ticket" }));
    expect(ctx.dispatch).toHaveBeenCalledWith({ type: "devTickets/openNew", payload: true });
  });

  it("shows an open ticket's facts and where it was sent from, without ids", () => {
    ctx = ctxWith({
      selectedId: 39,
      detail: waiting,
      comments: [{ id: 1, userid: 525, comment: waiting.description, is_internal: false, created_at: "2026-10-26T14:10:00", author_name: "Stephen Multi" } as TicketComment],
    });
    draw();
    expect(screen.getByText("Sent from")).toBeInTheDocument();
    expect(screen.getAllByText("002 - IGA IRVINGTON KY").length).toBeGreaterThan(0);
    expect(screen.queryByText(/storeid/)).not.toBeInTheDocument();
    expect(screen.getByText("Register 3 shows nothing.")).toBeInTheDocument();
    expect(screen.getByText("Waiting on your reply")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Write a reply" })).toBeInTheDocument();
  });

  it("never offers a client the desk's controls", () => {
    ctx = ctxWith({ selectedId: 39, detail: waiting });
    draw();
    expect(screen.queryByText("Techs")).not.toBeInTheDocument();
    expect(screen.queryByText("Internal note")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByText(/Reopen/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Take it/)).not.toBeInTheDocument();
  });

  it("closes a closed ticket's reply box and says how it ended", () => {
    ctx = ctxWith({ tab: "closed", selectedId: 20, detail: closed });
    draw();
    expect(screen.queryByRole("textbox", { name: "Write a reply" })).not.toBeInTheDocument();
    expect(screen.getAllByText(/Closed .* \| Fixed/).length).toBeGreaterThan(0);
  });

  it("writes a new ticket in the middle panel, in place of the open one", () => {
    ctx = ctxWith({ newOpen: true, selectedId: 20, detail: closed });
    draw();
    expect(screen.getByText("the form")).toBeInTheDocument();
    expect(screen.queryByText("About this ticket")).not.toBeInTheDocument();
  });

  it("offers New ticket about this on a closed ticket", async () => {
    ctx = ctxWith({ tab: "closed", selectedId: 20, detail: closed });
    draw();
    await userEvent.click(screen.getByRole("button", { name: "New ticket about this" }));
    expect(ctx.dispatch).toHaveBeenCalledWith({ type: "devTickets/openFollowUp", payload: 20 });
  });

  it("hands the form the ticket it follows up on", () => {
    ctx = ctxWith({ newOpen: true, newAbout: 20 });
    draw();
    expect(screen.getByText("the form about TCK-20")).toBeInTheDocument();
  });

  const expanded = (name: RegExp) =>
    screen.getByRole("button", { name }).getAttribute("aria-expanded");

  it("loads with Needs your reply open and every other group folded", () => {
    draw();
    expect(expanded(/Needs your reply/)).toBe("true");
    expect(expanded(/In progress/)).toBe("false");
    expect(expanded(/Waiting for a tech/)).toBe("false");
    expect(screen.queryByText("Ticket 31")).not.toBeInTheDocument();
  });

  it("loads with the first group open when Needs your reply is empty", () => {
    ctx = ctxWith({ tickets: tickets.filter((t) => t.status !== "waiting") });
    draw();
    expect(expanded(/In progress/)).toBe("true");
    expect(expanded(/Waiting for a tech/)).toBe("false");
  });

  it("opening a group keeps the open one open", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: /In progress/ }));
    expect(ctx.dispatch).toHaveBeenCalledWith({
      type: "devTickets/setOpenGroups",
      payload: ["reply", "progress"],
    });
  });

  it("clicking an open group folds it", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: /Needs your reply/ }));
    expect(ctx.dispatch).toHaveBeenCalledWith({ type: "devTickets/setOpenGroups", payload: [] });
  });

  it("shows every group the reader opened", () => {
    ctx = ctxWith({ openGroups: ["wait", "progress"] });
    draw();
    expect(expanded(/Waiting for a tech/)).toBe("true");
    expect(expanded(/In progress/)).toBe("true");
    expect(expanded(/Needs your reply/)).toBe("false");
    expect(screen.getByText("Ticket 31")).toBeInTheDocument();
  });

  it("opens every group with a match while searching", () => {
    ctx = ctxWith({ openGroups: ["wait"], search: "register" });
    draw();
    const group = screen.getByRole("button", { name: /Needs your reply/ });
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(within(group.parentElement as HTMLElement).getByText("Register 3 totals missing")).toBeInTheDocument();
  });
});
