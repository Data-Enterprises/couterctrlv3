/**
 * The store the open one is being measured against.
 *
 * Page state rather than a tab's own, because it is the same question on
 * every tab: pick 018 in Stores and Sub Depts and Hourly are both comparing
 * against 018 until it changes. A counterpart held per tab would let two tabs
 * disagree about who "they" are, which is the kind of thing nobody notices
 * until the numbers do not add up.
 *
 * Null is the resting state and is NOT an error: a tab with no counterpart is
 * the single-store view it has always been. Only a group search can set one,
 * so a single-store entry behaves exactly as it does today.
 */
export interface Counterpart {
  storeid: number;
  /** Co-located stores share a storeid, so the number is part of the identity. */
  storeNumber: string;
  storeName: string;
}
