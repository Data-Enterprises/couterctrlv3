// Hooks
import { useState } from "react";
import { useNotificationsCtx, useNotificationsData, useTiles } from "./hooks";

// Utils
import { bodyMessage, stillReading } from "./utils";

// Components
import TextFilter from "../../../components-dev/filters/TextFilter";
import ComingSoonHelp from "../../../components-dev/ComingSoonHelp";
import NotificationTabs from "./components/NotificationTabs";
import TopicsSkeleton from "./components/TopicsSkeleton";
import SubscribersSkeleton from "./components/SubscribersSkeleton";
import TopicsTab from "./topics/TopicsTab";
import SubscribersTab from "./subscribers/SubscribersTab";

/**
 * Notifications: who the email service mails. Topics lays every topic and
 * topic group out as tiles, customer emails and developer emails in separate
 * blocks; Subscribers lists one topic's subscribers at a time. Below the
 * developer level the server shows and takes only customer rows for the
 * caller's own stores, so the developer block is left out.
 */
const Notifications = () => {
  const ctx = useNotificationsCtx();
  useNotificationsData();
  const [search, setSearch] = useState("");
  const tiles = useTiles(search);
  const message = bodyMessage(ctx.loadError);
  const reading = stillReading(ctx.subscriptions, ctx.topics, ctx.topicGroups);
  const searching = search.trim() !== "";

  return (
    <div className="h-[calc(100vh-3rem)] overflow-hidden p-4 flex">
      <div className="cc-panel shadow-lg flex-1 min-w-0">
        <div className="bg-brand_navy px-4 py-2 flex-shrink-0 flex items-center gap-3">
          <span className="cc-navy-title text-[13px] flex-shrink-0">
            Notifications
          </span>
          <TextFilter
            value={search}
            onChange={setSearch}
            placeholder="Search topic, person or store…"
            className="max-w-[320px] ml-auto"
          />
          <ComingSoonHelp />
        </div>
        <NotificationTabs />

        {message ? (
          <div className="px-4 py-10 text-center text-[12px] text-content/95">
            {message}
          </div>
        ) : reading ? (
          ctx.tab === "subscribers" ? <SubscribersSkeleton /> : <TopicsSkeleton />
        ) : ctx.tab === "subscribers" ? (
          <SubscribersTab tiles={tiles} searching={searching} />
        ) : (
          <TopicsTab tiles={tiles} searching={searching} />
        )}
      </div>
    </div>
  );
};

export default Notifications;
