import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ToastProvider } from "@/components/toasts/ToastProvider";
import { useToast } from "@/components/toasts/hooks/useToast";
import type { ToastContainerProps } from "@/components/toasts/interfaces";

const Shown = ({ toasts, removeToast }: ToastContainerProps) => (
  <ul>
    {toasts.map((t) => (
      <li key={t.id} onClick={() => removeToast(t.id)}>
        {t.message}
      </li>
    ))}
  </ul>
);

const Say = () => {
  const toast = useToast();
  return <button onClick={() => toast.success("Copied")}>say</button>;
};

const draw = (selfTimed?: boolean, container?: typeof Shown) =>
  render(
    <ToastProvider autoClose duration={4000} container={container} selfTimed={selfTimed}>
      <Say />
    </ToastProvider>,
  );

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("the toast provider", () => {
  it("still closes a toast after 4 seconds with today's container", () => {
    draw();
    fireEvent.click(screen.getByText("say"));
    expect(screen.getByTestId("toast-message")).toHaveTextContent("Copied");
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByTestId("toast-message")).not.toBeInTheDocument();
  });

  it("sets no timer for a self-timed container, and removes a closed toast at once", () => {
    draw(true, Shown);
    fireEvent.click(screen.getByText("say"));
    act(() => vi.advanceTimersByTime(30000));
    fireEvent.click(screen.getByText("Copied"));
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
  });

  it("closes what is still up when the self-timed container goes", () => {
    const { rerender } = draw(true, Shown);
    fireEvent.click(screen.getByText("say"));
    rerender(
      <ToastProvider autoClose duration={4000} container={Shown} selfTimed={false}>
        <Say />
      </ToastProvider>,
    );
    expect(screen.getByText("Copied")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
  });
});
