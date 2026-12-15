import { describe, expect, it } from "vitest";
import { emailOk } from "@/pages/organization/dev/users/create/utils/email";

// Each case was run through the backend's own EmailStr, 15 Dec 2026.
describe("emailOk", () => {
  it.each([
    "jo.lane@acme.com",
    "JO.Lane@Acme.COM",
    "jo+store12@acme.com",
    "jo_lane-2@sub.acme.co.uk",
    "jo@acme.c",
    "jo@acme.internal",
    "jo@acme.example",
    // Test users: only an ending of .test is reserved, not a test.com domain.
    "steve.test1@test.com",
    "steve.test2@example.com",
    "josé@acme.com",
    " jo@acme.com ",
    `${"a".repeat(65)}@acme.com`,
  ])("passes %s", (email) => {
    expect(emailOk(email)).toBe(true);
  });

  it.each([
    ["blank", ""],
    ["spaces only", "   "],
    ["no @", "jo.acme.com"],
    ["two @", "jo@@acme.com"],
    ["nothing before the @", "@acme.com"],
    ["a space", "jo lane@acme.com"],
    ["a comma", "jo,lane@acme.com"],
    ["a name with the address", "Jo Lane <jo@acme.com>"],
    ["a dotless domain", "jo@acme"],
    ["localhost", "jo@localhost"],
    ["a trailing dot", "jo@acme.com."],
    ["a leading dot", ".jo@acme.com"],
    ["a dot before the @", "jo.@acme.com"],
    ["two dots before the @", "jo..lane@acme.com"],
    ["two dots in the domain", "jo@acme..com"],
    ["a hyphen after the @", "jo@-acme.com"],
    ["a hyphen before a dot", "jo@acme-.com"],
    ["an all-number ending", "jo@acme.123"],
    ["a .local ending", "jo@acme.local"],
    ["a .test ending", "jo@acme.test"],
    ["a .invalid ending", "jo@acme.invalid"],
    ["a bracketed IP", "jo@[1.2.3.4]"],
    ["over 254 in all", `${"a".repeat(250)}@acme.com`],
  ])("refuses %s", (_, email) => {
    expect(emailOk(email)).toBe(false);
  });
});
