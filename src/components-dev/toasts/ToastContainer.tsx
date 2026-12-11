// Hooks
import { useAppSelector } from "../../hooks";

// Utils
import { TOAST_PLACE, visibleToasts } from "./utils";

// Interfaces
import type { ToastContainerProps } from "../../components/toasts/interfaces";

// Components
import ToastCard from "./components/ToastCard";

/** Dev mode's toasts: top right under the title bar on a desktop, bottom centre on a phone, three at most. */
const ToastContainer = ({ toasts, removeToast }: ToastContainerProps) => {
  const phone = !useAppSelector((s) => s.app.isDesktop);
  return (
    <section
      aria-label="Notifications"
      className={phone ? TOAST_PLACE.phone : TOAST_PLACE.desktop}
    >
      {visibleToasts(toasts).map((t) => (
        <ToastCard
          key={t.id}
          toast={t}
          phone={phone}
          onClose={() => removeToast(t.id)}
        />
      ))}
    </section>
  );
};

export default ToastContainer;
