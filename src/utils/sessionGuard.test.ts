import { describe, it, expect, beforeEach, vi } from "vitest";
import axios from "axios";
import { setupStore } from "../store";
import { setApiEnv, setDevToken, setLoggedIn, setOwnSession } from "../features/appSlice";
import { setUsername } from "../features/userSlice";
import { armSessionGuard, shouldSignOut, signOutReasonFor } from "./sessionGuard";

const DEV = "https://dev.example.test/";
const PROD = "https://api.example.test/";

const err = (status: number, url: string) => ({
  response: { status } as never,
  config: { url } as never,
});

const SIGNED_IN = { loggedIn: true, apiEnv: "dev" as const };

describe("shouldSignOut", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_API_URL_DEV", DEV);
    vi.stubEnv("VITE_API_URL_PROD", PROD);
  });

  it("signs out on a 401 from our API", () => {
    expect(shouldSignOut(err(401, DEV + "users/"), SIGNED_IN)).toBe(true);
  });

  it("counts the prod base URL as ours too", () => {
    expect(shouldSignOut(err(401, PROD + "sales/topitems"), SIGNED_IN)).toBe(true);
  });

  it("leaves a wrong password to the sign-in form", () => {
    expect(shouldSignOut(err(401, DEV + "auth/login"), SIGNED_IN)).toBe(false);
  });

  it("leaves another backend's 401 alone", () => {
    expect(shouldSignOut(err(401, "https://legacy.example.test/x"), SIGNED_IN)).toBe(false);
  });

  it("ignores anything but a 401", () => {
    expect(shouldSignOut(err(403, DEV + "users/"), SIGNED_IN)).toBe(false);
    expect(shouldSignOut(err(500, DEV + "users/"), SIGNED_IN)).toBe(false);
  });

  it("signs out once: the rest of the burst arrives already signed out", () => {
    expect(
      shouldSignOut(err(401, DEV + "users/"), { loggedIn: false, apiEnv: "dev" }),
    ).toBe(false);
  });

  it("stays out of prod mode until prod is promoted", () => {
    expect(
      shouldSignOut(err(401, PROD + "users/"), { loggedIn: true, apiEnv: "prod" }),
    ).toBe(false);
  });
});

describe("signOutReasonFor", () => {
  it("says the account was deactivated when the API says so", () => {
    expect(signOutReasonFor("This account is no longer active")).toMatch(/deactivated/);
  });

  it("says the session ended for anything else", () => {
    expect(signOutReasonFor("Invalid token, details: Signature has expired")).toMatch(
      /session has ended/,
    );
    expect(signOutReasonFor(undefined)).toMatch(/session has ended/);
  });
});

describe("armSessionGuard, signed in as someone", () => {
  it("takes you back to your own account when their session runs out", () => {
    vi.stubEnv("VITE_API_URL_DEV", DEV);
    vi.stubEnv("VITE_API_URL_PROD", PROD);
    const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, "");
    const store = setupStore();
    store.dispatch(setUsername("tjsmith"));
    // A dev token names people by id.
    store.dispatch(setDevToken(`${b64({ alg: "HS256" })}.${b64({ sub: "525", imp: "1" })}.sig`));
    store.dispatch(setApiEnv("dev"));
    store.dispatch(setLoggedIn(true));
    store.dispatch(
      setOwnSession({
        username: "C5m7b4",
        apiEnv: "dev",
        devToken: "my-dev",
        prodToken: "my-prod",
        legacyToken: "",
        session: {
          error: 0,
          access_token: "my-dev",
          first_name: "",
          last_name: "",
          email: "",
          role: 9,
          user_level: 9,
          password_change_needed: 0,
          security_question_id: 1,
          companies: [],
        },
      }),
    );
    const id = armSessionGuard(store);
    const handlers = (axios.interceptors.response as unknown as {
      handlers: { rejected: (e: unknown) => unknown }[];
    }).handlers;
    void handlers[id].rejected(err(401, DEV + "sales/daily"));
    axios.interceptors.response.eject(id);

    const { app, user } = store.getState();
    expect(user.username).toBe("C5m7b4");
    expect(app.token).toBe("my-dev");
    expect(app.sessionNotice).toBe("Your session as tjsmith ended. You're back on your own account.");
  });
});
