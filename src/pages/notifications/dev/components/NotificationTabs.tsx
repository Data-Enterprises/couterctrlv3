// Hooks
import { useNotificationsCtx } from "../hooks";

// Redux
import { setTab } from "../../../../features/dev/devNotificationsSlice";

// Utils
import { NOTIFICATION_TABS } from "../utils";

/** The tab strip under the page's header: Topics and Subscribers. */
const NotificationTabs = () => {
  const ctx = useNotificationsCtx();
  return (
    <div role="tablist" className="flex border-b border-line_hair flex-shrink-0">
      {NOTIFICATION_TABS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={ctx.tab === id}
          onClick={() => ctx.dispatch(setTab(id))}
          className={`text-[12px] font-semibold py-2.5 px-4 whitespace-nowrap border-b-2 transition-colors ${
            ctx.tab === id
              ? "border-brand_navy text-brand_navy"
              : "border-transparent text-content"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default NotificationTabs;
