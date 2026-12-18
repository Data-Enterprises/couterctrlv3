import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ToastCard from "@/components-dev/toasts/components/ToastCard";
import type { ToastProps } from "@/components/toasts/interfaces";

const toast = (type: ToastProps["type"], message = "Copied 12 UPCs"): ToastProps => ({ id: "t1", type, message });

const draw = (type: ToastProps["type"], phone = false, message?: string) => {
  const onClose = vi.fn();
  render(<ToastCard toast={toast(type, message)} phone={phone} onClose={onClose} />);
  return onClose;
};

const bar = () => screen.getByTestId("toast-bar");

describe("a dev toast", () => {
  it.each([
    ["success", "Success"],
    ["warning", "Warning"],
    ["error", "Error"],
    ["info", "Info"],
  ] as const)("titles a %s toast, over its message", (type, word) => {
    draw(type);
    expect(screen.getByText(word).tagName).toBe("STRONG");
    expect(screen.getByTestId("toast-message")).toHaveTextContent("Copied 12 UPCs");
  });

  it("outlines the card in the type's colour", () => {
    draw("success");
    expect(screen.getByTestId("toast")).toHaveClass("bg-custom-white", "border-signal_good/60");
  });

  it("looks the same on a phone, with a bigger X to tap", () => {
    draw("warning", true);
    expect(screen.getByText("Warning")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toHaveClass("h-11", "w-11");
  });

  it("announces an error at once and the rest politely", () => {
    draw("error");
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("runs its bar for its own time", () => {
    draw("warning");
    expect(bar().style.animationDuration).toBe("8000ms");
  });

  it("closes when the bar runs out, on a click anywhere, and on its X", () => {
    const end = draw("success");
    fireEvent.animationEnd(bar());
    expect(end).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("toast-message"));
    expect(end).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(end).toHaveBeenCalledTimes(3);
  });

  it("pauses under the mouse, while a finger is held on it, and while its X has focus", () => {
    draw("success");
    const card = screen.getByTestId("toast");
    expect(bar().style.animationPlayState).toBe("running");
    fireEvent.mouseEnter(card);
    expect(bar().style.animationPlayState).toBe("paused");
    fireEvent.mouseLeave(card);
    fireEvent.pointerDown(card, { pointerType: "touch" });
    expect(bar().style.animationPlayState).toBe("paused");
    fireEvent.pointerUp(card, { pointerType: "touch" });
    expect(bar().style.animationPlayState).toBe("running");
    fireEvent.focus(screen.getByRole("button", { name: "Close" }));
    expect(bar().style.animationPlayState).toBe("paused");
  });

  it("stays when a long press ends, or when its text is selected", () => {
    const now = vi.spyOn(Date, "now");
    const close = draw("error", true);
    const card = screen.getByTestId("toast");
    now.mockReturnValue(1000);
    fireEvent.pointerDown(card, { pointerType: "touch" });
    now.mockReturnValue(1800);
    fireEvent.pointerUp(card, { pointerType: "touch" });
    fireEvent.click(card);
    expect(close).not.toHaveBeenCalled();
    const sel = vi.spyOn(window, "getSelection").mockReturnValue({ toString: () => "That didn't load" } as Selection);
    fireEvent.click(card);
    expect(close).not.toHaveBeenCalled();
    sel.mockRestore();
    now.mockReturnValue(2000);
    fireEvent.pointerDown(card, { pointerType: "touch" });
    now.mockReturnValue(2100);
    fireEvent.pointerUp(card, { pointerType: "touch" });
    fireEvent.click(card);
    expect(close).toHaveBeenCalledTimes(1);
    now.mockRestore();
  });
});
