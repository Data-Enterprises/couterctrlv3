import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import type { TicketsCtx } from "@/pages/tickets/dev/hooks";
import ReportIssueModal from "@/pages/tickets/dev/components/modals/ReportIssueModal";

// The form itself is tested on its own; here only whether it opens.
vi.mock("@/pages/tickets/dev/components/newTicket/NewTicketModal", () => ({
  default: () => <div>the form</div>,
}));

let ctx: TicketsCtx;
vi.mock("@/pages/tickets/dev/hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/pages/tickets/dev/hooks")>()),
  useTicketsCtx: () => ctx,
}));

const load = vi.fn();
// One object, as the store hands back the same one on every render.
const from = { from: "/sales", page: "Sales", area: "Performance" };
const ctxWith = (scope: string | null, loading: boolean) =>
  ({
    reportIssue: from,
    scope,
    loading,
    lookups: {},
    load,
    loadLookups: vi.fn(),
  }) as unknown as TicketsCtx;

const tree = (store: ReturnType<typeof setupStore>) => (
  <Provider store={store}>
    <ReportIssueModal />
  </Provider>
);

describe("Report an issue from another page", () => {
  beforeEach(() => load.mockReset());

  it("asks the queue who this is before the form opens, so the desk gets its Internal box", () => {
    const store = setupStore();
    ctx = ctxWith(null, false);
    // As the real one does, asking marks the queue loading at once.
    load.mockImplementation(() => {
      ctx = ctxWith(null, true);
    });
    const { rerender } = render(tree(store));
    expect(load).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("the form")).toBeNull();

    ctx = ctxWith("all", false);
    rerender(tree(store));
    expect(screen.getByText("the form")).toBeTruthy();
  });

  it("opens straight away once the Tickets page has said who this is", () => {
    ctx = ctxWith("stores", false);
    render(tree(setupStore()));
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByText("the form")).toBeTruthy();
  });

  it("waits on the Tickets page's own ask rather than asking again", () => {
    const store = setupStore();
    ctx = ctxWith(null, true);
    const { rerender } = render(tree(store));
    expect(load).not.toHaveBeenCalled();
    expect(screen.queryByText("the form")).toBeNull();

    ctx = ctxWith("all", false);
    rerender(tree(store));
    expect(screen.getByText("the form")).toBeTruthy();
  });

  it("opens as a client's form when the queue cannot be read", () => {
    const store = setupStore();
    ctx = ctxWith(null, true);
    const { rerender } = render(tree(store));
    expect(screen.queryByText("the form")).toBeNull();

    ctx = ctxWith(null, false);
    rerender(tree(store));
    expect(screen.getByText("the form")).toBeTruthy();
  });
});
