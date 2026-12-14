import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setApiEnv, setDevToken, setProdToken } from "@/features/appSlice";
import { setUserLevel, setUsername } from "@/features/userSlice";
import { impersonate } from "@/api/login";
import SignInAsModal from "@/components-dev/SignInAsModal";

/*
 * Sign in as: their session on dev and on prod, so Mode still switches, and
 * yours kept aside for Back to my account.
 */

vi.mock("@/api/login", () => ({ impersonate: vi.fn() }));
vi.mock("@/api/user", () => ({
  getAllUsers: vi.fn(() =>
    Promise.resolve({
      data: {
        error: 0,
        users: [
          { username: "tjsmith", first_name: "Tj", last_name: "Smith", active: 1 },
          { username: "C5m7b4", first_name: "Me", last_name: "Myself", active: 1 },
          { username: "gone", first_name: "Old", last_name: "Account", active: 0 },
        ],
      },
    }),
  ),
}));
const toast = vi.hoisted(() => ({ success: vi.fn(), warning: vi.fn(), error: vi.fn() }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => toast }));

const DEV = "https://dev.example.test/";
// Shaped like a dev token: `sub` is the user's id, never their username.
const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, "");
const THEIR_DEV = `${b64({ alg: "HS256" })}.${b64({ sub: "525", name: "tjsmith", imp: "1" })}.sig`;
const PROD = "https://api.example.test/";

const session = (token: string) => ({
  data: {
    error: 0,
    access_token: token,
    first_name: "Tj",
    last_name: "Smith",
    email: "tj@example.test",
    role: 1,
    user_level: 3,
    password_change_needed: 0,
    security_question_id: 1,
    companies: [],
  },
});

const signInAs = () => {
  const store = setupStore();
  store.dispatch(setUsername("C5m7b4"));
  store.dispatch(setUserLevel(9));
  store.dispatch(setDevToken("my-dev"));
  store.dispatch(setProdToken("my-prod"));
  store.dispatch(setApiEnv("dev"));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <SignInAsModal onClose={vi.fn()} />
      </MemoryRouter>
    </Provider>,
  );
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "tjsmith" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in as them" }));
  return store;
};

describe("SignInAsModal", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_API_URL_DEV", DEV);
    vi.stubEnv("VITE_API_URL_PROD", PROD);
    vi.mocked(impersonate).mockReset();
  });

  it("holds their dev and prod sessions, and keeps yours aside", async () => {
    vi.mocked(impersonate).mockImplementation((url) =>
      Promise.resolve(session(url === PROD ? "their-prod" : THEIR_DEV)) as never,
    );
    // The toast names the username typed, never the token's id.
    const store = signInAs();
    await waitFor(() => expect(store.getState().user.username).toBe("tjsmith"));
    const { app, user } = store.getState();
    expect(impersonate).toHaveBeenCalledWith(PROD, "my-prod", "tjsmith");
    expect([app.apiEnv, app.token, app.devToken, app.prodToken]).toEqual([
      "dev",
      THEIR_DEV,
      THEIR_DEV,
      "their-prod",
    ]);
    expect(user.userLevel).toBe(3);
    expect(app.ownSession?.username).toBe("C5m7b4");
    expect(app.ownSession?.prodToken).toBe("my-prod");
    expect(toast.success).toHaveBeenCalledWith("Signed in as tjsmith");
  });

  it("lists the people you can sign in as, by name, never yourself", async () => {
    const onClose = vi.fn();
    const store = setupStore();
    store.dispatch(setUsername("C5m7b4"));
    store.dispatch(setUserLevel(9));
    store.dispatch(setDevToken("my-dev"));
    store.dispatch(setApiEnv("dev"));
    render(
      <Provider store={store}>
        <MemoryRouter>
          <SignInAsModal onClose={onClose} />
        </MemoryRouter>
      </Provider>,
    );
    fireEvent.focus(screen.getByRole("combobox"));
    expect(await screen.findByText("Tj Smith")).toBeTruthy();
    expect(screen.queryByText("Me Myself")).toBeNull();
    expect(screen.queryByText("Old Account")).toBeNull();
    fireEvent.mouseDown(screen.getByText("Tj Smith"));
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("tjsmith");
    // Picking keeps the window open, ready for Sign in as them.
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Sign in as them" })).toBeTruthy();
  });

  it("still signs in as them when prod refuses", async () => {
    vi.mocked(impersonate).mockImplementation((url) =>
      (url === PROD ? Promise.reject(new Error("no")) : Promise.resolve(session(THEIR_DEV))) as never,
    );
    const store = signInAs();
    await waitFor(() => expect(store.getState().user.username).toBe("tjsmith"));
    expect(store.getState().app.token).toBe(THEIR_DEV);
    expect(store.getState().app.prodToken).toBe("");
  });
});
