// Interfaces
import type { DayDot } from "../../../../../../interfaces";
import type { RecapItem } from "../../summary/interfaces/index";

export type ExportDataset =
  | "subdept"
  | "deptgrid"
  | "hourly"
  | "summary"
  | "items"
  | "dailyrecap"
  | "financials";

export type ItemSev = "critical" | "watch" | "healthy";
export type CustomSource = "subdept" | "hourly";

/** One ready-made dataset. */
export interface SalesPreset {
  id: ExportDataset;
  label: string;
  description: string;
  note?: string;
}

export interface MetricDef {
  key: string;
  label: string;
}

/** One day for the export: its items, and whether they could be read. */
export interface WeekDayItems {
  date: string;
  items: RecapItem[];
  failed?: true;
}

/** What the store popup hands its export. */
export interface SalesExportProps {
  onClose: () => void;
  storeName: string;
  dateLabel: string;
  days: DayDot[];
  /** The store this popup is about, and the week it is showing. The Financials
   *  option is the only one that fetches, so it is the only one that needs
   *  them. */
  storeId: number;
  /** The location within `storeId`: Items Sold reads that location's items
   *  a day at a time. */
  storeNumber: string;
  startDate: string;
  endDate: string;
  /** The group the ledger searched, when it searched one. Lets Financials
   *  offer the whole chain rather than just the store being looked at. */
  group?: { id: number; name: string } | null;
  /** Every store the ledger returned, so Financials can be narrowed to some
   *  of them. */
  stores?: { storeid: number; store_number: string; store_name: string }[];
}
