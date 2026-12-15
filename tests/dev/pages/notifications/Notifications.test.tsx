import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { setupStore } from "@/store";
import { setAssignedStores, setUserId, setUserLevel } from "@/features/userSlice";
import { setTab } from "@/features/dev/devNotificationsSlice";
import * as api from "@/api/notifications";
import * as userApi from "@/api/user";
import Notifications from "@/pages/notifications/dev/Notifications";

// Interfaces
import type { Store, User } from "@/interfaces";
import type { NotificationTopic, Subscription, TopicGroup } from "@/interfaces/notifications";

vi.mock("@/api/notifications", () => ({
  getSubscriptions: vi.fn(),
  getTopics: vi.fn(),
  getTopicGroups: vi.fn(),
  createSubscription: vi.fn(),
  setSubscriptionActive: vi.fn(),
  deleteSubscription: vi.fn(),
}));
vi.mock("@/api/user", async (orig) => ({
  ...(await orig<typeof userApi>()),
  getAllUsers: vi.fn(),
}));

const toast = vi.hoisted(() => ({
  error: vi.fn(),
  success: vi.fn(),
  warn: vi.fn(),
  warning: vi.fn(),
  info: vi.fn(),
}));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => toast }));

const answer = (body: Record<string, unknown> = {}) =>
  Promise.resolve({ data: { error: 0, success: true, ...body } }) as never;

const sub = (over: Partial<Subscription> = {}): Subscription => ({
  id: 1,
  storeid: 27,
  store_number: "27",
  store_name: "IGA Glasgow",
  topic_id: 2,
  message_type: "missing_sales",
  topic_group_id: null,
  topic_group_name: null,
  all_topics: false,
  audience: "customer",
  user_id: 11,
  username: "jlane",
  first_name: "Jo",
  last_name: "Lane",
  email: "jlane@example.com",
  active: true,
  created_at: "2026-11-20T10:00:00",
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

const stores: Store[] = [
  { storeid: 27, store_number: "27", store_name: "IGA Glasgow", company: 1, company_name: "Acme" },
];

const topics: NotificationTopic[] = [
  { id: 1, message_type: "missing_sales", audience: "developer", scope: "store", description: null, topic_groups: ["Missing data"] },
  { id: 2, message_type: "missing_sales", audience: "customer", scope: "store", description: "A store is missing sales for a day", topic_groups: [] },
  { id: 4, message_type: "missing_sales_company", audience: "developer", scope: "company", description: null, topic_groups: [] },
  { id: 5, message_type: "missing_sales_company", audience: "customer", scope: "company", description: null, topic_groups: [] },
];

const groups: TopicGroup[] = [
  { id: 10, name: "Missing data", audience: "developer", description: null, topics: ["missing_sales"], subscription_count: 1 },
];

const devRow = sub({
  id: 2,
  storeid: null,
  store_number: null,
  store_name: null,
  topic_id: null,
  message_type: null,
  topic_group_id: 10,
  topic_group_name: "Missing data",
  audience: "developer",
  user_id: 13,
  username: "sdev",
  first_name: "Sam",
  last_name: "Dev",
});

const show = (
  level: number,
  users: User[],
  rows: Subscription[] = [sub(), devRow],
  readTopics = answer({ topics }),
) => {
  vi.mocked(api.getSubscriptions).mockReturnValue(answer({ subscriptions: rows }));
  vi.mocked(api.getTopics).mockReturnValue(readTopics);
  vi.mocked(api.getTopicGroups).mockReturnValue(answer({ topic_groups: groups }));
  vi.mocked(userApi.getAllUsers).mockReturnValue(answer({ users }));
  const store = setupStore();
  store.dispatch(setUserLevel(level));
  store.dispatch(setUserId(11));
  store.dispatch(setAssignedStores(stores));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/notifications"]}>
        <Notifications />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const block = (name: string) => within(screen.getByRole("region", { name }));
const tile = (blockName: string, title: string) =>
  within(block(blockName).getByRole("article", { name: title }));
const pane = (title: string) => within(screen.getByRole("region", { name: `Subscribers to ${title}` }));
const topicList = () => within(screen.getByRole("navigation", { name: "Topics" }));

/** Opens a tile's subscribers from its Subscribers button. */
const openSubscribersOf = async (blockName: string, title: string) => {
  await userEvent.click(
    tile(blockName, title).getByRole("button", { name: `Subscribers to ${title}` }),
  );
  return pane(title);
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("the Topics tab", () => {
  it("puts customer and developer topics in separate blocks, without their subscribers", async () => {
    show(9, [person({ user_level: 9 })]);
    await screen.findByRole("region", { name: "Customer emails" });
    expect(screen.getByRole("tab", { name: "Topics" }).getAttribute("aria-selected")).toBe("true");

    const customer = tile("Customer emails", "Missing sales");
    expect(customer.getByText("A store is missing sales for a day")).toBeTruthy();
    expect(customer.getByText("1 on")).toBeTruthy();
    expect(customer.queryByText("Jo Lane")).toBeNull();

    expect(tile("Developer emails", "Missing sales").getByText("No subscribers")).toBeTruthy();
    expect(block("Developer emails").getByRole("article", { name: "All topics" })).toBeTruthy();
    expect(tile("Developer emails", "Missing data").queryByText("Sam Dev")).toBeNull();
  });

  it("leaves the developer block out below the developer level", async () => {
    show(7, [person({})], [sub()]);
    await screen.findByRole("region", { name: "Customer emails" });
    expect(screen.queryByRole("region", { name: "Developer emails" })).toBeNull();
  });

  it("carries the Coming Soon ?", async () => {
    show(7, [person({})], [sub()]);
    await screen.findByRole("region", { name: "Customer emails" });
    expect(screen.getByRole("button", { name: "About the Coming Soon pages" })).toBeTruthy();
  });

  it("checks the topics the signed-in user gets, and keeps Add on them", async () => {
    show(9, [person({ user_level: 9 })]);
    await screen.findByRole("region", { name: "Customer emails" });
    const mine = tile("Customer emails", "Missing sales");
    expect(mine.getByText("Subscribed")).toBeTruthy();
    expect(mine.getByTitle("You get this for 27 - IGA Glasgow")).toBeTruthy();
    expect(mine.getByRole("button", { name: "Add to Missing sales" })).toBeTruthy();
    // Sam Dev's group row isn't the signed-in user's, and Jo's row is the customer topic.
    expect(tile("Developer emails", "Missing data").queryByText("Subscribed")).toBeNull();
    expect(tile("Developer emails", "Missing sales").queryByText("Subscribed")).toBeNull();
  });

  it("leaves the check off a subscription that's turned off", async () => {
    show(7, [person({})], [sub({ active: false })]);
    await screen.findByRole("region", { name: "Customer emails" });
    expect(tile("Customer emails", "Missing sales").queryByText("Subscribed")).toBeNull();
  });

  it("marks a topic's scope, and who gets it through a group", async () => {
    show(9, [person({ user_level: 9 })]);
    await screen.findByRole("region", { name: "Developer emails" });
    expect(tile("Developer emails", "Missing sales company").getByText("Per company")).toBeTruthy();
    const missing = tile("Developer emails", "Missing sales");
    expect(missing.getByText("+1 via Missing data")).toBeTruthy();
    expect(missing.queryByText("Per store")).toBeNull();
  });

  it("draws the block headings and tiles in bars until the reads land", () => {
    show(9, [person({})], [sub()], new Promise(() => {}) as never);
    expect(screen.getByRole("status")).toHaveTextContent("Loading notifications");
    expect(screen.getByRole("heading", { name: "Customer emails" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Developer emails" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Customer emails" })).toBeNull();
    expect(screen.queryByText("Loading notifications…")).toBeNull();
  });

  it("leaves the developer block's heading out of the bars below the developer level", () => {
    show(7, [person({})], [sub()], new Promise(() => {}) as never);
    expect(screen.getByRole("heading", { name: "Customer emails" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Developer emails" })).toBeNull();
  });

  it("draws the Subscribers tab in bars when it is the open tab", () => {
    const store = show(9, [person({})], [sub()], new Promise(() => {}) as never);
    store.dispatch(setTab("subscribers"));
    return waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Loading notifications");
      expect(screen.queryByRole("heading", { name: "Customer emails" })).toBeNull();
      expect(screen.queryByRole("navigation", { name: "Topics" })).toBeNull();
    });
  });

  it("says why it didn't load", async () => {
    show(7, [person({})], [sub()], Promise.resolve({ data: { error: 1, success: false, msg: "No such route" } }) as never);
    expect(await screen.findByText("Notifications could not be read: Topics: No such route")).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Customer emails" })).toBeNull();
  });

  it("narrows the tiles to what the search finds", async () => {
    show(9, [person({ user_level: 9 })]);
    await screen.findByRole("region", { name: "Developer emails" });
    await userEvent.type(screen.getByPlaceholderText("Search topic, person or store…"), "glasgow");
    expect(block("Customer emails").getByRole("article", { name: "Missing sales" })).toBeTruthy();
    expect(block("Customer emails").queryByRole("article", { name: "Missing sales company" })).toBeNull();
    expect(block("Developer emails").getByText("No developer topics match.")).toBeTruthy();
  });
});

describe("the Subscribers tab", () => {
  it("opens a tile's subscribers on their own tab", async () => {
    show(9, [person({ user_level: 9 })]);
    await screen.findByRole("region", { name: "Customer emails" });
    const subs = await openSubscribersOf("Customer emails", "Missing sales");
    expect(screen.getByRole("tab", { name: "Subscribers" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByRole("region", { name: "Customer emails" })).toBeNull();
    expect(subs.getByText("Jo Lane")).toBeTruthy();
    expect(subs.getByText("27 - IGA Glasgow")).toBeTruthy();
    expect(subs.getByText("Customer")).toBeTruthy();
    expect(subs.getByText("Subscribed")).toBeTruthy();
  });

  it("shows another topic picked from the list, with a check on the user's own", async () => {
    show(9, [person({ user_level: 9 })]);
    await screen.findByRole("region", { name: "Customer emails" });
    await userEvent.click(screen.getByRole("tab", { name: "Subscribers" }));
    // The first topic listed until one is picked.
    expect(pane("Missing sales").getByText("Jo Lane")).toBeTruthy();
    expect(topicList().getAllByRole("img", { name: "Subscribed" })).toHaveLength(1);

    await userEvent.click(topicList().getByRole("button", { name: /^Missing data/ }));
    const group = pane("Missing data");
    expect(group.getByText("Sam Dev")).toBeTruthy();
    expect(group.getByText("Every store")).toBeTruthy();
    expect(group.getByText("Developer")).toBeTruthy();
  });

  it("turns a subscription off", async () => {
    show(7, [person({})], [sub()]);
    await screen.findByRole("region", { name: "Customer emails" });
    const subs = await openSubscribersOf("Customer emails", "Missing sales");
    const box = subs.getByRole<HTMLInputElement>("checkbox", {
      name: "Turn off for Jo Lane, 27 - IGA Glasgow",
    });
    vi.mocked(api.setSubscriptionActive).mockReturnValue(answer());
    await userEvent.click(box);
    expect(vi.mocked(api.setSubscriptionActive).mock.calls[0].slice(2)).toEqual([1, false]);
    await waitFor(() => expect(box.checked).toBe(false));
    expect(subs.getByText("0 on | 1 off")).toBeTruthy();
    expect(subs.queryByText("Subscribed")).toBeNull();
  });

  it("leaves it on, and says why, when the server refuses", async () => {
    show(7, [person({})], [sub()]);
    await screen.findByRole("region", { name: "Customer emails" });
    const subs = await openSubscribersOf("Customer emails", "Missing sales");
    const box = subs.getByRole<HTMLInputElement>("checkbox", {
      name: "Turn off for Jo Lane, 27 - IGA Glasgow",
    });
    vi.mocked(api.setSubscriptionActive).mockReturnValue(
      Promise.resolve({ data: { error: 1, success: false, msg: "That store is not assigned to you" } }) as never,
    );
    await userEvent.click(box);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("That store is not assigned to you"));
    expect(box.checked).toBe(true);
  });

  it("removes a subscription after asking", async () => {
    show(7, [person({})], [sub()]);
    await screen.findByRole("region", { name: "Customer emails" });
    const subs = await openSubscribersOf("Customer emails", "Missing sales");
    vi.mocked(api.deleteSubscription).mockReturnValue(answer());
    await userEvent.click(subs.getByRole("button", { name: "Remove subscription" }));
    expect(screen.getByText(/Jo Lane stops getting Missing sales emails for 27 - IGA Glasgow/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Yes, remove" }));
    expect(vi.mocked(api.deleteSubscription).mock.calls[0][2]).toBe(1);
    await waitFor(() => expect(subs.queryByText("Jo Lane")).toBeNull());
    expect(subs.getByText("No subscribers yet.")).toBeTruthy();
  });
});

describe("Add", () => {
  it("subscribes someone to a tile's topic for one store", async () => {
    show(7, [person({})], []);
    await screen.findByRole("region", { name: "Customer emails" });
    await userEvent.click(
      tile("Customer emails", "Missing sales").getByRole("button", { name: "Add to Missing sales" }),
    );
    const modal = within(screen.getByTestId("modal"));
    expect(modal.getByText("Add to Missing sales")).toBeTruthy();
    expect(modal.queryByLabelText("Every store")).toBeNull();

    await userEvent.click(
      within(modal.getByRole("listbox", { name: "Store" })).getByRole("option", { name: /27 - IGA Glasgow/ }),
    );
    expect(modal.getByText("Jo Lane gets the customer version of Missing sales for 27 - IGA Glasgow.")).toBeTruthy();

    vi.mocked(api.createSubscription).mockReturnValue(answer({ id: 7 }));
    await userEvent.click(modal.getByRole("button", { name: "Add subscription" }));
    expect(vi.mocked(api.createSubscription).mock.calls[0][2]).toEqual({
      user_id: 11,
      storeid: 27,
      topic_id: 2,
      topic_group_id: null,
      all_topics: false,
    });
    await waitFor(() => expect(screen.queryByTestId("modal")).toBeNull());
    expect(api.getSubscriptions).toHaveBeenCalledTimes(2);
    expect(toast.success).toHaveBeenCalledWith("Subscription added");
  });

  it("draws the people in bars until the users are read", async () => {
    // Once-values win over show()'s answer, so the users never arrive.
    vi.mocked(userApi.getAllUsers).mockReturnValueOnce(new Promise(() => {}) as never);
    show(7, [person({})], []);
    await screen.findByRole("region", { name: "Customer emails" });
    await userEvent.click(
      tile("Customer emails", "Missing sales").getByRole("button", { name: "Add to Missing sales" }),
    );
    const modal = within(screen.getByTestId("modal"));
    const people = within(modal.getByRole("listbox", { name: "Subscriber" }));
    expect(people.getByRole("status")).toHaveTextContent("Loading subscriber list");
    expect(modal.queryByText("Nobody can get this one.")).toBeNull();
  });

  it("adds from the Subscribers tab too", async () => {
    show(9, [person({ user_level: 9 }), person({ id: 12, first_name: "Ann", last_name: "Owner" })]);
    await screen.findByRole("region", { name: "Customer emails" });
    const subs = await openSubscribersOf("Customer emails", "Missing sales");
    await userEvent.click(subs.getByRole("button", { name: "Add subscriber" }));
    const modal = within(screen.getByTestId("modal"));
    await userEvent.click(
      within(modal.getByRole("listbox", { name: "Subscriber" })).getByRole("option", { name: /Ann Owner/ }),
    );
    await userEvent.click(
      within(modal.getByRole("listbox", { name: "Store" })).getByRole("option", { name: /27 - IGA Glasgow/ }),
    );
    vi.mocked(api.createSubscription).mockReturnValue(answer({ id: 7 }));
    await userEvent.click(modal.getByRole("button", { name: "Add subscription" }));
    expect(vi.mocked(api.createSubscription).mock.calls[0][2]).toMatchObject({ user_id: 12, storeid: 27, topic_id: 2 });
  });

  it("offers no Add below the developer level on a report that isn't per store", async () => {
    show(7, [person({})], []);
    await screen.findByRole("region", { name: "Customer emails" });
    expect(
      tile("Customer emails", "Missing sales company").queryByRole("button", { name: /Add to/ }),
    ).toBeNull();
  });

  it("lets a developer give a company report's customer version to someone below that level, with no store", async () => {
    show(9, [person({ user_level: 9 }), person({ id: 12, first_name: "Ann", last_name: "Owner" })], []);
    await screen.findByRole("region", { name: "Customer emails" });
    await userEvent.click(
      tile("Customer emails", "Missing sales company").getByRole("button", { name: "Add to Missing sales company" }),
    );
    const modal = within(screen.getByTestId("modal"));
    expect(modal.queryByRole("listbox", { name: "Store" })).toBeNull();
    expect(modal.getByText(/Every company: this is one report per company/)).toBeTruthy();

    await userEvent.click(
      within(modal.getByRole("listbox", { name: "Subscriber" })).getByRole("option", { name: /Ann Owner/ }),
    );
    expect(modal.getByText("Ann Owner gets the customer version of Missing sales company for every company.")).toBeTruthy();

    vi.mocked(api.createSubscription).mockReturnValue(answer({ id: 9, msg: "Subscription already exists" }));
    await userEvent.click(modal.getByRole("button", { name: "Add subscription" }));
    expect(vi.mocked(api.createSubscription).mock.calls[0][2]).toEqual({
      user_id: 12,
      storeid: null,
      topic_id: 5,
      topic_group_id: null,
      all_topics: false,
    });
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Already subscribed. It's on."));
  });

  it("offers a developer tile only to the developer level, for every store too", async () => {
    show(9, [person({ user_level: 9 }), person({ id: 12, first_name: "Ann", last_name: "Owner" })], []);
    await screen.findByRole("region", { name: "Developer emails" });
    await userEvent.click(
      tile("Developer emails", "All topics").getByRole("button", { name: "Add to All topics" }),
    );
    const modal = within(screen.getByTestId("modal"));
    const people = within(modal.getByRole("listbox", { name: "Subscriber" }));
    expect(people.queryByRole("option", { name: /Ann Owner/ })).toBeNull();

    await userEvent.click(modal.getByLabelText("Every store"));
    expect(modal.getByText("Jo Lane gets the developer version of every topic for every store.")).toBeTruthy();
    vi.mocked(api.createSubscription).mockReturnValue(answer({ id: 8 }));
    await userEvent.click(modal.getByRole("button", { name: "Add subscription" }));
    expect(vi.mocked(api.createSubscription).mock.calls[0][2]).toEqual({
      user_id: 11,
      storeid: null,
      topic_id: null,
      topic_group_id: null,
      all_topics: true,
    });
  });
});
