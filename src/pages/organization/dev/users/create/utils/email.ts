/**
 * The server's email rules (goliath's EmailStr, which runs email-validator), so a bad
 * address is caught in the field instead of refused when the user is saved.
 */

/** What the field says beside Email when the address breaks a rule. */
export const NOT_VALID_EMAIL = "- Not a valid email";

/** Characters allowed before the @: letters, digits, these symbols, and accented letters. */
const LOCAL_CHARS = "A-Za-z0-9_!#$%&'*+\\-/=?^`{|}~\\u0080-\\uFFFF";

/** Dot-separated runs of allowed characters: no space, comma or <, and no dot at either end or two in a row. */
const LOCAL_RE = new RegExp(`^[${LOCAL_CHARS}]+(?:\\.[${LOCAL_CHARS}]+)*$`);

/** One part of the domain: letters and digits, with hyphens only inside. */
const LABEL_RE = /^[A-Za-z0-9\u0080-\uFFFF](?:[A-Za-z0-9\u0080-\uFFFF-]*[A-Za-z0-9\u0080-\uFFFF])?$/;

/** The domain's last part ends in a letter, as every real ending does (so not `.123`). */
const ENDING_RE = /[A-Za-z\u0080-\uFFFF]$/;

/** Reserved endings that can never get mail. */
const RESERVED_ENDINGS = ["arpa", "invalid", "local", "localhost", "onion", "test"];

/** The server's length limits: the whole address, the domain, one domain part. It sets none before the @. */
const MAX = { email: 254, domain: 253, label: 63 };

/** True when the address, trimmed, passes every rule the server checks. */
export const emailOk = (raw: string): boolean => {
  const email = raw.trim();
  if (email.length === 0 || email.length > MAX.email) return false;

  const parts = email.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;

  if (!LOCAL_RE.test(local)) return false;

  const labels = domain.split(".");
  if (labels.length < 2 || domain.length > MAX.domain) return false;
  if (!labels.every((l) => l.length <= MAX.label && LABEL_RE.test(l))) return false;

  const ending = labels[labels.length - 1].toLowerCase();
  return ENDING_RE.test(ending) && !RESERVED_ENDINGS.includes(ending);
};
