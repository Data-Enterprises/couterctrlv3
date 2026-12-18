import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Ticket } from "@/api/tickets";
import TicketHeader from "@/pages/tickets/dev/components/TicketHeader";

const ticket = (over: Partial<Ticket> = {}): Ticket =>
  ({
    id: 99,
    ticket_number: "TCK-99",
    title: "Saturday sales missing",
    description: "",
    status: "in_progress",
    priority: "normal",
    is_internal: false,
    ...over,
  }) as Ticket;

describe("TicketHeader", () => {
  it("shows the number, title, status and priority", () => {
    render(<TicketHeader ticket={ticket()} />);
    expect(screen.getByText("TCK-99")).toBeInTheDocument();
    expect(screen.getByText("Saturday sales missing")).toBeInTheDocument();
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(screen.getByText("Normal")).toBeInTheDocument();
    expect(screen.queryByText("Internal")).not.toBeInTheDocument();
  });

  it("tags urgent in the critical colours, not the error red", () => {
    render(<TicketHeader ticket={ticket({ priority: "urgent" })} />);
    const tag = screen.getByText("Urgent");
    expect(tag.className).toContain("bg-severity_critical_bg");
    expect(tag.className).not.toContain("brand_danger");
  });

  it("marks an Internal ticket", () => {
    render(<TicketHeader ticket={ticket({ is_internal: true })} />);
    expect(screen.getByText("Internal")).toBeInTheDocument();
  });
});
