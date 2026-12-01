// Interfaces
import type { TxFlag } from "../../interfaces";

/** One exception transaction in the list: who, where and when, its type and total, and its flag. */
export interface TxRow {
  saleId: string;
  /** The sale number a person reads. */
  number: string;
  saleDate: string;
  when: string;
  laneKey: string;
  lane: string;
  cashierKey: string;
  cashier: string;
  type: string;
  total: number;
  flag: TxFlag | null;
}
