// Hooks
import { useRef, useState } from "react";

// Utils
import {
  TOAST_FILL,
  TOAST_HOLD_MS,
  TOAST_LABEL,
  TOAST_TINT,
  TOAST_TITLE,
  toastMs,
} from "../utils";

// Interfaces
import type { ToastProps } from "../../../components/toasts/interfaces";

// Components
import { XMarkIcon } from "@heroicons/react/16/solid";
import ToastMark from "./ToastMark";

interface ToastCardProps {
  toast: ToastProps;
  phone: boolean;
  onClose: () => void;
}

/**
 * One toast. The bar along its bottom is its timer: when the bar runs out it
 * closes. The mouse over it, a finger held on it or focus on its X pauses both.
 * A click anywhere closes it, unless it ends a long press or selects its text.
 */
const ToastCard = ({ toast, phone, onClose }: ToastCardProps) => {
  const [hovered, setHovered] = useState<boolean>(false);
  const [held, setHeld] = useState<boolean>(false);
  const [focused, setFocused] = useState<boolean>(false);
  const downAt = useRef<number>(0);
  const longPress = useRef<boolean>(false);

  const { type, message } = toast;
  const paused = hovered || held || focused;

  const release = () => {
    longPress.current = Date.now() - downAt.current >= TOAST_HOLD_MS;
    setHeld(false);
  };
  const click = () => {
    const wasLong = longPress.current;
    longPress.current = false;
    if (wasLong || window.getSelection()?.toString()) return;
    onClose();
  };

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      data-testid="toast"
      className={`pointer-events-auto relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-xl border-[2px] shadow-toast motion-reduce:animate-none bg-custom-white ${TOAST_TINT[type]} ${phone ? "animate-toast-up py-2 pl-2.5 pr-1" : "animate-toast-in py-2.5 pl-2.5 pr-2"}`}
      onClick={click}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={(e) => {
        downAt.current = Date.now();
        if (e.pointerType !== "mouse") setHeld(true);
      }}
      onPointerUp={release}
      onPointerCancel={() => setHeld(false)}
    >
      <ToastMark type={type} />
      <div className="flex min-w-0 flex-1 flex-col leading-snug">
        <strong className={`text-[13.5px] font-bold ${TOAST_TITLE[type]}`}>
          {TOAST_LABEL[type]}
        </strong>
        <p
          data-testid="toast-message"
          className="break-words text-[14.5px] font-semibold text-content"
        >
          {message}
        </p>
      </div>
      <button
        type="button"
        aria-label="Close"
        className={`flex shrink-0 items-center justify-center rounded-md text-brand_navy hover:bg-brand_navy/10 ${phone ? "h-11 w-11" : "h-6 w-6"}`}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
      <div
        data-testid="toast-bar"
        className={`absolute inset-x-0 bottom-0 h-[3px] origin-left animate-toast-bar ${TOAST_FILL[type]}`}
        style={{
          animationDuration: `${toastMs(type, message)}ms`,
          animationPlayState: paused ? "paused" : "running",
        }}
        onAnimationEnd={onClose}
      />
    </div>
  );
};

export default ToastCard;
