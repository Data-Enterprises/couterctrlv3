import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { setUserPrefs } from "./user";

/*
 * Signed in as someone, for support or a demo, nothing is saved to their
 * account: their last page, store and group stay as they left them.
 */

vi.mock("axios", () => ({ default: vi.fn(() => Promise.resolve({ data: { error: 0 } })) }));

const b64url = (o: object) =>
  btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (payload: object) => `${b64url({ alg: "HS256" })}.${b64url(payload)}.sig`;
const URL = "https://api.example.test/";

describe("setUserPrefs", () => {
  beforeEach(() => vi.mocked(axios).mockClear());

  it("saves your own preferences", async () => {
    await setUserPrefs(URL, jwt({ sub: "9", name: "C5m7b4" }), { userid: 9, last_route: "sales" });
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({ url: URL + "user_preferences/update", data: { userid: 9, last_route: "sales" } }),
    );
  });

  it("sends nothing while signed in as someone", async () => {
    const as = jwt({ sub: "525", name: "stephenms", imp: "9", imp_name: "C5m7b4" });
    expect(await setUserPrefs(URL, as, { userid: 525, last_search: 101 })).toBeNull();
    expect(axios).not.toHaveBeenCalled();
  });
});
