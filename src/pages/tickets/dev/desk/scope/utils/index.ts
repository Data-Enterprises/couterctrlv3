// Interfaces
import type { TicketStore, TicketStoreOption } from "../../../../../../api/tickets";
import type { StoreCompanyGroup } from "../../../interfaces";
import type { ScopeCompany } from "../interfaces";

/** How much a scope covers: "2 companies | 4 stores", or Not about a store. */
export const scopeCount = (companies: number, stores: number): string =>
  stores === 0
    ? "Not about a store"
    : `${companies} ${companies === 1 ? "company" : "companies"} | ${stores} ${stores === 1 ? "store" : "stores"}`;

/** A ticket's stores under their companies, companies by name, No company last. */
export const scopeByCompany = (stores: TicketStore[]): ScopeCompany[] => {
  const by = new Map<string, TicketStore[]>();
  stores.forEach((s) => {
    const name = s.company_name?.trim() || "";
    by.set(name, [...(by.get(name) ?? []), s]);
  });
  return [...by.entries()]
    .sort((a, b) => Number(!a[0]) - Number(!b[0]) || a[0].localeCompare(b[0]))
    .map(([name, list]) => ({ name: name || "No company", stores: list }));
};

/** What saving a draft would add and take away. */
export const scopeChange = (before: number[], after: number[]) => ({
  adding: after.filter((id) => !before.includes(id)),
  removing: before.filter((id) => !after.includes(id)),
});

/** The same stores, in any order. */
export const sameStores = (a: number[], b: number[]): boolean =>
  a.length === b.length && a.every((id) => b.includes(id));

/** The editor's companies for a search: a company's name matching shows all its stores, else only the stores that match. */
export const editorGroups = (
  groups: StoreCompanyGroup[],
  query: string,
  matches: (o: TicketStoreOption, q: string) => boolean,
): StoreCompanyGroup[] => {
  const q = query.trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((g) =>
      (g.company_name || "No company").toLowerCase().includes(q)
        ? g
        : { ...g, stores: g.stores.filter((o) => matches(o, q)) },
    )
    .filter((g) => g.stores.length > 0);
};
