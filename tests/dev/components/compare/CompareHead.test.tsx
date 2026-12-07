import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CompareHead from "@/components-dev/compare/CompareHead";

/*
 * The head of every compare-mode tab: the shared Back, the headline, who the
 * store is measured against, and what the tab sets under it.
 */

describe("CompareHead", () => {
  it("goes back to all stores and names the counterpart", () => {
    const onBack = vi.fn();
    render(
      <CompareHead onBack={onBack} headline={<p>Behind by $1,200</p>} vsName="IGA 10" right={<button>?</button>}>
        <div>the bar</div>
      </CompareHead>,
    );
    expect(screen.getByText("Behind by $1,200")).toBeTruthy();
    expect(screen.getByText("vs IGA 10")).toBeTruthy();
    expect(screen.getByText("the bar")).toBeTruthy();
    fireEvent.click(screen.getByTitle("Back to all stores"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("leaves out the vs line when the headline already names the store", () => {
    render(<CompareHead onBack={() => {}} headline={<span>How Glasgow trades against IGA 10</span>} />);
    expect(screen.queryByText(/^vs /)).toBeNull();
  });
});
