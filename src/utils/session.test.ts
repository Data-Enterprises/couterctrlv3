import { describe, expect, it } from "vitest";
import { setupStore } from "@/store";
import { setDevToken, setProdToken, setApiEnv } from "@/features/appSlice";
import { setUserLevel, setUsername } from "@/features/userSlice";
import {
  impersonatedBy,
  impersonateFailureText,
  ownSessionFrom,
  restoreOwnSession,
  signInRefused,
  tokenClaim,
  tokenUsable,
} from "./session";

const b64url = (o: object) =>
  btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (payload: object) => `${b64url({ alg: "HS256" })}.${b64url(payload)}.sig`;
const refused = (status: number) => ({ response: { status, data: {} } });

describe("signInRefused", () => {
  it("reads a 401 as a wrong username or password", () => {
    expect(signInRefused(refused(401))).toBe(true);
  });

  it("reads any other 4xx the same way", () => {
    expect(signInRefused(refused(404))).toBe(true);
    expect(signInRefused(refused(422))).toBe(true);
  });

  it("reads no response, or a 5xx, as the server not answering", () => {
    expect(signInRefused(new Error("Network Error"))).toBe(false);
    expect(signInRefused(refused(502))).toBe(false);
    expect(signInRefused(undefined)).toBe(false);
  });
});

describe("tokenClaim / impersonatedBy", () => {
  it("names the caller behind an impersonated token", () => {
    const t = jwt({ sub: "tjsmith", imp: "C5m7b4", exp: 1 });
    expect(tokenClaim(t, "sub")).toBe("tjsmith");
    expect(impersonatedBy(t)).toBe("C5m7b4");
  });

  it("reads the username from imp_name when imp is an id", () => {
    // The refactored backend puts the impersonator's id in `imp`.
    const t = jwt({ sub: "88", name: "tjsmith", imp: "42", imp_name: "C5m7b4", exp: 1 });
    expect(impersonatedBy(t)).toBe("C5m7b4");
  });

  it("is null for an ordinary sign-in", () => {
    expect(impersonatedBy(jwt({ sub: "tjsmith", exp: 1 }))).toBeNull();
  });

  it("survives base64url characters and missing padding", () => {
    // This payload base64s with a '+' (sent as '-') and one '=' of padding
    // (dropped), the two things a plain atob would trip on.
    const t = jwt({ sub: "a", imp: "??>>~~" });
    expect(impersonatedBy(t)).toBe("??>>~~");
  });

  it("is null for anything that is not a token", () => {
    expect(impersonatedBy("")).toBeNull();
    expect(impersonatedBy("not-a-token")).toBeNull();
    expect(impersonatedBy("a.%%%.c")).toBeNull();
  });
});

describe("tokenUsable", () => {
  const now = 1_800_000_000_000;
  it("takes a token that has not run out", () => {
    expect(tokenUsable(jwt({ sub: "tjsmith", exp: now / 1000 + 60 }), now)).toBe(true);
  });
  it("refuses a missing or expired token", () => {
    expect(tokenUsable("", now)).toBe(false);
    expect(tokenUsable(jwt({ sub: "tjsmith", exp: now / 1000 - 1 }), now)).toBe(false);
  });
  it("leaves a token with no readable expiry to the server", () => {
    expect(tokenUsable("prod-token", now)).toBe(true);
  });
});

describe("ownSessionFrom / restoreOwnSession", () => {
  it("returns you to your own session, tokens, level and mode", () => {
    const store = setupStore();
    store.dispatch(setUsername("C5m7b4"));
    store.dispatch(setUserLevel(9));
    store.dispatch(setDevToken("my-dev"));
    store.dispatch(setProdToken("my-prod"));
    store.dispatch(setApiEnv("dev"));
    const own = ownSessionFrom(store.getState().app, store.getState().user);

    store.dispatch(setUsername("tjsmith"));
    store.dispatch(setUserLevel(3));
    store.dispatch(setDevToken("their-dev"));
    restoreOwnSession(store.dispatch, own);

    const { app, user } = store.getState();
    expect(user.username).toBe("C5m7b4");
    expect(user.userLevel).toBe(9);
    expect([app.apiEnv, app.token, app.devToken, app.prodToken]).toEqual([
      "dev",
      "my-dev",
      "my-dev",
      "my-prod",
    ]);
    expect(app.ownSession).toBeNull();
  });
});

describe("impersonateFailureText", () => {
  it("says what each refusal means", () => {
    expect(impersonateFailureText(refused(404), "tjsmith")).toBe(
      "There is no user named tjsmith.",
    );
    expect(impersonateFailureText(refused(400), "tjsmith")).toMatch(/inactive/);
    expect(impersonateFailureText(refused(403), "tjsmith")).toMatch(/level 9/);
    expect(impersonateFailureText(refused(401), "tjsmith")).toMatch(/Sign out/);
    expect(impersonateFailureText(new Error("x"), "tjsmith")).toMatch(/Try again/);
  });
});
