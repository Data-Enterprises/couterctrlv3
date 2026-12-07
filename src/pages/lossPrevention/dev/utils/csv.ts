/** A file name part with only letters, digits and dashes. */
export const fileSafe = (s: string): string => s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The line every export that names people closes on: what the data can and cannot say. */
export const DISCLAIMER = "These are patterns in the register data to look into. They show what, where and when, never why or who is responsible.";
