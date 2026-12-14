import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PageSkeleton from "@/components-dev/skeleton/PageSkeleton";
import { PERF_LIST_COLS } from "@/components-dev/skeleton/utils";

describe("Page skeleton", () => {
  it("holds the list and detail panels' places and says what is loading", () => {
    const { container } = render(<PageSkeleton label="Loading coupons" listWidth="33%" />);
    expect(screen.getByRole("status").textContent).toBe("Loading coupons");
    const panels = container.querySelectorAll('section[aria-busy="true"]');
    expect(panels).toHaveLength(2);
    expect((panels[0] as HTMLElement).style.flexBasis).toBe("33%");
    // Bars, not a pill: nothing but the status says anything.
    expect(container.querySelector(".loading-pill")).toBeNull();
  });

  it("sketches only the list where the page opens with nothing picked", () => {
    const { container } = render(<PageSkeleton label="Loading receivers" listWidth="26%" detail={false} />);
    expect(container.querySelectorAll('section[aria-busy="true"]')).toHaveLength(1);
    expect(screen.getByRole("status").textContent).toBe("Loading receivers");
  });

  it("lines the list's figures up under a Performance list's columns", () => {
    const { container } = render(
      <PageSkeleton label="Loading vendors" listWidth="35%" listCols={PERF_LIST_COLS} detail={false} />,
    );
    const row = container.querySelector('section [aria-busy="true"] > div')!;
    const bars = [...row.querySelectorAll<HTMLElement>('[aria-hidden="true"]')];
    expect(bars.slice(-3).map((b) => b.style.width)).toEqual(["64px", "72px", "72px"]);
  });

  it("shows progress when there is some to show", () => {
    render(<PageSkeleton label="Building tracker" progress="Building tracker · 3 of 12 weeks" listWidth="52%" />);
    expect(screen.getByRole("status").textContent).toBe("Building tracker · 3 of 12 weeks");
  });
});
