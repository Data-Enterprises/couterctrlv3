/** A Transactions filter chip, on or off. */
export const txChipClass = (on: boolean) =>
  `text-[11px] font-semibold px-2 py-0.5 rounded-full border ${on ? "bg-brand_navy text-custom-white border-brand_navy" : "bg-custom-white text-content border-line_field"}`;

/** The list's columns: flag, trans ID, when, lane, cashier, type, qty, amount. */
export const TX_COLS = "140px 80px 120px 110px minmax(0,1fr) 90px 48px 84px";
