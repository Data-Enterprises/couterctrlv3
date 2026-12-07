// Hooks
import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../../hooks";
import { useDevApi } from "../../../../hooks/useDevApi";
import { useToast } from "../../../../components/toasts/hooks/useToast";

// Redux
import {
  dropSubscription,
  setLoadError,
  setSubscribers,
  setSubscriptionActive,
  setSubscriptions,
  setTopicGroups,
  setTopics,
} from "../../../../features/dev/devNotificationsSlice";

// API
import {
  deleteSubscription,
  getSubscriptions,
  getTopicGroups,
  getTopics,
  setSubscriptionActive as putSubscriptionActive,
} from "../../../../api/notifications";
import { getAllUsers } from "../../../../api/user";

// Utils
import { reasonOf } from "../../../../utils/serverError";
import { NO_TILES, buildTiles, isDeveloper, searchTiles } from "../utils";

// Interfaces
import type { User } from "../../../../interfaces";
import type {
  NotificationsEnvelope,
  Subscription,
  SubscriptionsResp,
  TopicGroupsResp,
  TopicsResp,
} from "../../../../interfaces/notifications";
import type { TileBlocks } from "../interfaces";

/**
 * Everything the Notifications page reads: its slice, who is signed in, their
 * stores, and the dev API it calls (Coming Soon pages only call dev).
 */
export const useNotificationsCtx = () => {
  const dispatch = useAppDispatch();
  const { url, token } = useDevApi();
  const { userid, userLevel, assignedStores } = useAppSelector((s) => s.user);
  const { allAvailableStores } = useAppSelector((s) => s.stores);
  const notifications = useAppSelector((s) => s.dev.notifications);

  return {
    dispatch,
    url,
    token,
    userid,
    /** At the server's developer level: manages any row, and sees the developer block. */
    developer: isDeveloper(userLevel),
    assignedStores,
    allAvailableStores,
    ...notifications,
  };
};

/**
 * The page's four reads, each landing in the slice. The tiles need the first
 * three, so one of those failing is drawn in their place; the users are only
 * for Add, so a failure there is a toast.
 */
export const useNotificationLoaders = () => {
  const ctx = useNotificationsCtx();
  const toast = useToast();
  const failed = (what: string) => (reason: string) =>
    ctx.dispatch(setLoadError(`${what}: ${reason}`));

  const loadSubscriptions = () =>
    getSubscriptions(ctx.url, ctx.token)
      .then((resp) => {
        const j: SubscriptionsResp = resp.data;
        if (j.error !== 0) failed("Subscriptions")(j.msg || "refused");
        else ctx.dispatch(setSubscriptions(j.subscriptions ?? []));
      })
      .catch((err) => failed("Subscriptions")(reasonOf(err)));

  const loadTopics = () =>
    getTopics(ctx.url, ctx.token)
      .then((resp) => {
        const j: TopicsResp = resp.data;
        if (j.error !== 0) failed("Topics")(j.msg || "refused");
        else ctx.dispatch(setTopics(j.topics ?? []));
      })
      .catch((err) => failed("Topics")(reasonOf(err)));

  const loadTopicGroups = () =>
    getTopicGroups(ctx.url, ctx.token)
      .then((resp) => {
        const j: TopicGroupsResp = resp.data;
        if (j.error !== 0) failed("Topic groups")(j.msg || "refused");
        else ctx.dispatch(setTopicGroups(j.topic_groups ?? []));
      })
      .catch((err) => failed("Topic groups")(reasonOf(err)));

  const loadSubscribers = () =>
    getAllUsers(ctx.url, ctx.token)
      .then((resp) => {
        const j: NotificationsEnvelope & { users?: User[] } = resp.data;
        if (j.error !== 0) toast.error(j.msg || "The users could not be read.");
        else ctx.dispatch(setSubscribers(j.users ?? []));
      })
      .catch((err) => toast.error(`Users: ${reasonOf(err)}`));

  return { loadSubscriptions, loadTopics, loadTopicGroups, loadSubscribers };
};

/**
 * Reads everything the page draws, each time it opens. What an earlier visit
 * read stays on screen until the new answers land.
 */
export const useNotificationsData = () => {
  const ctx = useNotificationsCtx();
  const load = useNotificationLoaders();

  useEffect(() => {
    ctx.dispatch(setLoadError(null));
    load.loadSubscriptions();
    load.loadTopics();
    load.loadTopicGroups();
    load.loadSubscribers();
  }, [ctx.url, ctx.token]);
};

/**
 * Every write answers the same envelope. Resolves to the answer when it went
 * through, or null after saying why it didn't: a refusal's own `msg`, or the
 * HTTP failure.
 */
export const useNotificationWrite = () => {
  const toast = useToast();
  return <T extends NotificationsEnvelope>(
    call: Promise<{ data: T }>,
    fail: string,
  ): Promise<T | null> =>
    call
      .then((resp) => {
        if (resp.data.error === 0) return resp.data;
        toast.error(resp.data.msg || fail);
        return null;
      })
      .catch((err) => {
        toast.error(`${fail}: ${reasonOf(err)}`);
        return null;
      });
};

/**
 * Both blocks' tiles, as the search leaves them. Below the developer level the
 * developer block has none: those rows are the developer level's to manage.
 */
export const useTiles = (search: string): TileBlocks => {
  const { topics, topicGroups, subscriptions, userid, developer } = useNotificationsCtx();
  return useMemo(() => {
    const t = topics ?? [];
    const g = topicGroups ?? [];
    const s = subscriptions ?? [];
    return {
      customer: searchTiles(buildTiles("customer", t, g, s, userid), search),
      developer: developer
        ? searchTiles(buildTiles("developer", t, g, s, userid), search)
        : NO_TILES,
    };
  }, [topics, topicGroups, subscriptions, userid, developer, search]);
};

/**
 * Turning a row on or off, and removing it. `busyId` is the row with a write
 * in flight, so its controls can't fire twice.
 */
export const useSubscriptionWrites = () => {
  const ctx = useNotificationsCtx();
  const write = useNotificationWrite();
  const toast = useToast();
  const [busyId, setBusyId] = useState<number | null>(null);

  const toggle = (row: Subscription) => {
    const active = !row.active;
    setBusyId(row.id);
    return write(
      putSubscriptionActive(ctx.url, ctx.token, row.id, active),
      active ? "Could not turn it on" : "Could not turn it off",
    )
      .then((ok) => {
        if (ok) ctx.dispatch(setSubscriptionActive({ id: row.id, active }));
      })
      .finally(() => setBusyId(null));
  };

  const remove = (row: Subscription) => {
    setBusyId(row.id);
    return write(
      deleteSubscription(ctx.url, ctx.token, row.id),
      "Could not remove the subscription",
    )
      .then((ok) => {
        if (!ok) return;
        ctx.dispatch(dropSubscription(row.id));
        toast.success("Subscription removed");
      })
      .finally(() => setBusyId(null));
  };

  return { busyId, toggle, remove };
};
