// Interfaces
import type { FinancialsResponse } from "../../../../../../api/financials";
import type { DayDot } from "../../../../../../interfaces";
import type { LedgerRowData } from "../../../interfaces";
import type { EvohPick } from "../../evoh/interfaces";
import type { PopupTab } from "../../interfaces";

/** Every list the window can save. `evoh-` is a slide of the EVOH grid. */
export type ExportDataset =
  | "days"
  | "exceptions"
  | "itemssold"
  | "subdept"
  | "subdeptdays"
  | "deptgrid"
  | "items"
  | "stores"
  | "hours"
  | "hoursdays"
  | "top200"
  | "topshare"
  | `evoh-${EvohPick}`
  | "evoh-shown"
  | "financials"
  | "vs-subdept"
  | "vs-hours"
  | "vs-top200";

export type ItemSev = "critical" | "watch" | "healthy";
export type CustomSource = "subdept" | "hourly";

/** One ready-made dataset. */
export interface SalesPreset {
  id: ExportDataset;
  label: string;
  description: string;
  note?: string;
  /** Its name in a file's name and in messages, where its group isn't there to
   *  say which tab it is. Left out when the label already does. */
  file?: string;
}

/** A tab's lists. `tab` is null for the groups no tab opens on. */
export interface ExportTabGroup {
  title: string;
  tab: PopupTab | null;
  presets: SalesPreset[];
}

/** One list, read and ready to save. */
export interface ExportFile {
  what: string;
  dates: string;
  csv: string;
}

/** What the lists with their own choices are set to. */
export interface ExportPicks {
  /** Items sold's own dates. */
  itemsDates: string[];
  /** The grades picked for the open sub dept's items. */
  itemSevs: Set<ItemSev>;
  financials: {
    from: string;
    to: string;
    read: () => Promise<FinancialsResponse | null>;
  };
}

export interface MetricDef {
  key: string;
  label: string;
}

/** What the store popup hands its export. */
export interface SalesExportProps {
  onClose: () => void;
  storeName: string;
  days: DayDot[];
  /** The store this popup is about, and the week it is showing. */
  storeId: number;
  /** The location within `storeId`: Items Sold reads that location's items
   *  a day at a time. */
  storeNumber: string;
  startDate: string;
  endDate: string;
  /** The group the ledger searched, when it searched one. Lets Financials
   *  offer the whole chain rather than just the store being looked at. */
  group?: { id: number; name: string } | null;
  /** Every store the ledger returned, for Compare's list and so Financials can
   *  be narrowed to some of them. */
  stores?: LedgerRowData[];
}
