/** What a price type means here. `other` (cost, discontinued, none given) is neither a deal nor the regular price. */
export type PriceKind = "regular" | "deal" | "other";

const KINDS: Record<string, PriceKind> = {
  reg: "regular",
  regular: "regular",
  sale: "deal",
  tpr: "deal",
  stor: "deal",
  "managers special": "deal",
  "sale override": "deal",
};

export const priceKind = (type: string): PriceKind =>
  KINDS[type.trim().toLowerCase()] ?? "other";

/** A price type as shown: `REG` and `Regular` are one thing, as are `SALE` and `Sale`. */
export const priceLabel = (type: string) => {
  const t = type.trim();
  const low = t.toLowerCase();
  return low === "reg" || low === "regular"
    ? "Regular"
    : low === "sale"
      ? "Sale"
      : t || "No type";
};
