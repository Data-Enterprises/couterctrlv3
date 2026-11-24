import { describe, it, expect } from "vitest";
import { isSupportUser } from "./supportUsers";

describe("isSupportUser", () => {
  it("is true for anyone on DCR's domain", () => {
    expect(isSupportUser("emendoza@dcrpos.com")).toBe(true);
    expect(isSupportUser("wmcdonough@dcrpos.com")).toBe(true);
  });

  it("ignores case and stray spaces from the login form", () => {
    expect(isSupportUser(" EMendoza@DCRPOS.com ")).toBe(true);
  });

  it("is false for a client's email", () => {
    expect(isSupportUser("manager@houchens.com")).toBe(false);
  });

  it("is false for a look-alike domain", () => {
    expect(isSupportUser("someone@notdcrpos.com")).toBe(false);
    expect(isSupportUser("someone@dcrpos.com.evil.net")).toBe(false);
  });

  it("is false for an empty email", () => {
    expect(isSupportUser("")).toBe(false);
  });
});
