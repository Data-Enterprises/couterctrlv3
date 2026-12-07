import { describe, expect, it } from "vitest";
import {
  canSubmit,
  developersOnly,
  draftSummary,
  fitDraft,
  storeItems,
  storeNote,
  subscriberItems,
  toRequest,
} from "@/pages/notifications/dev/addSubscription/utils";

// Interfaces
import type { Store, User } from "@/interfaces";
import type { Tile } from "@/pages/notifications/dev/interfaces";

const tile = (over: Partial<Tile>): Tile => ({
  key: "topic-2",
  kind: "topic",
  id: 2,
  audience: "customer",
  title: "Missing sales",
  description: null,
  scope: "store",
  related: [],
  storeless: [],
  via: [],
  rows: [],
  mine: [],
  words: "",
  ...over,
});

const person = (over: Partial<User>): User => ({
  id: 11,
  username: "jlane",
  user_level: 7,
  last_visit: null,
  join_date: null,
  first_name: "Jo",
  last_name: "Lane",
  email: "jlane@example.com",
  companies: [],
  company: 1,
  active: 1,
  template: null,
  security: null,
  role: null,
  password_change_needed: 0,
  logged_in: null,
  ...over,
});

const store = (storeid: number, store_number: string): Store => ({
  storeid,
  store_number,
  store_name: `Store ${store_number}`,
  company: 1,
  company_name: "Acme",
});

describe("who can be subscribed", () => {
  const users = [
    person({ id: 1, first_name: "Zed", user_level: 9 }),
    person({ id: 2, first_name: "Ann", user_level: 7 }),
    person({ id: 3, first_name: "Off", active: 0 }),
    person({ id: 4, first_name: "NoMail", email: " " }),
  ];

  it("leaves out anyone inactive or without an email, and sorts by name", () => {
    expect(subscriberItems(users, tile({})).map((p) => p.id)).toEqual([2, 1]);
  });

  it("offers a developer email only to the developer level", () => {
    expect(subscriberItems(users, tile({ audience: "developer" })).map((p) => p.id)).toEqual([1]);
  });

  it("offers a system topic only to the developer level, but a company report's customer version to anyone", () => {
    expect(developersOnly(tile({ scope: "none" }))).toBe(true);
    expect(developersOnly(tile({ scope: "company" }))).toBe(false);
    // A group gets no company exception: that's for one topic.
    expect(developersOnly(tile({ kind: "group", scope: "company" }))).toBe(true);
  });
});

describe("the draft", () => {
  it("needs a store for a per-store tile, and Every store only with full access", () => {
    expect(canSubmit({ userId: null, store: 27 }, tile({}), true)).toBe(false);
    expect(canSubmit({ userId: 11, store: null }, tile({}), true)).toBe(false);
    expect(canSubmit({ userId: 11, store: 27 }, tile({}), false)).toBe(true);
    expect(canSubmit({ userId: 11, store: "every" }, tile({}), false)).toBe(false);
    expect(canSubmit({ userId: 11, store: "every" }, tile({}), true)).toBe(true);
  });

  it("needs no store for a tile sent only on an every-store row", () => {
    expect(canSubmit({ userId: 11, store: null }, tile({ scope: "company" }), false)).toBe(true);
  });

  it("drops Every store when the subscriber can't have it", () => {
    expect(fitDraft({ userId: 2, store: "every" }, false)).toEqual({ userId: 2, store: null });
    expect(fitDraft({ userId: 2, store: "every" }, true)).toEqual({ userId: 2, store: "every" });
  });

  it("names the tile's target and the store in the request", () => {
    expect(toRequest({ userId: 11, store: 27 }, tile({}))).toEqual({
      user_id: 11,
      storeid: 27,
      topic_id: 2,
      topic_group_id: null,
      all_topics: false,
    });
    expect(toRequest({ userId: 11, store: "every" }, tile({ kind: "group", id: 10 }))).toEqual({
      user_id: 11,
      storeid: null,
      topic_id: null,
      topic_group_id: 10,
      all_topics: false,
    });
    expect(toRequest({ userId: 11, store: 27 }, tile({ kind: "all", id: null, audience: "developer" }))).toEqual({
      user_id: 11,
      storeid: 27,
      topic_id: null,
      topic_group_id: null,
      all_topics: true,
    });
    expect(toRequest({ userId: 11, store: null }, tile({ scope: "company" }))?.storeid).toBeNull();
    expect(toRequest({ userId: 11, store: null }, tile({}))).toBeNull();
  });

  it("says it in one sentence", () => {
    const who = { id: 11, label: "Jo Lane" };
    expect(draftSummary({ userId: 11, store: 27 }, tile({}), who, { id: 27, label: "27 - IGA" })).toBe(
      "Jo Lane gets the customer version of Missing sales for 27 - IGA.",
    );
    expect(draftSummary({ userId: 11, store: null }, tile({ scope: "company" }), who, undefined)).toBe(
      "Jo Lane gets the customer version of Missing sales for every company.",
    );
    expect(
      draftSummary({ userId: 11, store: "every" }, tile({ kind: "all", audience: "developer" }), who, undefined),
    ).toBe("Jo Lane gets the developer version of every topic for every store.");
  });

  it("warns that a one-store group row misses its topics that aren't per store", () => {
    const mixed = tile({ kind: "group", title: "Mixed", storeless: ["Missing sales company"] });
    expect(storeNote({ userId: 11, store: 27 }, mixed)).toMatch(/Missing sales company in Mixed isn't about one store/);
    expect(storeNote({ userId: 11, store: "every" }, mixed)).toBeNull();
  });
});

describe("storeItems", () => {
  const assigned = [store(2, "2")];
  const all = [store(10, "10"), store(2, "2"), store(10, "10")];

  it("gives a developer every store once, by number", () => {
    expect(storeItems(true, assigned, all).map((s) => s.id)).toEqual([2, 10]);
  });

  it("gives anyone else only their assigned stores", () => {
    expect(storeItems(false, assigned, all).map((s) => s.id)).toEqual([2]);
  });
});
