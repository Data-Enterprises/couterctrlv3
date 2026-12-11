// Utils
import { TOAST_FILL, TOAST_ICON } from "../utils";

// Interfaces
import type { ToastType } from "../../../components/toasts/types";

interface ToastMarkProps {
  type: ToastType;
}

/** What starts a toast: a solid tile in the type's colour, with its icon. */
const ToastMark = ({ type }: ToastMarkProps) => {
  const Icon = TOAST_ICON[type];
  return (
    <span
      className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] ${TOAST_FILL[type]}`}
    >
      <Icon
        aria-hidden="true"
        className="h-[18px] w-[18px] text-custom-white"
      />
    </span>
  );
};

export default ToastMark;
