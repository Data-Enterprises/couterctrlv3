import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import type { Ticket } from "@/api/tickets";
import type { TicketsCtx } from "@/pages/tickets/dev/hooks";
import TicketDetail from "@/pages/tickets/dev/desk/ticketDetail/TicketDetail";

let ctx: TicketsCtx;
vi.mock("@/pages/tickets/dev/hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/pages/tickets/dev/hooks")>()),
  useTicketsCtx: () => ctx,
}));

const storeOptions = vi.fn();
vi.mock("@/api/tickets", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/api/tickets")>()),
  getTicketStoreOptions: (...args: unknown[]) => storeOptions(...args),
}));

const irvington = { storeid: 36, store_number: "2", store_name: "002 - IGA IRVINGTON KY", company: 1, company_name: "Houchens" };
const glasgow = { storeid: 111, store_number: "1", store_name: "001 - IGA GLASGOW KY", company: 1, company_name: "Houchens" };

const ticket = (over: Partial<Ticket> = {}): Ticket =>
  ({
    id: 99,
    ticket_number: "TCK-99",
    title: "Sales not reporting",
    description: "Nothing since Saturday",
    status: "in_progress",
    priority: "normal",
    is_internal: false,
    created_at: "2026-12-02T12:07:00",
    updated_at: "2026-12-10T10:00:00",
    closed_at: null,
    opened_by: 525,
    opened_by_name: "Wayne Mcdonough",
    category_name: "Sales",
    assignee_id: 8,
    assigned_tech: "Erica Tech",
    labels: [],
    stores: [irvington, glasgow],
    ...over,
  }) as Ticket;

const ctxWith = (over: Partial<TicketsCtx> = {}) =>
  ({
    detail: ticket(),
    selectedId: 99,
    detailLoading: false,
    comments: [],
    attachments: [],
    assignees: [],
    lookups: null,
    userid: 7,
    isTech: true,
    canManage: true,
    canFileInternal: true,
    working: false,
    dispatch: vi.fn(),
    poll: vi.fn(() => Promise.resolve()),
    assign: vi.fn(),
    move: vi.fn(),
    markInternal: vi.fn(),
    reply: vi.fn(),
    attach: vi.fn(),
    openAttachment: vi.fn(),
    setStores: vi.fn(() => Promise.resolve(null)),
    ...over,
  }) as unknown as TicketsCtx;

const draw = () =>
  render(
    <Provider store={setupStore()}>
      <TicketDetail />
    </Provider>,
  );

describe("the desk's open ticket", () => {
  beforeEach(() => {
    ctx = ctxWith();
    storeOptions.mockReset();
    storeOptions.mockResolvedValue({
      data: {
        error: 0,
        success: true,
        stores: [
          { ...irvington, deactivated: false, selected: true },
          { ...glasgow, deactivated: false, selected: true },
          { storeid: 485, store_number: "485", store_name: "485 - PLF BOWLING GREEN KY", company: 1, company_name: "Houchens", deactivated: false, selected: false },
        ],
      },
    });
  });

  it("offers Take it on someone else's ticket", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: "Take it" }));
    expect(ctx.assign).toHaveBeenCalledWith(7);
  });

  it("offers Reopen on a closed ticket, and no reply box", async () => {
    ctx = ctxWith({ detail: ticket({ status: "closed", closed_at: "2026-12-11T08:42:00" }) });
    draw();
    expect(screen.queryByRole("button", { name: "Take it" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reopen" }));
    expect(ctx.move).toHaveBeenCalledWith("open");
  });

  it("counts the scope on its tab and lists the stores under it", async () => {
    draw();
    expect(screen.getByText("1 company | 2 stores")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^Scope/ }));
    expect(screen.getByText("002 - IGA IRVINGTON KY")).toBeInTheDocument();
  });

  it("removes a store and offers Undo", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: /^Scope/ }));
    await userEvent.click(screen.getByRole("button", { name: "Remove 002 - IGA IRVINGTON KY from this ticket" }));
    expect(ctx.setStores).toHaveBeenCalledWith([111]);
    expect(await screen.findByText("002 - IGA IRVINGTON KY was removed from this ticket.")).toBeInTheDocument();
  });

  it("asks before leaving an unsaved scope edit, and Discard goes back", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: /^Scope/ }));
    await userEvent.click(screen.getByRole("button", { name: "Edit scope" }));
    await userEvent.click(await screen.findByText("485 - PLF BOWLING GREEN KY"));
    expect(screen.getByText("Adding")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^Conversation/ }));
    expect(screen.getByText("You have unsaved scope changes.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(screen.getByRole("button", { name: /^Conversation/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("saves an edited scope", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: /^Scope/ }));
    await userEvent.click(screen.getByRole("button", { name: "Edit scope" }));
    await userEvent.click(await screen.findByText("485 - PLF BOWLING GREEN KY"));
    await userEvent.click(screen.getByRole("button", { name: "Save scope" }));
    expect(ctx.setStores).toHaveBeenCalledWith([36, 111, 485]);
  });

  it("keeps the reply in the box when Reopen and send fails", async () => {
    ctx = ctxWith({
      detail: ticket({ status: "closed", closed_at: "2026-12-11T08:42:00" }),
      reopenAndSend: vi.fn(() => Promise.resolve(false)),
    });
    draw();
    await userEvent.type(screen.getByLabelText("Write a reply"), "Back on it");
    await userEvent.click(screen.getByRole("button", { name: "Reopen and send" }));
    expect(ctx.reopenAndSend).toHaveBeenCalledWith("Back on it");
    expect(screen.getByLabelText("Write a reply")).toHaveValue("Back on it");
  });

  it("shows an internal note only to whoever wrote it", () => {
    const note = (id: number, userid: number, comment: string) => ({
      id,
      ticket_id: 99,
      userid,
      comment,
      is_internal: true,
      created_at: "2026-12-15T09:49:00",
      author_username: `u${userid}`,
      author_name: `User ${userid}`,
    });
    ctx = ctxWith({ comments: [note(1, 7, "my own note"), note(2, 8, "someone else's note")] });
    draw();
    expect(screen.getByText("my own note")).toBeInTheDocument();
    expect(screen.queryByText("someone else's note")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Conversation/ })).toHaveTextContent("1");
  });

  it("names the tech where there is no assign control", () => {
    ctx = ctxWith({ canManage: false });
    draw();
    expect(screen.getByText("Erica Tech")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Take it" })).not.toBeInTheDocument();
  });
});
