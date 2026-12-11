import { describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { render, screen } from "@testing-library/react";
import { setupStore } from "@/store";
import { setIsDesktop } from "@/features/appSlice";
import ToastContainer from "@/components-dev/toasts/ToastContainer";
import type { ToastProps } from "@/components/toasts/interfaces";

const toasts: ToastProps[] = [
  { id: "a", type: "success", message: "Copied" },
  { id: "b", type: "warning", message: "Pick a store" },
  { id: "c", type: "success", message: "Saved" },
  { id: "d", type: "error", message: "That didn't load" },
];

const draw = (desktop: boolean) => {
  const store = setupStore();
  store.dispatch(setIsDesktop(desktop));
  render(
    <Provider store={store}>
      <ToastContainer toasts={toasts} removeToast={vi.fn()} />
    </Provider>,
  );
};

describe("dev mode's toasts", () => {
  it("sit top right under the title bar on a desktop, above pop-ups, three at most with the error among them", () => {
    draw(true);
    const place = screen.getByRole("region", { name: "Notifications" });
    expect(place).toHaveClass("top-[60px]", "right-3", "z-[6000]");
    expect(screen.getAllByTestId("toast-message").map((m) => m.textContent)).toEqual([
      "Copied",
      "Pick a store",
      "That didn't load",
    ]);
  });

  it("sit bottom centre over the tab bar on a phone", () => {
    draw(false);
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveClass("bottom-[68px]", "inset-x-2.5");
  });
});
