// Hooks
import { useEffect, useRef, useState } from "react";

// Interfaces
import type {
  ToastProps,
  ToastOptions,
  ToastProviderProps,
} from "./interfaces";
import type { ToastType } from "./types";

// Components
import ToastContext from "./ToastContext";
import ToastContainer from "./ToastContainer";

/** Keeps the toasts on screen and hands them to the container that draws them. */
export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  autoClose,
  duration,
  container: Container = ToastContainer,
  selfTimed = false,
}) => {
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const toastsRef = useRef<ToastProps[]>(toasts);
  toastsRef.current = toasts;

  // A self-timed container closes its own toasts. Those still up when it goes
  // get the usual time, or nothing would ever close them.
  const wasSelfTimed = useRef<boolean>(selfTimed);
  useEffect(() => {
    if (wasSelfTimed.current && !selfTimed) {
      for (const t of toastsRef.current)
        setTimeout(() => removeToast(t.id), duration || 5000);
    }
    wasSelfTimed.current = selfTimed;
  }, [selfTimed]);

  const addToast = (
    type: ToastType,
    message: string,
    options?: ToastOptions,
  ) => {
    const id = Math.random().toString(36).substr(2, 9);
    if (autoClose) {
      options = { ...options, autoClose: autoClose, duration: duration };
    }

    setToasts((prev) => {
      const existing = prev.filter(
        (t) => t.message === message && t.type === type,
      );

      if (existing.length === 0) {
        return [...prev, { id, type, message, options }];
      } else {
        return prev;
      }
    });

    if (selfTimed) return;
    if (autoClose) {
      setTimeout(() => removeToast(id), duration || 5000);
    }
    if (options?.autoClose) {
      setTimeout(() => removeToast(id), options.duration || 5000);
    }
  };

  const removeToast = (id: string) => {
    if (selfTimed) {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
      return;
    }
    const div = document.querySelector(`[query-id="${id}"]`);
    if (div) {
      div.classList.remove("animate-slidein");
      div.classList.add("animate-slideout");
    }
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 1000);
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      <Container toasts={toasts} removeToast={removeToast} />
      {children}
    </ToastContext.Provider>
  );
};
