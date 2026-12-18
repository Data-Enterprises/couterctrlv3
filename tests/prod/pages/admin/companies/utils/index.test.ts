import { describe, expect, it } from "vitest";
import {
  blankCompany,
  canEdit,
  canSave,
  editFormOf,
  membersOf,
  parentChoices,
} from "@/pages/admin/prod/companies/utils";
import type { CompanyRecord } from "@/pages/admin/prod/companies/interfaces";

const co = (id: number, name: string, parent: number | null = null) =>
  ({ id, name, parent_company_id: parent }) as CompanyRecord;

// As RDS holds them: four companies under Houchens, the rest alone.
const ALL = [
  co(1, "Houchens"),
  co(3, "Bruces Foodland"),
  co(4, "Food Giant", 1),
  co(5, "DCR"),
  co(6, "Sonic", 1),
];

describe("parentChoices", () => {
  it("offers only companies that stand alone", () => {
    expect(parentChoices(ALL, undefined).map((o) => o.label)).toEqual([
      "Bruces Foodland",
      "DCR",
      "Houchens",
    ]);
  });

  it("never offers a company as its own parent", () => {
    expect(parentChoices(ALL, 3).map((o) => o.value)).not.toContain("3");
  });
});

describe("membersOf", () => {
  it("names the companies under a family head", () => {
    expect(membersOf(ALL, 1).map((c) => c.name)).toEqual(["Food Giant", "Sonic"]);
  });

  it("is empty for a company nobody belongs under, or a new one", () => {
    expect(membersOf(ALL, 3)).toEqual([]);
    expect(membersOf(ALL, undefined)).toEqual([]);
  });
});
describe("the new company form", () => {
  it("saves with only a name", () => {
    expect(canSave({ ...blankCompany, name: "Corner Market" })).toBe(true);
  });

  it("won't save without a name, or with only spaces", () => {
    expect(canSave(blankCompany)).toBe(false);
    expect(canSave({ ...blankCompany, name: "   " })).toBe(false);
  });
});

describe("the edit company form", () => {
  // A company created with only its name comes back with its other fields null.
  const nameOnly = { id: 9, name: "Corner Market", address: null, city: null, state: null,
    zip: null, phone: null, contact_email: null } as unknown as CompanyRecord;
  const filled = { ...blankCompany, id: 9, name: "Corner Market", zip: 38801, contact_email: "owner@example.com" };

  it("opens a company's missing fields as empty boxes", () => {
    expect(editFormOf(nameOnly)).toEqual({ ...blankCompany, id: 9, name: "Corner Market" });
  });

  it("saves with a name, a zip and an email, as update_company requires", () => {
    expect(canEdit(filled)).toBe(true);
  });

  it("won't save a name-only company", () => {
    expect(canEdit(editFormOf(nameOnly))).toBe(false);
  });

  it("won't save without a usable zip", () => {
    expect(canEdit({ ...filled, zip: 0 })).toBe(false);
    expect(canEdit({ ...filled, zip: Number("abc") })).toBe(false);
  });

  it("won't save an email the backend would refuse", () => {
    expect(canEdit({ ...filled, contact_email: "" })).toBe(false);
    expect(canEdit({ ...filled, contact_email: "owner" })).toBe(false);
    expect(canEdit({ ...filled, contact_email: "owner@example" })).toBe(false);
  });

  it("won't save without a name", () => {
    expect(canEdit({ ...filled, name: "  " })).toBe(false);
  });
});
