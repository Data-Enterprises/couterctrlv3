import { describe, expect, it } from "vitest";
import {
  buildTiles,
  canAdd,
  matchTile,
  mineTitle,
  onOffLabel,
  searchTiles,
  storeLabel,
  topicLabel,
  viaLabel,
  whereLabel,
} from "@/pages/notifications/dev/utils";

// Interfaces
import type {
  NotificationTopic,
  Subscription,
  TopicGroup,
} from "@/interfaces/notifications";

const topic = (over: Partial<NotificationTopic>): NotificationTopic => ({
  id: 1,
  message_type: "missing_sales",
  audience: "developer",
  scope: "store",
  description: null,
  topic_groups: [],
  ...over,
});

const group = (over: Partial<TopicGroup>): TopicGroup => ({
  id: 10,
  name: "Missing data",
  audience: "developer",
  description: null,
  topics: ["missing_sales"],
  subscription_count: 0,
  ...over,
});

const sub = (over: Partial<Subscription>): Subscription => ({
  id: 1,
  storeid: 27,
  store_number: "27",
  store_name: "IGA Glasgow",
  topic_id: null,
  message_type: null,
  topic_group_id: null,
  topic_group_name: null,
  all_topics: false,
  audience: "developer",
  user_id: 11,
  username: "jlane",
  first_name: "Jo",
  last_name: "Lane",
  email: "jlane@example.com",
  active: true,
  created_at: "2026-11-20T10:00:00",
  ...over,
});

const topics = [
  topic({ id: 1, message_type: "missing_sales", audience: "developer", topic_groups: ["Missing data"] }),
  topic({ id: 2, message_type: "missing_sales", audience: "customer" }),
  topic({ id: 3, message_type: "missing_sales_company", audience: "developer", scope: "company" }),
  topic({ id: 4, message_type: "datawarehouse-failure", audience: "developer", scope: "none", topic_groups: ["Data warehouse"] }),
];
const groups = [
  group({ id: 10, name: "Missing data", topics: ["missing_sales"] }),
  group({ id: 11, name: "Data warehouse", topics: ["datawarehouse-failure"] }),
  group({ id: 12, name: "Mixed", topics: ["missing_sales", "missing_sales_company"] }),
];

describe("labels", () => {
  it("says a message type as words", () => {
    expect(topicLabel("missing_sales_company")).toBe("Missing sales company");
    expect(topicLabel("datawarehouse-task-failure")).toBe("Datawarehouse task failure");
  });

  it("puts the store number in front only of a name without one", () => {
    expect(storeLabel({ storeid: 1, store_number: "27", store_name: "IGA Glasgow" })).toBe("27 - IGA Glasgow");
    expect(storeLabel({ storeid: 1, store_number: "27", store_name: "027 - IGA" })).toBe("027 - IGA");
    expect(storeLabel({ storeid: null, store_number: null, store_name: null })).toBe("Every store");
  });

  it("calls a store-less row on a company report Every company", () => {
    expect(whereLabel(sub({ storeid: null }), "company")).toBe("Every company");
    expect(whereLabel(sub({ storeid: null }), "store")).toBe("Every store");
  });
});

describe("buildTiles", () => {
  const subs = [
    sub({ id: 1, topic_id: 1 }),
    sub({ id: 2, topic_id: 2, audience: "customer" }),
    sub({ id: 3, topic_group_id: 10 }),
    sub({ id: 4, topic_group_id: 10, active: false }),
    sub({ id: 5, all_topics: true, storeid: null }),
  ];

  it("puts each audience's topics in its own block, by name", () => {
    const dev = buildTiles("developer", topics, groups, subs, 11);
    const cust = buildTiles("customer", topics, groups, subs, 11);
    expect(dev.topics.map((t) => t.title)).toEqual([
      "Datawarehouse failure",
      "Missing sales",
      "Missing sales company",
    ]);
    expect(cust.topics.map((t) => t.key)).toEqual(["topic-2"]);
    expect(cust.groups).toEqual([]);
  });

  it("puts each subscription on the one tile it names", () => {
    const dev = buildTiles("developer", topics, groups, subs, 11);
    const cust = buildTiles("customer", topics, groups, subs, 11);
    expect(dev.topics.find((t) => t.id === 1)?.rows.map((r) => r.id)).toEqual([1]);
    expect(cust.topics[0].rows.map((r) => r.id)).toEqual([2]);
    expect(dev.groups.map((t) => t.key)).toEqual(["all", "group-10", "group-11", "group-12"]);
    expect(dev.groups[0].rows.map((r) => r.id)).toEqual([5]);
    expect(dev.groups[1].rows.map((r) => r.id)).toEqual([3, 4]);
  });

  it("counts who else gets a topic through its groups and All topics, on only", () => {
    const dev = buildTiles("developer", topics, groups, subs, 11);
    expect(dev.topics.find((t) => t.id === 1)?.via).toEqual([
      { name: "Missing data", count: 1 },
      { name: "All topics", count: 1 },
    ]);
    // A customer topic is in no group here and All topics is developer only.
    expect(buildTiles("customer", topics, groups, subs, 11).topics[0].via).toEqual([]);
  });

  it("marks where the signed-in user gets a tile, from their own rows that are on", () => {
    const rows = [
      sub({ id: 1, topic_id: 1 }),
      sub({ id: 2, topic_id: 1, storeid: null }),
      sub({ id: 3, topic_id: 1, storeid: 30, store_name: "Other", active: false }),
      sub({ id: 4, topic_id: 1, user_id: 99 }),
    ];
    const tile = buildTiles("developer", topics, groups, rows, 11).topics.find((t) => t.id === 1)!;
    expect(tile.mine).toEqual(["27 - IGA Glasgow", "Every store"]);
    expect(mineTitle(tile.mine)).toBe("You get this for 27 - IGA Glasgow | Every store");
    expect(buildTiles("developer", topics, groups, rows, 99).topics.find((t) => t.id === 1)?.mine).toEqual([
      "27 - IGA Glasgow",
    ]);
  });

  it("gives a group the scope of its topics, naming any that aren't per store", () => {
    const dev = buildTiles("developer", topics, groups, subs, 11);
    const byKey = (k: string) => dev.groups.find((t) => t.key === k)!;
    expect(byKey("group-10").scope).toBe("store");
    expect(byKey("group-11").scope).toBe("none");
    expect(byKey("group-12").scope).toBe("store");
    expect(byKey("group-12").storeless).toEqual(["Missing sales company"]);
  });
});

describe("the search", () => {
  const tile = buildTiles("developer", topics, groups, [
    sub({ id: 1, topic_id: 1 }),
    sub({ id: 2, topic_id: 1, first_name: "Ann", last_name: "Owner", username: "aowner", email: "ann@x.com" }),
  ], 11).topics.find((t) => t.id === 1)!;

  it("keeps a whole tile whose own words match, message type included", () => {
    expect(matchTile(tile, "missing_sales")?.rows).toHaveLength(2);
    expect(matchTile(tile, "Missing data")?.rows).toHaveLength(2);
  });

  it("keeps only the matching subscribers otherwise, and drops a tile with none", () => {
    expect(matchTile(tile, "ann")?.rows.map((r) => r.id)).toEqual([2]);
    expect(matchTile(tile, "glasgow")?.rows).toHaveLength(2);
    expect(matchTile(tile, "nobody")).toBeNull();
  });

  it("filters a whole block", () => {
    const block = buildTiles("developer", topics, groups, [], 11);
    expect(searchTiles(block, "warehouse").topics.map((t) => t.id)).toEqual([4]);
    expect(searchTiles(block, "warehouse").groups.map((t) => t.key)).toEqual(["group-11"]);
  });
});

describe("tile wording", () => {
  it("counts on and off", () => {
    expect(onOffLabel([])).toBeNull();
    expect(onOffLabel([sub({}), sub({ id: 2 })])).toBe("2 on");
    expect(onOffLabel([sub({}), sub({ id: 2, active: false })])).toBe("1 on | 1 off");
  });

  it("names the groups more people get it through", () => {
    expect(viaLabel([])).toBeNull();
    expect(viaLabel([{ name: "Missing data", count: 2 }, { name: "All topics", count: 1 }])).toBe(
      "+3 via Missing data | All topics",
    );
  });

});

describe("canAdd", () => {
  const cust = buildTiles("customer", [...topics, topic({ id: 5, message_type: "missing_sales_company", audience: "customer", scope: "company" })], groups, [], 11);

  it("lets a developer add to any tile", () => {
    expect(cust.topics.every((t) => canAdd(t, true))).toBe(true);
  });

  it("lets anyone else add only to a customer tile that's per store", () => {
    expect(cust.topics.map((t) => canAdd(t, false))).toEqual([true, false]);
  });
});
