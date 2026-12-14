import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setApiEnv, setDevToken } from "@/features/appSlice";
import { setUserLevel } from "@/features/userSlice";
import { useCanSeeComingSoon } from "@/hooks";
import CategoryNavList from "./CategoryNavList";

/*
 * Coming Soon is level by level, except while a level 9 is signed in as
 * someone: then the whole category shows, and so do its links in pages.
 */

const b64url = (o: object) =>
  btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (payload: object) => `${b64url({ alg: "HS256" })}.${b64url(payload)}.sig`;

const ComingSoonLinks = () => <span>{useCanSeeComingSoon() ? "links on" : "links off"}</span>;

const showNav = (token: string) => {
  const store = setupStore();
  store.dispatch(setDevToken(token));
  store.dispatch(setApiEnv("dev"));
  store.dispatch(setUserLevel(4));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <CategoryNavList
          openCategory="Coming Soon"
          setOpenCategory={vi.fn()}
          onCategoryEnter={vi.fn()}
          onCategoryLeave={vi.fn()}
        />
        <ComingSoonLinks />
      </MemoryRouter>
    </Provider>,
  );
};

describe("CategoryNavList and Coming Soon", () => {
  it("keeps Coming Soon from a level 4 signed in as themselves", () => {
    showNav(jwt({ sub: "manager1" }));
    expect(screen.queryByText("Item Comps")).toBeNull();
    expect(screen.getByText("links off")).toBeTruthy();
  });

  it("shows every Coming Soon page while a level 9 is signed in as them", () => {
    showNav(jwt({ sub: "manager1", imp: 1, imp_name: "C5m7b4" }));
    for (const page of ["Item Comps", "Item Actions", "LP Actions", "Price Opt Vendor"])
      expect(screen.getByText(page)).toBeTruthy();
    expect(screen.getByText("links on")).toBeTruthy();
  });
});
