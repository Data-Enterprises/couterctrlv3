import { beforeEach, describe, expect, it, vi } from "vitest";

const axiosMock = vi.fn(async (_req?: unknown) => ({ data: { error: 0 } }));
vi.mock("axios", () => ({ default: (req: unknown) => axiosMock(req) }));

import { createCompany, updateCompany } from "./company";

type Req = { url: string; data: Record<string, unknown> };
const lastRequest = () => axiosMock.mock.calls.at(-1)![0] as Req;
const blank = { id: 0, name: "", address: "", city: "", state: "", zip: 0, phone: "", contact_email: "" };

describe("createCompany", () => {
  beforeEach(() => axiosMock.mockClear());

  it("sends blank text fields as empty strings, and a blank zip and email as null", async () => {
    await createCompany("https://api/", "t", { ...blank, name: "Corner Market" }, null);
    expect(lastRequest().data).toEqual({
      company_name: "Corner Market",
      address: "",
      city: "",
      state: "",
      zip: null,
      phone: "",
      contact_email: null,
      parent_company_id: null,
    });
  });

  it("sends a filled-in form as typed", async () => {
    await createCompany("https://api/", "t", {
      ...blank, name: "Corner Market", address: "1 Main St", city: "Tupelo", state: "MS",
      zip: 38801, phone: "555-0100", contact_email: "owner@example.com",
    });
    expect(lastRequest().data).toMatchObject({ zip: 38801, contact_email: "owner@example.com", city: "Tupelo" });
  });

  it("update sends the same blanks: empty strings, and null for zip and email", async () => {
    await updateCompany("https://api/", "t", { ...blank, id: 9, name: "Corner Market" });
    expect(lastRequest().url).toBe("https://api/company/update_company");
    expect(lastRequest().data).toEqual({
      company_id: 9,
      company_name: "Corner Market",
      address: "",
      city: "",
      state: "",
      zip: null,
      phone: "",
      contact_email: null,
    });
  });

  it("treats an email the record never had (null) as blank, as prod's edit form can send", async () => {
    const record = { ...blank, id: 9, name: "Corner Market", zip: 38801, contact_email: null } as unknown as Parameters<typeof updateCompany>[2];
    await updateCompany("https://api/", "t", record);
    expect(lastRequest().data).toMatchObject({ zip: 38801, contact_email: null });
  });
});
