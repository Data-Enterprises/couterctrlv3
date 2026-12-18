/**
 * The Notifications page's state, mounted at `state.dev.notifications` and read
 * only by `pages/notifications/dev`. Coming Soon: dev only, with no prod twin.
 */

// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type { User } from "../../interfaces";
import type {
  NotificationsTab,
  NotificationTopic,
  Subscription,
  TopicGroup,
} from "../../interfaces/notifications";

interface DevNotificationsState {
  /** Null until the first read lands. */
  subscriptions: Subscription[] | null;
  topics: NotificationTopic[] | null;
  topicGroups: TopicGroup[] | null;
  /** Who can be subscribed: GET /users/, everyone the caller can reach. */
  subscribers: User[] | null;
  /** Why a read the tiles are built from failed, drawn in their place. */
  loadError: string | null;
  tab: NotificationsTab;
  /** The tile open on the Subscribers tab, by its key. */
  selectedKey: string | null;
}

export const initialState: DevNotificationsState = {
  subscriptions: null,
  topics: null,
  topicGroups: null,
  subscribers: null,
  loadError: null,
  tab: "topics",
  selectedKey: null,
};

const devNotificationsSlice = createSlice({
  name: "devNotifications",
  initialState,
  reducers: {
    setSubscriptions: (state, action: PayloadAction<Subscription[]>) => {
      state.subscriptions = action.payload;
    },
    setTopics: (state, action: PayloadAction<NotificationTopic[]>) => {
      state.topics = action.payload;
    },
    setTopicGroups: (state, action: PayloadAction<TopicGroup[]>) => {
      state.topicGroups = action.payload;
    },
    setSubscribers: (state, action: PayloadAction<User[]>) => {
      state.subscribers = action.payload;
    },
    /** Cleared as a load starts; the first read to fail sets it. */
    setLoadError: (state, action: PayloadAction<string | null>) => {
      state.loadError = action.payload;
    },
    /** Turned on or off on the server; mirrored here without a re-read. */
    setSubscriptionActive: (
      state,
      action: PayloadAction<{ id: number; active: boolean }>,
    ) => {
      const row = state.subscriptions?.find((s) => s.id === action.payload.id);
      if (row) row.active = action.payload.active;
    },
    dropSubscription: (state, action: PayloadAction<number>) => {
      if (state.subscriptions)
        state.subscriptions = state.subscriptions.filter(
          (s) => s.id !== action.payload,
        );
    },
    setTab: (state, action: PayloadAction<NotificationsTab>) => {
      state.tab = action.payload;
    },
    selectTile: (state, action: PayloadAction<string>) => {
      state.selectedKey = action.payload;
    },
    /** A tile's Subscribers: that tile, on the Subscribers tab. */
    openSubscribers: (state, action: PayloadAction<string>) => {
      state.selectedKey = action.payload;
      state.tab = "subscribers";
    },
  },
});

export const {
  setSubscriptions,
  setTopics,
  setTopicGroups,
  setSubscribers,
  setLoadError,
  setSubscriptionActive,
  dropSubscription,
  setTab,
  selectTile,
  openSubscribers,
} = devNotificationsSlice.actions;

export default devNotificationsSlice.reducer;
