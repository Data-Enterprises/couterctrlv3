import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusTag from "@/pages/tickets/dev/components/StatusTag";

describe("StatusTag", () => {
  it("names each status in words", () => {
    const { rerender } = render(<StatusTag status="open" size="row" />);
    expect(screen.getByText("Open")).toBeInTheDocument();
    rerender(<StatusTag status="in_progress" size="row" />);
    expect(screen.getByText("In progress")).toBeInTheDocument();
    rerender(<StatusTag status="waiting" size="row" />);
    expect(screen.getByText("Waiting")).toBeInTheDocument();
    rerender(<StatusTag status="closed" size="row" />);
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });

  it("keeps a placement class beside its own", () => {
    render(<StatusTag status="waiting" size="row" className="mt-1" />);
    const tag = screen.getByText("Waiting");
    expect(tag.className).toContain("mt-1");
    expect(tag.className).toContain("bg-severity_watch_bg");
  });
});
