import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Carousel from "@/components-dev/Carousel";

/*
 * The carousel's tabs, and the control a slide can put beside its own tab: it
 * shows only while that slide is the one open.
 */

beforeAll(() => {
  // jsdom has no scrolling.
  Element.prototype.scrollTo = vi.fn();
});

const slides = [
  { label: "Types", body: <div>types body</div> },
  { label: "Items", count: 29, body: <div>items body</div>, tabAction: <button>Show all 29 items</button> },
];

describe("Carousel", () => {
  it("draws a slide's tab control only while that slide is open", () => {
    render(<Carousel slides={slides} />);
    expect(screen.queryByText("Show all 29 items")).toBeNull();
    fireEvent.click(screen.getByText("Items"));
    expect(screen.getByText("Show all 29 items")).toBeTruthy();
    fireEvent.click(screen.getByText("Types"));
    expect(screen.queryByText("Show all 29 items")).toBeNull();
  });
});
