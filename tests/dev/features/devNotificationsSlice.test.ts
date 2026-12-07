import { describe, expect, it } from "vitest";
import { setupStore } from "@/store";
import { resetAppSlice } from "@/features/appSlice";
import {
  dropSubscription,
  openSubscribers,
  selectTile,
  setLoadError,
  setSubscribers,
  setSubscriptionActive,
  setSubscriptions,
  setTab,
  setTopicGroups,
  setTopics,
} from "@/features/dev/devNotificationsSlice";

// Interfaces
import type { Subscription } from "@/interfaces/notifications";

const sub = (over: Partial<Subscription> = {}): Subscription => ({
  id: 1,
  storeid: 27,
  store_number: "027",
  store_name: "IGA Glasgow",
  topic_id: 2,
  message_type: "missing_sales",
  topic_group_id: null,
  topic_group_name: null,
  all_topics: false,
  audience: "customer",
  user_id: 11,
  username: "jlane",
  first_name: "J",
  last_name: "Lane",
  email: "jlane@example.com",
  active: true,
  created_at: "2026-11-20T10:00:00",
  ...over,
});

const notifications = (store: ReturnType<typeof setupStore>) =>
  store.getState().dev.notifications;

describe("devNotificationsSlice", () => {
  it("starts with nothing read", () => {
    const s = notifications(setupStore());
    expect(s.subscriptions).toBeNull();
    expect(s.topics).toBeNull();
    expect(s.topicGroups).toBeNull();
    expect(s.subscribers).toBeNull();
    expect(s.loadError).toBeNull();
    expect(s.tab).toBe("topics");
    expect(s.selectedKey).toBeNull();
  });

  it("opens a tile's subscribers on the Subscribers tab", () => {
    const store = setupStore();
    store.dispatch(openSubscribers("topic-2"));
    expect(notifications(store).tab).toBe("subscribers");
    expect(notifications(store).selectedKey).toBe("topic-2");
    store.dispatch(setTab("topics"));
    store.dispatch(selectTile("group-10"));
    expect(notifications(store).tab).toBe("topics");
    expect(notifications(store).selectedKey).toBe("group-10");
  });

  it("keeps a read error until a new load clears it", () => {
    const store = setupStore();
    store.dispatch(setLoadError("Topics: Not Found"));
    store.dispatch(setSubscriptions([sub()]));
    expect(notifications(store).loadError).toBe("Topics: Not Found");
    store.dispatch(setLoadError(null));
    expect(notifications(store).loadError).toBeNull();
  });

  it("turns one row on or off and drops one, leaving the rest", () => {
    const store = setupStore();
    store.dispatch(setSubscriptions([sub({ id: 1 }), sub({ id: 2 })]));
    store.dispatch(setSubscriptionActive({ id: 2, active: false }));
    expect(notifications(store).subscriptions?.map((s) => s.active)).toEqual([true, false]);
    store.dispatch(dropSubscription(1));
    expect(notifications(store).subscriptions?.map((s) => s.id)).toEqual([2]);
  });

  it("is emptied on sign-out", () => {
    const store = setupStore();
    const pristine = notifications(store);
    store.dispatch(setSubscriptions([sub()]));
    store.dispatch(setTopics([]));
    store.dispatch(setTopicGroups([]));
    store.dispatch(setSubscribers([]));
    store.dispatch(setLoadError("Subscriptions: refused"));
    store.dispatch(openSubscribers("topic-2"));
    store.dispatch(resetAppSlice());
    expect(notifications(store)).toEqual(pristine);
  });
});
