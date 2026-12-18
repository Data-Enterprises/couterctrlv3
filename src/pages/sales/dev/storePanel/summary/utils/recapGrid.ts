/**
 * The class strings Summary's cards share: cards on brand_paper rather than
 * raw white, on the panel's own white.
 */

// Utils
import { DAY_CARD } from "../../utils";

/** The ground the day's cards sit on: the panel's own white, so the cards'
 *  shadows are what lift them. */
export const TRAY = "bg-custom-white";

/** A stat card's box (Money, Baskets, Exceptions), shared with its skeleton
 *  so the figures land without the card moving. */
export const statCard = (short: boolean) =>
  `${DAY_CARD} h-full min-w-0 flex flex-col px-[18px] ${short ? "pt-2.5 pb-2" : "pt-3.5 pb-3"}`;
