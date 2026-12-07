import { beforeEach, describe, expect, it, vi } from "vitest";

const axiosMock = vi.fn(async (_req?: unknown) => ({ data: {} as Record<string, unknown> }));
vi.mock("axios", () => ({ default: (req: unknown) => axiosMock(req) }));

import {
  createSubscription,
  deleteSubscription,
  getSubscriptions,
  getTopicGroups,
  getTopics,
  setSubscriptionActive,
} from "./notifications";

type Req = {
  url: string;
  method: string;
  data?: unknown;
  params?: unknown;
  headers: Record<string, string>;
};
const last = () => axiosMock.mock.calls.at(-1)![0] as Req;
const URL = "https://api.test/";

beforeEach(() => axiosMock.mockClear());

/** The routes in goliath routers/notifications.py, method and path. */
describe("the /notifications calls", () => {
  it("send the bearer token", async () => {
    await getSubscriptions(URL, "tok");
    expect(last().headers.Authorization).toBe("Bearer tok");
  });

  it("read subscriptions, topics and topic groups", async () => {
    await getSubscriptions(URL, "t");
    expect(last()).toMatchObject({ method: "GET", url: `${URL}notifications/subscriptions` });
    await getTopics(URL, "t");
    expect(last()).toMatchObject({ method: "GET", url: `${URL}notifications/topics` });
    await getTopicGroups(URL, "t");
    expect(last()).toMatchObject({ method: "GET", url: `${URL}notifications/topic_groups` });
  });

  it("add a subscription with its body as sent", async () => {
    const body = { user_id: 11, storeid: 27, topic_id: 2, topic_group_id: null, all_topics: false };
    await createSubscription(URL, "t", body);
    expect(last()).toMatchObject({ method: "POST", url: `${URL}notifications/subscriptions`, data: body });
  });

  it("turn one on or off by id", async () => {
    await setSubscriptionActive(URL, "t", 5, false);
    expect(last()).toMatchObject({ method: "PUT", data: { id: 5, active: false } });
  });

  it("remove one with its id as a query parameter", async () => {
    await deleteSubscription(URL, "t", 5);
    expect(last()).toMatchObject({
      method: "DELETE",
      url: `${URL}notifications/subscriptions`,
      params: { id: 5 },
    });
  });
});
