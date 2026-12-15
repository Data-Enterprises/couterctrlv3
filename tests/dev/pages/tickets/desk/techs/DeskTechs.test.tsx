import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import * as api from "@/api/tickets";
import type { Ticket, TicketTech } from "@/api/tickets";
import type { TicketsCtx } from "@/pages/tickets/dev/hooks";
import DeskTechs from "@/pages/tickets/dev/desk/techs/DeskTechs";

let ctx: TicketsCtx;
vi.mock("@/pages/tickets/dev/hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/pages/tickets/dev/hooks")>()),
  useTicketsCtx: () => ctx,
}));

vi.mock("@/api/tickets", async (orig) => ({
  ...(await orig<typeof api>()),
  listTicketTechs: vi.fn(),
  listTechCandidates: vi.fn(),
  createTicketTech: vi.fn(),
  updateTicketTech: vi.fn(),
  assignTicket: vi.fn(),
}));

vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ error: () => {}, success: () => {}, info: () => {}, warning: () => {}, warn: () => {} }),
}));

const tech = (over: Partial<TicketTech> = {}): TicketTech => ({
  tech_id: 1,
  userid: 11,
  tech_code: "TECH-001",
  display_name: "Stephen Tech",
  is_active: true,
  created_at: "2026-10-01T00:00:00Z",
  username: "snelson",
  user_level: 9,
  user_active: 1,
  name: "Stephen Tech",
  ticket_count: 0,
  ...over,
});

const ticket = (id: number, assignee: number): Ticket =>
  ({ id, ticket_number: `TCK-${id}`, title: `Ticket ${id}`, status: "in_progress", assignee_id: assignee, updated_at: "2026-12-10T10:00:00", stores: [] }) as unknown as Ticket;

const answer = (body: Record<string, unknown>) => Promise.resolve({ data: { error: 0, success: true, ...body } });

const erica = tech({ tech_id: 2, userid: 22, username: "emendoza", name: "Erica Tech", display_name: "Erica Tech", tech_code: "TECH-006", ticket_count: 2 });

const show = (techs: TicketTech[], canManageTechs: boolean, tickets: Ticket[] = []) => {
  ctx = {
    canManageTechs,
    tickets,
    dispatch: vi.fn(),
    loadAssignees: vi.fn(),
  } as unknown as TicketsCtx;
  vi.mocked(api.listTicketTechs).mockReturnValue(answer({ techs }) as never);
  vi.mocked(api.listTechCandidates).mockReturnValue(answer({ candidates: [] }) as never);
  return render(
    <Provider store={setupStore()}>
      <DeskTechs />
    </Provider>,
  );
};

beforeEach(() => vi.clearAllMocks());

describe("the desk's Techs", () => {
  it("is the active desk, read-only, for a tech", async () => {
    show([tech(), tech({ tech_id: 3, username: "gone", name: "Gone Tech", is_active: false })], false);
    await userEvent.click(await screen.findByText("Stephen Tech"));
    expect(screen.queryByText("Gone Tech")).toBeNull();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    expect(screen.queryByTitle("Add a tech")).toBeNull();
    expect(screen.getByText("Changing a tech is a programmer's job.")).toBeTruthy();
    expect(api.listTechCandidates).not.toHaveBeenCalled();
  });

  it("is the whole roster for a programmer, grouped and summed", async () => {
    show([tech({ ticket_count: 3 }), tech({ tech_id: 3, username: "gone", name: "Gone Tech", is_active: false })], true);
    expect(await screen.findByText("Gone Tech")).toBeTruthy();
    expect(screen.getByText("1 active | 1 inactive | 3 tickets held")).toBeTruthy();
    expect(screen.getByTitle("Add a tech")).toBeTruthy();
  });

  it("flags a tech whose login is off", async () => {
    show([tech({ user_active: 0 })], false);
    expect(await screen.findByText("no sign-in")).toBeTruthy();
  });

  it("warns before standing down a tech who holds tickets, and saves only the change", async () => {
    vi.mocked(api.updateTicketTech).mockReturnValue(answer({}) as never);
    show([tech(), erica], true, [ticket(5, 22), ticket(6, 22)]);
    await userEvent.click(await screen.findByText("Erica Tech"));
    await userEvent.click(screen.getByRole("checkbox", { name: /Can take tickets/ }));
    expect(screen.getByText(/still holds 2 tickets/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    const call = vi.mocked(api.updateTicketTech).mock.calls[0];
    expect([call[2], call[3]]).toEqual([2, { is_active: false }]);
  });

  it("warns that the last active tech leaves nobody told", async () => {
    show([tech()], true);
    await userEvent.click(await screen.findByText("Stephen Tech"));
    await userEvent.click(screen.getByRole("checkbox", { name: /Can take tickets/ }));
    expect(screen.getByText(/They are the last active tech/)).toBeTruthy();
  });

  it("will not save a code another tech has", async () => {
    show([tech(), erica], true);
    await userEvent.click(await screen.findByText("Stephen Tech"));
    const code = screen.getByDisplayValue("TECH-001");
    await userEvent.clear(code);
    await userEvent.type(code, "TECH-006");
    expect(screen.getByText("That code is already in use.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("reassigns all of a tech's tickets one at a time and names any that did not move", async () => {
    vi.mocked(api.assignTicket)
      .mockReturnValueOnce(answer({ ticket: ticket(5, 11) }) as never)
      .mockReturnValueOnce(Promise.resolve({ data: { error: 1, success: false } }) as never);
    show([tech(), erica], true, [ticket(5, 22), ticket(6, 22)]);
    await userEvent.click(await screen.findByText("Erica Tech"));
    expect(screen.getByText("Holding | 2")).toBeTruthy();
    await userEvent.click(screen.getByText("Reassign all"));
    await userEvent.click(await screen.findByRole("button", { name: "Stephen Tech" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("TCK-6 did not move."));
    expect(vi.mocked(api.assignTicket).mock.calls.map((c) => [c[2], c[3]])).toEqual([
      [5, 11],
      [6, 11],
    ]);
  });
});
