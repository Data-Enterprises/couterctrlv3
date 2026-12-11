// Utils
import { TOAST_FILL, TOAST_ICON, TOAST_LABEL, TOAST_PILL } from "../utils";

// Interfaces
import type { ToastType } from "../../../components/toasts/types";

interface ToastMarkProps {
  type: ToastType;
  phone: boolean;
}

/** What starts a toast: the type's pill on a desktop, a solid icon tile on a phone. */
const ToastMark = ({ type, phone }: ToastMarkProps) => {
  const Icon = TOAST_ICON[type];
  return phone ? (
    <span
      className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg ${TOAST_FILL[type]}`}
    >
      <Icon
        aria-hidden="true"
        className="h-[18px] w-[18px] text-custom-white"
      />
      <span className="sr-only">{TOAST_LABEL[type]}: </span>
    </span>
  ) : (
    <span
      className={`inline-flex min-w-16 shrink-0 justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${TOAST_PILL[type]}`}
    >
      {TOAST_LABEL[type]}
    </span>
  );
};

export default ToastMark;
