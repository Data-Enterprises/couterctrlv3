import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Ticket } from "@/api/tickets";
import TicketSidebar from "@/pages/tickets/dev/desk/components/TicketSidebar";

const ticket = (id: number, over: Partial<Ticket> = {}): Ticket =>
  ({
    id,
    ticket_number: `TCK-${id}`,
    title: `Ticket ${id}`,
    status: "open",
    created_at: "2026-10-26T10:00:00",
    updated_at: "2026-11-24T10:00:00",
    opened_by: 525,
    opened_by_name: "Wayne Mcdonough",
    opened_by_username: "wmcdonough",
    category_name: "Sales",
    stores: [{ storeid: 36, store_number: "2", store_name: "002", company: 1, company_name: "Houchens" }],
    ...over,
  }) as Ticket;

describe("who sent it", () => {
  const mine = ticket(99);
  const tickets = [mine, ticket(96), ticket(88, { status: "closed" }), ticket(50, { opened_by: 1 })];

  it("names them with their username and company", () => {
    render(<TicketSidebar ticket={mine} tickets={tickets} onSelect={vi.fn()} />);
    expect(screen.getByText("wmcdonough | Houchens")).toBeInTheDocument();
  });

  it("counts their history and lists what else they filed", async () => {
    const onSelect = vi.fn();
    render(<TicketSidebar ticket={mine} tickets={tickets} onSelect={onSelect} />);
    expect(screen.getByText("Tickets filed").nextSibling).toHaveTextContent("3");
    expect(screen.getByText("Also from them | 2")).toBeInTheDocument();
    await userEvent.click(screen.getByText("Ticket 96"));
    expect(onSelect).toHaveBeenCalledWith(96);
  });
});
