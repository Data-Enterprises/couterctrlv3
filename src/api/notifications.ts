// API
import axios from "axios";

// Interfaces
import type { CreateSubscriptionRequest } from "../interfaces/notifications";

/**
 * The /notifications endpoints: who the email service mails, per store, topic
 * and audience. The guardrails are the server's (goliath
 * routers/notifications.py): below the developer level a caller manages only
 * single-store customer rows for their own stores.
 */

const headers = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + token,
});

/** Every subscription the caller may see. */
export const getSubscriptions = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "notifications/subscriptions",
  });

/** Adds one, or turns an existing identical one back on. */
export const createSubscription = (
  url: string,
  token: string,
  body: CreateSubscriptionRequest,
) =>
  axios({
    method: "POST",
    headers: headers(token),
    url: url + "notifications/subscriptions",
    data: body,
  });

export const setSubscriptionActive = (
  url: string,
  token: string,
  id: number,
  active: boolean,
) =>
  axios({
    method: "PUT",
    headers: headers(token),
    url: url + "notifications/subscriptions",
    data: { id, active },
  });

export const deleteSubscription = (url: string, token: string, id: number) =>
  axios({
    method: "DELETE",
    headers: headers(token),
    url: url + "notifications/subscriptions",
    params: { id },
  });

/** Every topic, with its scope and the names of the groups it is in. */
export const getTopics = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "notifications/topics",
  });

/** Every topic group, with its topics' message types. */
export const getTopicGroups = (url: string, token: string) =>
  axios({
    method: "GET",
    headers: headers(token),
    url: url + "notifications/topic_groups",
  });
