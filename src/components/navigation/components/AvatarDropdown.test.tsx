import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setApiEnv, setDevToken, setOwnSession, setProdToken } from "@/features/appSlice";
import { setUserLevel, setUsername } from "@/features/userSlice";
import { ownSessionFrom } from "@/utils/session";
import AvatarDropdown from "./AvatarDropdown";

const toast = vi.hoisted(() => ({ success: vi.fn(), warning: vi.fn(), error: vi.fn() }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => toast }));

/*
 * The avatar menu: everyone gets their name and Sign out; dev mode adds Report
 * an issue; level 7+ gets the Environment panel with Mode; level 9 adds View,
 * Release notes and Sign in as another user. Signed in as someone, only Mode
 * stays beyond what their own level gives.
 */

const b64url = (o: object) =>
  btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (payload: object) => `${b64url({ alg: "HS256" })}.${b64url(payload)}.sig`;

/** Both modes' tokens held, as after a sign-in. `tokens` replaces them. */
const openMenu = (
  level: number,
  env: "dev" | "prod",
  tokens: { dev: string; prod: string } = { dev: "dev-token", prod: "prod-token" },
) => {
  const store = setupStore();
  store.dispatch(setDevToken(tokens.dev));
  store.dispatch(setProdToken(tokens.prod));
  store.dispatch(setApiEnv(env));
  store.dispatch(setUserLevel(level));
  const setSignInAsOpen = vi.fn();
  render(
    <Provider store={store}>
      <MemoryRouter>
        <AvatarDropdown setReleaseNotesOpen={vi.fn()} setSignInAsOpen={setSignInAsOpen} />
      </MemoryRouter>
    </Provider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
  return { store, setSignInAsOpen };
};

describe("AvatarDropdown", () => {
  it("gives a client in prod their name, Release notes and Sign out", () => {
    openMenu(5, "prod");
    expect(screen.getByTestId("signout-btn")).toBeTruthy();
    expect(screen.getByText("Release notes")).toBeTruthy();
    expect(screen.queryByText("Environment")).toBeNull();
    expect(screen.queryByText("Report an issue")).toBeNull();
  });

  it("gives level 7 the Environment panel with Mode, not View or Sign in as", () => {
    openMenu(7, "prod");
    expect(screen.getByText("Environment")).toBeTruthy();
    expect(screen.getByText("Level 7")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Mode" })).toBeTruthy();
    expect(screen.queryByRole("group", { name: "View" })).toBeNull();
    expect(screen.queryByText("Sign in as another user")).toBeNull();
  });

  it("gives level 9 in dev every item", () => {
    openMenu(9, "dev");
    for (const label of ["Release notes", "Report an issue", "Sign in as another user"])
      expect(screen.getByText(label)).toBeTruthy();
    expect(screen.getByRole("group", { name: "View" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Mode" })).toBeTruthy();
  });

  it("switches Mode without closing the menu", () => {
    const { store } = openMenu(9, "dev");
    fireEvent.click(screen.getByRole("button", { name: "Prod" }));
    expect(store.getState().app.apiEnv).toBe("prod");
    expect(screen.getByRole("menu", { name: "Account" })).toBeTruthy();
  });

  it("greys Mode when the other mode's token is missing", () => {
    const { store } = openMenu(9, "dev", { dev: "dev-token", prod: "" });
    const prod = screen.getByRole("button", { name: "Prod" }) as HTMLButtonElement;
    expect(prod.disabled).toBe(true);
    fireEvent.click(prod);
    expect(store.getState().app.apiEnv).toBe("dev");
  });

  it("keeps Mode, and only Mode, while signed in as a level 3", () => {
    const as = jwt({ sub: "tjsmith", imp: 1, imp_name: "C5m7b4" });
    const { store } = openMenu(3, "dev", { dev: as, prod: as });
    expect(screen.getByText("Level 3")).toBeTruthy();
    expect(screen.queryByRole("group", { name: "View" })).toBeNull();
    expect(screen.queryByText("Sign in as another user")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Prod" }));
    expect(store.getState().app.apiEnv).toBe("prod");
    expect(store.getState().app.token).toBe(as);
  });

  it("takes you back to your own account from Back to my account", () => {
    const store = setupStore();
    store.dispatch(setUsername("C5m7b4"));
    store.dispatch(setUserLevel(9));
    store.dispatch(setDevToken("my-dev"));
    store.dispatch(setProdToken("my-prod"));
    store.dispatch(setApiEnv("dev"));
    const own = ownSessionFrom(store.getState().app, store.getState().user);
    const as = jwt({ sub: "tjsmith", imp: 1, imp_name: "C5m7b4" });
    store.dispatch(setUsername("tjsmith"));
    store.dispatch(setUserLevel(3));
    store.dispatch(setDevToken(as));
    store.dispatch(setApiEnv("dev"));
    store.dispatch(setOwnSession(own));
    render(
      <Provider store={store}>
        <MemoryRouter>
          <AvatarDropdown setReleaseNotesOpen={vi.fn()} setSignInAsOpen={vi.fn()} />
        </MemoryRouter>
      </Provider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getByText("Signed in as tjsmith")).toBeTruthy();
    expect(screen.getByText("Back to my account returns to you")).toBeTruthy();
    fireEvent.click(screen.getByText("Back to my account"));
    expect(store.getState().user.username).toBe("C5m7b4");
    expect(store.getState().user.userLevel).toBe(9);
    expect(store.getState().app.token).toBe("my-dev");
    expect(store.getState().app.ownSession).toBeNull();
    expect(toast.success).toHaveBeenCalledWith("Back on your own account");
  });

  it("opens Sign in as another user and closes the menu", async () => {
    const { setSignInAsOpen } = openMenu(9, "dev");
    fireEvent.click(screen.getByText("Sign in as another user"));
    expect(setSignInAsOpen).toHaveBeenCalledWith(true);
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Account" })).toBeNull());
  });

  it("closes on Escape, once its closing animation has run", async () => {
    openMenu(5, "prod");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("menu", { name: "Account" })).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Account" })).toBeNull());
  });
});
