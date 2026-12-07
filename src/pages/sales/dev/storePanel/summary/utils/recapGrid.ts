/**
 * The class strings Summary's cards share: cards on brand_paper rather than
 * raw white, on the panel's own white.
 */

/** A card in Summary: a border and the theme's navy card shadow, so the four
 *  sit up off the panel's white (Steve asked for more lift than boards 15
 *  and 16's flat cards). */
export const DAY_CARD =
  "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";

/** The ground the day's cards sit on: the panel's own white, so the cards'
 *  shadows are what lift them. */
export const TRAY = "bg-custom-white";

/** A stat card's box (Money, Baskets, Exceptions), shared with its skeleton
 *  so the figures land without the card moving. */
export const statCard = (short: boolean) =>
  `${DAY_CARD} h-full min-w-0 flex flex-col px-[18px] ${short ? "pt-2.5 pb-2" : "pt-3.5 pb-3"}`;
