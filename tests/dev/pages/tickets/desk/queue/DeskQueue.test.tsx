import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { noFilters } from "@/features/dev/devTicketsSlice";
import type { Ticket } from "@/api/tickets";
import type { TicketsCtx } from "@/pages/tickets/dev/hooks";
import DeskQueue from "@/pages/tickets/dev/desk/queue/DeskQueue";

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
    status: "in_progress",
    priority: "normal",
    is_internal: false,
    created_at: "2026-12-01T10:00:00",
    updated_at: "2026-12-10T10:00:00",
    closed_at: null,
    opened_by: 525,
    assignee_id: 7,
    assigned_tech: "Erica Tech",
    stores: [],
    labels: [],
    ...over,
  }) as Ticket;

const replied = ticket(2, { title: "Register down" });
const fresh = ticket(1, { title: "New one", assignee_id: null, assigned_tech: null, status: "open" });
const waiting = ticket(4, { title: "Asked a question", status: "waiting" });
const tickets = [fresh, replied, waiting];

const ctxWith = (over: Partial<TicketsCtx> = {}) =>
  ({
    tickets,
    rows: tickets,
    userid: 7,
    search: "",
    filters: noFilters,
    openGroups: null,
    deskSection: "queue",
    deskView: "all",
    lastWord: {
      2: { updated: replied.updated_at, at: "2026-12-10T10:00:00", client: true },
      4: { updated: waiting.updated_at, at: "2026-12-09T10:00:00", client: false },
    },
    selectedId: null,
    pending: null,
    loading: false,
    error: null,
    dispatch: vi.fn(),
    open: vi.fn(),
    refresh: vi.fn(),
    ...over,
  }) as unknown as TicketsCtx;

const draw = (onTechs = vi.fn()) =>
  render(
    <Provider store={setupStore()}>
      <DeskQueue onTechs={onTechs} />
    </Provider>,
  );

// A group's header, not the saved view of the same name.
const group = (name: RegExp) =>
  screen.getAllByRole("button", { name }).find((b) => b.hasAttribute("aria-expanded")) as HTMLElement;
const expanded = (name: RegExp) => group(name).getAttribute("aria-expanded");

describe("the desk's queue", () => {
  beforeEach(() => {
    ctx = ctxWith();
  });

  it("puts a ticket the client wrote on last under Needs response, open, and folds the rest", () => {
    draw();
    expect(expanded(/Needs response/)).toBe("true");
    expect(screen.getByText("Register down")).toBeInTheDocument();
    expect(expanded(/Unassigned/)).toBe("false");
    expect(expanded(/Waiting on the customer/)).toBe("false");
    expect(screen.queryByText("New one")).not.toBeInTheDocument();
  });

  it("opens on Unassigned when nothing needs a response", () => {
    ctx = ctxWith({ lastWord: {} });
    draw();
    expect(expanded(/Unassigned/)).toBe("true");
    expect(screen.queryByText("Needs response")).not.toBeInTheDocument();
  });

  it("opens every group with a match while searching", () => {
    ctx = ctxWith({ search: "one" });
    draw();
    expect(expanded(/Unassigned/)).toBe("true");
    expect(expanded(/Waiting on the customer/)).toBe("true");
  });

  it("keeps an opened group open beside the first", async () => {
    draw();
    await userEvent.click(group(/Unassigned/));
    expect(ctx.dispatch).toHaveBeenCalledWith({
      type: "devTickets/setOpenGroups",
      payload: ["needs", "unassigned"],
    });
  });

  it("switches saved views and to Closed", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: /^Mine/ }));
    expect(ctx.dispatch).toHaveBeenCalledWith({ type: "devTickets/setDeskView", payload: "mine" });
    await userEvent.click(screen.getByRole("button", { name: "Closed" }));
    expect(ctx.dispatch).toHaveBeenCalledWith({ type: "devTickets/setDeskSection", payload: "closed" });
  });

  it("opens the roster from Techs", async () => {
    const onTechs = vi.fn();
    draw(onTechs);
    await userEvent.click(screen.getByRole("button", { name: "Techs" }));
    expect(onTechs).toHaveBeenCalled();
  });

  it("shows the status, priority and store filters behind the filter button", async () => {
    draw();
    expect(screen.queryByText("Any status")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    expect(screen.getByText("Any status")).toBeInTheDocument();
  });
});
