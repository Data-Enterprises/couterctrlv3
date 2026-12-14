import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SplitSkeleton from "@/pages/sales/dev/storePanel/components/SplitSkeleton";

describe("Store panel split skeleton", () => {
  it("says what is coming and draws the list at its own width", () => {
    const { container } = render(
      <SplitSkeleton label="Loading top items" listWidth="471px" cols={["68px", "56px"]} rows={4} />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading top items");
    const list = container.querySelector<HTMLElement>('[style*="width: 471px"]');
    expect(list).not.toBeNull();
    expect(list!.querySelectorAll('[aria-busy="true"] > div')).toHaveLength(4);
  });

  it("adds the comparison's headline only when asked", () => {
    const plain = render(<SplitSkeleton label="a" listWidth="40%" cols={[]} />);
    const withHead = render(<SplitSkeleton label="b" listWidth="40%" cols={[]} headline />);
    const bars = (c: HTMLElement) => c.querySelectorAll('[aria-hidden="true"]').length;
    // The headline is two bars: a title and the summary box under it.
    expect(bars(withHead.container) - bars(plain.container)).toBe(2);
  });
});
