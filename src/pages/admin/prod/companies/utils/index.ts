// Interfaces
import type { Company } from "../../../../../interfaces";
import type { CompanyRecord } from "../interfaces";

export const blankCompany: Company = {
  id: 0,
  address: "",
  city: "",
  contact_email: "",
  name: "",
  phone: "",
  state: "",
  zip: 0,
};

/** Creating a company needs only its name; the other fields can stay blank. */
export const canSave = (c: Company) => c.name.trim() !== "";

/** Enough of an email address for the backend's check: something@something.something. */
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** Saving an edit also needs a zip and an email: update_company requires both. */
export const canEdit = (c: Company) =>
  canSave(c) && c.zip > 0 && isEmail(c.contact_email);

/** The edit form's starting values: a field the company never had is an empty box, not null. */
export const editFormOf = (r: CompanyRecord): Company => ({
  id: r.id,
  name: r.name ?? "",
  address: r.address ?? "",
  city: r.city ?? "",
  state: r.state ?? "",
  zip: r.zip ?? 0,
  phone: r.phone ?? "",
  contact_email: r.contact_email ?? "",
});

/** The Companies table's columns: name, city, state, phone, email, actions. */
export const COMPANY_GRID = "grid-cols-[22%_18%_10%_16%_24%_10%]";

export const companyCols = [
  "Name",
  "City",
  "State",
  "Phone",
  "Contact Email",
  "",
];

export const membersOf = (
  companies: CompanyRecord[],
  id: number | undefined,
) =>
  id === undefined ? [] : companies.filter((c) => c.parent_company_id === id);

export const parentChoices = (
  companies: CompanyRecord[],
  editingId: number | undefined,
) =>
  companies
    .filter((c) => !c.parent_company_id && c.id !== editingId)
    .map((c) => ({ label: c.name, value: String(c.id) }))
    .sort((a, b) => a.label.localeCompare(b.label));
