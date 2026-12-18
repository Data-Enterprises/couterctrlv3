import { describe, expect, it } from "vitest";
import { toastMs, visibleToasts } from "@/components-dev/toasts/utils";
import type { ToastProps } from "@/components/toasts/interfaces";

const t = (id: string, type: ToastProps["type"]): ToastProps => ({ id, type, message: id });

describe("toastMs", () => {
  it("gives a success 4 seconds and a warning or error 8", () => {
    expect(toastMs("success", "Copied")).toBe(4000);
    expect(toastMs("info", "Copied")).toBe(4000);
    expect(toastMs("warning", "Pick a store")).toBe(8000);
    expect(toastMs("error", "That didn't load")).toBe(8000);
  });

  it("keeps a long message up longer, 50ms a character past 60, never past 15 seconds", () => {
    expect(toastMs("success", "x".repeat(60))).toBe(4000);
    expect(toastMs("success", "x".repeat(100))).toBe(6000);
    expect(toastMs("error", "x".repeat(400))).toBe(15000);
  });
});

describe("visibleToasts", () => {
  it("shows three at most, in the order they came", () => {
    const all = [t("a", "success"), t("b", "warning"), t("c", "success"), t("d", "info")];
    expect(visibleToasts(all).map((x) => x.id)).toEqual(["a", "b", "c"]);
  });

  it("puts an error ahead of a success, which waits for room", () => {
    const all = [t("a", "success"), t("b", "warning"), t("c", "success"), t("e", "error")];
    expect(visibleToasts(all).map((x) => x.id)).toEqual(["a", "b", "e"]);
    expect(visibleToasts(all.filter((x) => x.id !== "a")).map((x) => x.id)).toEqual(["b", "c", "e"]);
  });
});
