import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { setupStore } from "../../store";
import { setIsSupport } from "../../features/userSlice";
import Tickets from "./Tickets";

/* The Tickets route is support users only for now: anyone else who types it in lands on Sales. */

vi.mock("./dev/Tickets", () => ({ default: () => <div>The ticket desk</div> }));
vi.mock("../../components/DevOnlyNotice", () => ({ default: () => <div>Dev only</div> }));

const at = (isSupport: boolean) => {
  const store = setupStore();
  store.dispatch(setIsSupport(isSupport));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/tickets"]}>
        <Routes>
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/sales" element={<div>Sales</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe("the Tickets route", () => {
  it("sends anyone who is not support to Sales", () => {
    at(false);
    expect(screen.getByText("Sales")).toBeTruthy();
    expect(screen.queryByText("The ticket desk")).toBeNull();
  });

  it("lets a support user through to the page", () => {
    at(true);
    expect(screen.queryByText("Sales")).toBeNull();
  });
});
