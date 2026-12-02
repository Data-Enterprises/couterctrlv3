// Utils
import { aroundText } from "./events";
import { itemsText } from "./board";

// Interfaces
import type { Around, LpEvent } from "../interfaces";

/** Every receipt export's columns. */
export const RECEIPT_HEAD = ["Date", "Time", "Lane", "Cashier", "Receipt", "Items", "Item codes", "Around it", "Amount"];

/** Receipts as CSV rows, in time order. */
export const receiptCsvRows = (events: LpEvent[], around: Map<string, Around>): (string | number)[][] =>
  events.map((e) => [
    e.day,
    e.clock,
    e.lane,
    e.cashierName,
    e.saleNo,
    itemsText(e) === `${e.items.length} items` ? e.items.map((i) => i.label).join("; ") : itemsText(e),
    e.items.map((i) => i.code).filter(Boolean).join("; "),
    aroundText(around.get(e.saleId))?.t ?? "",
    Number(e.amount.toFixed(2)),
  ]);

/** The line every export closes on: what the data can and cannot say. */
export const DISCLAIMER = "These are patterns in the register data to look into. They show what, where and when, never why or who is responsible.";
