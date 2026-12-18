import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import type { Ticket } from "@/api/tickets";
import type { TicketsCtx } from "@/pages/tickets/dev/hooks";
import ClientNewTicket from "@/pages/tickets/dev/client/components/ClientNewTicket";

let ctx: TicketsCtx;
vi.mock("@/pages/tickets/dev/hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/pages/tickets/dev/hooks")>()),
  useTicketsCtx: () => ctx,
}));

const closed = {
  id: 20,
  ticket_number: "TCK-20",
  title: "Suspicious grading",
  category_id: 3,
  stores: [],
  status: "closed",
} as unknown as Ticket;

const draw = (about: Ticket | null = null) => {
  const store = setupStore();
  ctx = {
    isTech: false,
    canFileInternal: false,
    userid: 525,
    lookups: { categories: [{ id: 3, name: "Sales" }], priorities: null, attachments: undefined },
    dispatch: store.dispatch,
    file: vi.fn(() => Promise.resolve(null)),
    working: false,
  } as unknown as TicketsCtx;
  render(
    <Provider store={store}>
      <ClientNewTicket about={about} />
    </Provider>,
  );
};

const send = () => screen.getByRole("button", { name: "Send ticket" });

describe("a client's new ticket", () => {
  beforeEach(() => vi.clearAllMocks());

  it("keeps Send off until the title and what happened are in", async () => {
    draw();
    expect(send()).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText(/Saturday sales/), "Sales missing");
    expect(send()).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText(/What you expected/), "Nothing after 2 PM");
    // No stores of their own here, so it files as not about a store.
    expect(send()).toBeEnabled();
  });

  it("sends a stopped store as urgent", async () => {
    draw();
    await userEvent.type(screen.getByPlaceholderText(/Saturday sales/), "Register down");
    await userEvent.type(screen.getByPlaceholderText(/What you expected/), "Lane 2 is down");
    await userEvent.click(screen.getByText("This is stopping a store from working"));
    await userEvent.click(send());
    expect(ctx.file).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Register down", priority: "urgent", description: "Lane 2 is down" }),
      [],
      undefined,
    );
  });

  it("starts a follow-up from the closed ticket and names it in what is sent", async () => {
    draw(closed);
    expect(screen.getByText("New ticket about TCK-20")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Follow-up: Suspicious grading")).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText(/What you expected/), "Still wrong");
    await userEvent.click(send());
    expect(ctx.file).toHaveBeenCalledWith(
      expect.objectContaining({
        description: "Still wrong\n\nFollows up on TCK-20.",
        category_id: 3,
        storeids: [],
      }),
      [],
      undefined,
    );
  });

  it("never offers the Internal box to a client", () => {
    draw();
    expect(screen.queryByText("Internal: DCR only")).not.toBeInTheDocument();
  });
});
