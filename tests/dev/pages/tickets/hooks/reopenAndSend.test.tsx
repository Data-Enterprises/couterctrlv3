import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { Provider } from "react-redux";
import type { ReactNode } from "react";
import { setupStore } from "@/store";
import { selectTicket, setDetail } from "@/features/dev/devTicketsSlice";
import type { Ticket } from "@/api/tickets";
import { useTicketsCtx } from "@/pages/tickets/dev/hooks";

const setStatus = vi.fn();
const addComment = vi.fn();
vi.mock("@/api/tickets", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/api/tickets")>()),
  setTicketStatus: (...args: unknown[]) => setStatus(...args),
  addTicketComment: (...args: unknown[]) => addComment(...args),
}));
vi.mock("@/hooks/useDevApi", () => ({ useDevApi: () => ({ url: "dev", token: "t" }) }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => vi.fn() }));

const ticket = (status: Ticket["status"]): Ticket =>
  ({ id: 19, ticket_number: "TCK-19", title: "Printer jam", status, labels: [] }) as unknown as Ticket;

const closedTicket = () => {
  const store = setupStore();
  store.dispatch(selectTicket(19));
  store.dispatch(
    setDetail({
      ticket: ticket("closed"),
      comments: [],
      attachments: [],
      caps: { canViewAll: true, canManage: true, canManageTechs: false },
    }),
  );
  const wrapper = ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
  return { store, ...renderHook(() => useTicketsCtx(), { wrapper }) };
};

describe("Reopen and send", () => {
  beforeEach(() => {
    setStatus.mockReset();
    addComment.mockReset();
  });

  it("reopens first, then posts the reply", async () => {
    setStatus.mockResolvedValue({ data: { error: 0, success: true, ticket: ticket("open") } });
    addComment.mockResolvedValue({
      data: { error: 0, success: true, comment: { id: 5, ticket_id: 19, comment: "Back on it", is_internal: false } },
    });
    const { result, store } = closedTicket();
    let sent = false;
    await act(async () => {
      sent = await result.current.reopenAndSend("Back on it");
    });
    expect(sent).toBe(true);
    expect(setStatus.mock.calls[0][3]).toEqual({ status: "open" });
    expect(addComment.mock.calls[0][3]).toEqual({ comment: "Back on it", is_internal: false });
    expect(setStatus.mock.invocationCallOrder[0]).toBeLessThan(addComment.mock.invocationCallOrder[0]);
    expect(store.getState().dev.tickets.detail?.status).toBe("open");
    expect(store.getState().dev.tickets.comments).toHaveLength(1);
  });

  it("posts nothing when the reopen fails", async () => {
    setStatus.mockResolvedValue({ data: { error: 1, success: false } });
    const { result, store } = closedTicket();
    let sent = true;
    await act(async () => {
      sent = await result.current.reopenAndSend("Back on it");
    });
    expect(sent).toBe(false);
    expect(addComment).not.toHaveBeenCalled();
    expect(store.getState().dev.tickets.error).toBe("That ticket did not reopen.");
  });

  it("keeps the ticket reopened and says so when the reply fails", async () => {
    setStatus.mockResolvedValue({ data: { error: 0, success: true, ticket: ticket("open") } });
    addComment.mockResolvedValue({ data: { error: 1, success: false } });
    const { result, store } = closedTicket();
    let sent = true;
    await act(async () => {
      sent = await result.current.reopenAndSend("Back on it");
    });
    expect(sent).toBe(false);
    expect(store.getState().dev.tickets.detail?.status).toBe("open");
    expect(store.getState().dev.tickets.error).toBe("The ticket reopened, but the reply did not post.");
    expect(store.getState().dev.tickets.working).toBe(false);
  });
});
