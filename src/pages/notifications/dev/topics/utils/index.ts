// Utils
import { AUDIENCE_LABEL } from "../../utils";

// Interfaces
import type { Audience } from "../../../../../interfaces/notifications";
import type { AudienceTiles } from "../../interfaces";

/** Each block's heading strip, tinted like its audience tag. */
export const BLOCK_HEAD: Record<Audience, string> = {
  customer: "bg-fill_soft",
  developer: "bg-brand_navy/[0.06]",
};

/** A block's count line: its topics and the subscriptions on its tiles. */
export const blockSummary = (block: AudienceTiles) => {
  const topics = block.topics.length;
  const subs = [...block.topics, ...block.groups].reduce((n, t) => n + t.rows.length, 0);
  return `${topics} topic${topics === 1 ? "" : "s"} | ${subs} subscription${subs === 1 ? "" : "s"}`;
};

/** What a block says when it has no tiles to show. */
export const emptyBlock = (audience: Audience, searching: boolean) =>
  searching
    ? `No ${AUDIENCE_LABEL[audience].toLowerCase()} topics match.`
    : `No ${AUDIENCE_LABEL[audience].toLowerCase()} topics yet.`;
