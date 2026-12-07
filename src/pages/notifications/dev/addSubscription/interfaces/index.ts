/** The Add form as it is filled in. */
export interface SubscriptionDraft {
  userId: number | null;
  /** A storeid, "every" for every store (storeid null), or null before one is picked. */
  store: number | "every" | null;
}

/** One choice in a pick list. */
export interface PickItem {
  id: number;
  label: string;
  sublabel?: string;
}
