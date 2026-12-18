// Interfaces
import type { ComponentType, SVGProps } from "react";
import type { ToastProps } from "../../../components/toasts/interfaces";
import type { ToastType } from "../../../components/toasts/types";

// Components
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from "@heroicons/react/20/solid";

/** How long each type stays up before its bar runs out. */
export const TOAST_BASE_MS: Record<ToastType, number> = {
  success: 4000,
  info: 4000,
  warning: 8000,
  error: 8000,
};

/** Characters a toast reads in its base time; each one past it adds 50ms. */
export const TOAST_READ_CHARS = 60;

/** No toast stays longer than this, however long its message. */
export const TOAST_MAX_MS = 15000;

/** How many show at once. The rest wait their turn. */
export const TOAST_LIMIT = 3;

/** A press held this long pauses the toast, so letting go doesn't close it. */
export const TOAST_HOLD_MS = 500;

/** How long a toast stays up: longer for a long message, never past 15 seconds. */
export const toastMs = (type: ToastType, message: string): number =>
  Math.min(
    TOAST_MAX_MS,
    TOAST_BASE_MS[type] + 50 * Math.max(0, message.length - TOAST_READ_CHARS),
  );

/** The toasts on screen, in the order they came: errors first in line, then the rest, three at most. */
export const visibleToasts = (toasts: ToastProps[]): ToastProps[] => {
  const errors = toasts.filter((t) => t.type === "error").slice(0, TOAST_LIMIT);
  const rest = toasts
    .filter((t) => t.type !== "error")
    .slice(0, TOAST_LIMIT - errors.length);
  const shown = new Set([...errors, ...rest].map((t) => t.id));
  return toasts.filter((t) => shown.has(t.id));
};

/** Where the toasts sit: top right just under the title bar on a desktop, bottom centre over a phone's tab bar. */
export const TOAST_PLACE = {
  desktop:
    "pointer-events-none fixed right-3 top-[60px] z-[6000] flex w-96 flex-col gap-2",
  phone:
    "pointer-events-none fixed inset-x-2.5 bottom-[68px] z-[6000] mx-auto flex max-w-96 flex-col gap-2",
};

/** Each type's word, the toast's title. */
export const TOAST_LABEL: Record<ToastType, string> = {
  success: "Success",
  warning: "Warning",
  error: "Error",
  info: "Info",
};

/** The card's outline, in the type's colour, around the white card. */
export const TOAST_TINT: Record<ToastType, string> = {
  success: "border-signal_good/60",
  warning: "border-signal_warn/80",
  error: "border-signal_bad/60",
  info: "border-brand_navy/40",
};

// THE FALLBACK FOR EXPERIMENTAL STYLING, IN CASE THE MAIN ONE FAILS
// export const TOAST_TINT: Record<ToastType, string> = {
//   success: "bg-severity_healthy_bg border-signal_good/60",
//   warning: "bg-severity_watch_bg border-signal_warn/80",
//   error: "bg-severity_critical_bg border-signal_bad/60",
//   info: "bg-fill_muted border-brand_navy/40",
// };

/** The title's colour, the dark of the card's pale fill. */
export const TOAST_TITLE: Record<ToastType, string> = {
  success: "text-severity_healthy_text",
  warning: "text-severity_watch_text",
  error: "text-severity_critical_text",
  info: "text-brand_navy",
};

/** The solid tile and the bar along the bottom. */
export const TOAST_FILL: Record<ToastType, string> = {
  success: "bg-signal_good",
  warning: "bg-signal_warn",
  error: "bg-signal_bad",
  info: "bg-brand_navy",
};

/** The tile's icon. */
export const TOAST_ICON: Record<
  ToastType,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  success: CheckCircleIcon,
  warning: ExclamationTriangleIcon,
  error: ExclamationCircleIcon,
  info: InformationCircleIcon,
};
