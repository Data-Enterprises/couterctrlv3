import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ExportModalShell from "@/components-dev/modals/ExportModalShell";

/* The export window fits the side it shows, and a size dragged on one side never reaches the other. */

const shell = (mode: "presets" | "custom") => (
  <ExportModalShell onClose={vi.fn()} storageKey="export-modal:test" mode={mode}>
    <p>body</p>
  </ExportModalShell>
);
const width = () => screen.getByText("body").parentElement!.style.width;

describe("ExportModalShell", () => {
  beforeEach(() => localStorage.clear());

  it("is snug on Presets and wide on Custom, and never wider than the screen", () => {
    const { rerender } = render(shell("presets"));
    expect(width()).toBe("620px");
    expect(screen.getByText("body").parentElement!.style.maxWidth).toBe("calc(100vw - 2rem)");
    rerender(shell("custom"));
    expect(width()).toBe("1140px");
    rerender(shell("presets"));
    expect(width()).toBe("620px");
  });

  it("keeps a dragged size for that side only", () => {
    const { rerender, unmount } = render(shell("presets"));
    screen.getByText("body").parentElement!.getBoundingClientRect = () => ({ width: 620, height: 500 }) as DOMRect;
    fireEvent.mouseDown(screen.getByTitle("Drag to resize"), { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 100, clientY: 0 });
    fireEvent.mouseUp(document);
    expect(width()).toBe("720px");
    rerender(shell("custom"));
    expect(width()).toBe("1140px");
    unmount();
    render(shell("presets"));
    expect(width()).toBe("720px");
  });
});
