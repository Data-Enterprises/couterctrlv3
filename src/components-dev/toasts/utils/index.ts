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

/** Where the toasts sit: top right on a desktop, bottom centre over a phone's tab bar. */
export const TOAST_PLACE = {
  desktop:
    "pointer-events-none fixed right-6 top-[120px] z-[6000] flex w-96 flex-col gap-2",
  phone:
    "pointer-events-none fixed inset-x-2.5 bottom-[68px] z-[6000] mx-auto flex max-w-96 flex-col gap-2",
};

/** Each type's word, on the pill and read out on a phone. */
export const TOAST_LABEL: Record<ToastType, string> = {
  success: "Success",
  warning: "Warning",
  error: "Error",
  info: "Info",
};

/** The desktop pill, a severity pair for each type. */
export const TOAST_PILL: Record<ToastType, string> = {
  success: "bg-severity_healthy_bg text-severity_healthy_text",
  warning: "bg-severity_watch_bg text-severity_watch_text",
  error: "bg-severity_critical_bg text-severity_critical_text",
  info: "bg-fill_muted text-content",
};

/** The phone's tile and the bar along the bottom. */
export const TOAST_FILL: Record<ToastType, string> = {
  success: "bg-signal_good",
  warning: "bg-signal_warn",
  error: "bg-signal_bad",
  info: "bg-brand_navy",
};

/** The phone tile's icon. */
export const TOAST_ICON: Record<
  ToastType,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  success: CheckCircleIcon,
  warning: ExclamationTriangleIcon,
  error: ExclamationCircleIcon,
  info: InformationCircleIcon,
};
