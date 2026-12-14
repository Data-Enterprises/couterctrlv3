import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { usePolling } from "@/pages/tickets/dev/hooks";

const visibility = (state: "visible" | "hidden") =>
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });

describe("usePolling (the list's 30-second check and the open ticket's 5-second one)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    visibility("visible");
  });
  afterEach(() => {
    vi.useRealTimers();
    visibility("visible");
  });

  it("runs on every tick while the tab is visible", async () => {
    const run = vi.fn(() => Promise.resolve());
    renderHook(() => usePolling(run, 30000, true));
    await vi.advanceTimersByTimeAsync(30000);
    await vi.advanceTimersByTimeAsync(30000);
    expect(run).toHaveBeenCalledTimes(2);
  });

  it("skips while the tab is hidden", async () => {
    const run = vi.fn(() => Promise.resolve());
    renderHook(() => usePolling(run, 30000, true));
    visibility("hidden");
    await vi.advanceTimersByTimeAsync(60000);
    expect(run).not.toHaveBeenCalled();
  });

  it("does not start until it is switched on", async () => {
    const run = vi.fn(() => Promise.resolve());
    const { rerender } = renderHook(({ on }) => usePolling(run, 5000, on), {
      initialProps: { on: false },
    });
    await vi.advanceTimersByTimeAsync(10000);
    expect(run).not.toHaveBeenCalled();
    rerender({ on: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("never overlaps a call that is still out", async () => {
    let finish = () => {};
    const run = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    renderHook(() => usePolling(run, 5000, true));
    await vi.advanceTimersByTimeAsync(15000);
    expect(run).toHaveBeenCalledTimes(1);
    finish();
    await vi.advanceTimersByTimeAsync(5000);
    expect(run).toHaveBeenCalledTimes(2);
  });

  it("calls the newest function it was given", async () => {
    const first = vi.fn(() => Promise.resolve());
    const second = vi.fn(() => Promise.resolve());
    const { rerender } = renderHook(({ run }) => usePolling(run, 5000, true), {
      initialProps: { run: first },
    });
    rerender({ run: second });
    await vi.advanceTimersByTimeAsync(5000);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
