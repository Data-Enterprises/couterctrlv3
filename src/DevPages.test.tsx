import { describe, expect, it } from "vitest";
import { Provider } from "react-redux";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { setupStore } from "@/store";
import { setApiEnv } from "@/features/appSlice";
import { ToastSwitch } from "@/DevPages";
import { useToast } from "@/components/toasts/hooks/useToast";

const Say = () => {
  const toast = useToast();
  return <button onClick={() => toast.warn("Pick a store")}>say</button>;
};

const draw = (env: "dev" | "prod") => {
  const store = setupStore();
  store.dispatch(setApiEnv(env));
  render(
    <Provider store={store}>
      <ToastSwitch>
        <Say />
      </ToastSwitch>
    </Provider>,
  );
  fireEvent.click(screen.getByText("say"));
  return store;
};

describe("ToastSwitch", () => {
  it("draws dev mode's toasts in dev mode", () => {
    draw("dev");
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveTextContent("Pick a store");
    expect(screen.getByText("Warning")).toBeInTheDocument();
  });

  it("keeps today's toasts in prod", () => {
    draw("prod");
    expect(screen.queryByRole("region", { name: "Notifications" })).not.toBeInTheDocument();
    expect(screen.getByTestId("toast-message")).toHaveTextContent("Pick a store");
  });

  it("moves a toast that is up to the other look when the mode changes", () => {
    const store = draw("dev");
    act(() => {
      store.dispatch(setApiEnv("prod"));
    });
    expect(screen.queryByRole("region", { name: "Notifications" })).not.toBeInTheDocument();
    expect(screen.getByTestId("toast-message")).toHaveTextContent("Pick a store");
  });
});
