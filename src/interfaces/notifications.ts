/**
 * The /notifications endpoints' shapes (goliath models/notifications.py).
 *
 * A topic is one version of one message type the email service sends; a topic
 * group is a named set of topics of one audience. A subscription names exactly
 * one topic, one group, or all_topics (the developer version of every type),
 * for one store or, with `storeid` null, every store.
 */

/** Which version of an email: developer (technical internals) or customer. */
export type Audience = "developer" | "customer";

/**
 * What a topic's alerts name, and so what a subscription to it can be for:
 * `store` (one store or every store), `company` (one report per parent company,
 * which only an every-store row gets) or `none` (only every-store rows match).
 */
export type TopicScope = "store" | "company" | "none";

export interface NotificationTopic {
  id: number;
  message_type: string;
  audience: Audience;
  scope: TopicScope;
  description: string | null;
  /** The names of the groups it is in. */
  topic_groups: string[];
}

export interface TopicGroup {
  id: number;
  name: string;
  /** Fixed once the group exists; every topic in it has this audience. */
  audience: Audience;
  description: string | null;
  /** Its topics' message types, in name order. */
  topics: string[];
  /** Subscriptions to it, on or off. */
  subscription_count: number;
}

/** One `email_subscriptions` row, with the names it points at. */
export interface Subscription {
  id: number;
  /** Null is every store. */
  storeid: number | null;
  store_number: string | null;
  store_name: string | null;
  topic_id: number | null;
  message_type: string | null;
  topic_group_id: number | null;
  topic_group_name: string | null;
  all_topics: boolean;
  /** From its topic or group; all_topics is developer. */
  audience: Audience;
  user_id: number;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  active: boolean;
  created_at: string;
}

/** Exactly one of topic_id, topic_group_id and all_topics. */
export interface CreateSubscriptionRequest {
  user_id: number;
  storeid: number | null;
  topic_id: number | null;
  topic_group_id: number | null;
  all_topics: boolean;
}

/**
 * Every answer's envelope. A refused write is `error: 1` with the reason in
 * `msg`, on HTTP 200 until the API's status codes go live.
 */
export interface NotificationsEnvelope {
  error: number;
  success: boolean;
  msg?: string;
}

export interface SubscriptionsResp extends NotificationsEnvelope {
  record_count?: number;
  subscriptions?: Subscription[];
}

export interface TopicsResp extends NotificationsEnvelope {
  record_count?: number;
  topics?: NotificationTopic[];
}

export interface TopicGroupsResp extends NotificationsEnvelope {
  record_count?: number;
  topic_groups?: TopicGroup[];
}

/** The Notifications page's tabs: the topic tiles, and one topic's subscribers. */
export type NotificationsTab = "topics" | "subscribers";

/** A create's answer. "Subscription already exists" in `msg` means it turned an
 *  existing row back on rather than adding one. */
export interface CreatedResp extends NotificationsEnvelope {
  id?: number;
}
