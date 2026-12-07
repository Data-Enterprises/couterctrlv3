import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CtaStrip from "@/components-dev/CtaStrip";

/*
 * The house CTA strip: closed by default, Show / Hide on its button, and the
 * detail growing open from under the strip rather than popping in.
 */

const tone = { border: "border-line_field", bg: "bg-fill_soft", hoverBg: "hover:bg-fill_muted", text: "text-content" };

describe("CtaStrip", () => {
  it("opens and closes its detail smoothly, hidden from readers while closed", () => {
    render(<CtaStrip tone={tone} label="Voided: here against IGA 15" detail={<span>the working</span>} />);
    const panel = screen.getByText("the working").closest("[aria-hidden]") as HTMLElement;
    expect(panel.getAttribute("aria-hidden")).toBe("true");
    expect(panel.className).toContain("grid-rows-[0fr]");
    expect(panel.className).toContain("transition-[grid-template-rows]");
    fireEvent.click(screen.getByText("Show"));
    expect(panel.getAttribute("aria-hidden")).toBe("false");
    expect(panel.className).toContain("grid-rows-[1fr]");
    fireEvent.click(screen.getByText("Hide"));
    expect(panel.getAttribute("aria-hidden")).toBe("true");
  });

  it("carries a control at its right that does not open it", () => {
    let clicked = 0;
    render(
      <CtaStrip tone={tone} label="Voided" detail={<span>the working</span>} action={<button onClick={() => (clicked += 1)}>Investigate</button>} />,
    );
    fireEvent.click(screen.getByText("Investigate"));
    expect(clicked).toBe(1);
    expect(screen.getByText("Show")).toBeTruthy();
  });
});
