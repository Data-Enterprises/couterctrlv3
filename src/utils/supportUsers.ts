/**
 * Internal support accounts that see every company and store.
 *
 * These are DCR's own staff rather than an operator's users, so the
 * assignment-based scoping that applies to everyone else would be actively
 * unhelpful: they are called about stores they will never be assigned to.
 *
 * Deliberately **not** the same thing as a programmer. Support sees all the
 * data; only level 9 can create, rename or delete a company, because that
 * changes the tenancy itself rather than what someone is looking at.
 *
 * Anyone on DCR's email domain counts, so a new hire needs no deploy. The
 * backend's own support check must match, or it refuses what this shows.
 */
const SUPPORT_DOMAIN = "@dcrpos.com";

/** Case- and whitespace-insensitive: these arrive from a login form, and
 *  "JDilleha@dcrpos.com " is the same person. */
export const isSupportUser = (email: string): boolean =>
  email.trim().toLowerCase().endsWith(SUPPORT_DOMAIN);
