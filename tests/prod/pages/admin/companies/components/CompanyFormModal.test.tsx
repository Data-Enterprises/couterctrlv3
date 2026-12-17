import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import CompanyFormModal from "@/pages/admin/prod/companies/components/CompanyFormModal";
import type { CompanyRecord } from "@/pages/admin/prod/companies/interfaces";

afterEach(cleanup);

const nameOnly = { id: 9, name: "Corner Market", address: null, city: null, state: null,
  zip: null, phone: null, contact_email: null, parent_company_id: null } as unknown as CompanyRecord;

const open = (initial: CompanyRecord | null) =>
  render(<CompanyFormModal initial={initial} existingNames={[]} companies={[]} onSave={vi.fn()} onClose={vi.fn()} />);

describe("CompanyFormModal", () => {
  it("marks only Name as required on a new company", () => {
    open(null);
    expect(screen.getByText("Name - Required")).toBeTruthy();
    expect(screen.getByText("Zip")).toBeTruthy();
    expect(screen.getByText("Contact Email")).toBeTruthy();
  });

  it("creates with only a name", () => {
    open(null);
    const create = screen.getByRole("button", { name: "Create company" }) as HTMLButtonElement;
    expect(create.disabled).toBe(true);
    fireEvent.change(screen.getByTestId("input-name---required"), { target: { value: "Corner Market" } });
    expect(create.disabled).toBe(false);
  });

  it("marks Name, Zip and Contact Email as required when editing", () => {
    open(nameOnly);
    expect(screen.getByText("Name - Required")).toBeTruthy();
    expect(screen.getByText("Zip - Required")).toBeTruthy();
    expect(screen.getByText("Contact Email - Required")).toBeTruthy();
  });

  it("saves an edit once the zip and a full email are in", () => {
    open(nameOnly);
    const save = screen.getByRole("button", { name: "Save changes" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    fireEvent.change(screen.getByTestId("input-zip---required"), { target: { value: "38801" } });
    fireEvent.change(screen.getByTestId("input-contact-email---required"), { target: { value: "owner" } });
    expect(save.disabled).toBe(true);
    fireEvent.change(screen.getByTestId("input-contact-email---required"), { target: { value: "owner@example.com" } });
    expect(save.disabled).toBe(false);
  });
});
