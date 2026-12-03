import { describe, it, expect } from "vitest";
import { isSupportUser } from "./supportUsers";

describe("isSupportUser", () => {
  it("is true for each person on the support list", () => {
    expect(isSupportUser("jdilleha@dcrpos.com")).toBe(true);
    expect(isSupportUser("wmcdonough@dcrpos.com")).toBe(true);
    expect(isSupportUser("emendoza@dcrpos.com")).toBe(true);
  });

  it("ignores case and stray spaces from the login form", () => {
    expect(isSupportUser(" EMendoza@DCRPOS.com ")).toBe(true);
  });

  it("is false for someone at DCR who is not on the list", () => {
    expect(isSupportUser("someone@dcrpos.com")).toBe(false);
  });

  it("is false for a client's email", () => {
    expect(isSupportUser("manager@houchens.com")).toBe(false);
  });
});
