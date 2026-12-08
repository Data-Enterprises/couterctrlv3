/**
 * Every screen with a "?", by the name its help is filed under.
 *
 * The help itself is data in `components-dev/help` — `content` for desktop,
 * `phone` for the screens that have a phone version. `HELP_CONTENT` is a
 * `Record` over this list, so a name added here without desktop help is a
 * compile error, and `HelpPage` makes a "?" for a name that isn't here one
 * too.
 *
 * These were once file names in an S3 bucket, which is why they are
 * kebab-case.
 */
export const HELP_PAGES = [
  "admin",
  "cashiers",
  "categories",
  "coupon-sales",
  "coupons",
  "data-export",
  "forecasting",
  "help-desk",
  "item-actions",
  "item-lookup",
  "loss-prevention",
  "markdowns",
  "orders",
  "price-opt-sub-dept",
  "price-opt-vendor",
  "receivers",
  "sales",
  "sales-investigate",
  "sales-tracker",
  "store-groups",
  "sub-dept-margins",
  "upc-list",
  "user-management",
  "vendors",
] as const;

export type HelpPage = (typeof HELP_PAGES)[number];

/**
 * Screens with help in the dev library only, because prod has no such page yet. Promoting
 * the library takes their help to prod; move the name up to `HELP_PAGES` then.
 */
export const DEV_HELP_PAGES = ["item-comps"] as const;

export type DevHelpPage = HelpPage | (typeof DEV_HELP_PAGES)[number];
