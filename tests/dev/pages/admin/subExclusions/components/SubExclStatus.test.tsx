import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SubExclStatus from "@/pages/admin/dev/subExclusions/components/SubExclStatus";

const base = { progress: null, noStores: false, empty: false, anyRows: true };

describe("Sub exclusions status line", () => {
  it("draws rows of bars while the departments load", () => {
    const { container } = render(<SubExclStatus {...base} loading />);
    expect(screen.getByRole("status").textContent).toBe("Reading sub departments");
    expect(container.querySelectorAll('[aria-busy="true"] > div')).toHaveLength(8);
  });

  it("shows how many batches are read when it takes more than one", () => {
    render(<SubExclStatus {...base} loading progress={{ done: 2, total: 5 }} />);
    expect(screen.getByRole("status").textContent).toBe("Reading sub departments — 2 of 5 batches");
  });

  it("says why nothing shows once loaded", () => {
    render(<SubExclStatus {...base} loading={false} empty />);
    expect(screen.getByText("No departments match that search")).toBeTruthy();
  });
});
