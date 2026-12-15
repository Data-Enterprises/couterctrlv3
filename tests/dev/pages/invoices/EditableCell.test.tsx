import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import EditableCell from "@/pages/invoices/dev/EditableCell";

const cell = (edited: boolean, suggested: string | null) =>
  render(
    <EditableCell
      label="Line 1 extended retail"
      value="20.00"
      field="ba_retail_ext"
      align="right"
      edited={edited}
      suggested={suggested}
      onCommit={vi.fn()}
      onRevert={vi.fn()}
    />,
  );

describe("EditableCell", () => {
  it("says a suggested correction changed the value, and what it was", () => {
    cell(false, "the file says $19.98");
    const button = screen.getByRole("button", {
      name: "Line 1 extended retail, suggested correction",
    });
    expect(button.getAttribute("title")).toBe(
      "Suggested correction — the file says $19.98",
    );
  });

  it("reads as corrected by hand when it is both", () => {
    cell(true, "the file says $19.98");
    const button = screen.getByRole("button", {
      name: "Line 1 extended retail, corrected",
    });
    expect(button.getAttribute("title")).toBe(
      "Corrected — Backspace to put the file's value back",
    );
  });

  it("marks neither on a value nobody changed", () => {
    cell(false, null);
    expect(
      screen.getByRole("button", { name: "Line 1 extended retail" }),
    ).toBeTruthy();
  });
});
