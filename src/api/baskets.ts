// API
import axios from "axios";

/** Some baskets added up. */
export interface BasketTotals {
  baskets: number;
  items: number;
  /** Before tax. */
  spend: number;
  /** Baskets of 1 to 3 items. */
  small: number;
}

/** `all` can be more than the other two together: a price type such as COST is neither. */
export interface ListBaskets {
  all: BasketTotals;
  deal: BasketTotals;
  regular: BasketTotals;
}

/** Both lists' baskets at one shop. One storeid can be two shops, told apart by `store_number`. */
export interface ShopBaskets {
  storeid: number;
  store_number: string;
  both: number;
  list_a: ListBaskets;
  list_b: ListBaskets;
}

/** What else was in the baskets at one shop: each code beside how many of each list's baskets held it. */
export interface ShopBoughtWith {
  storeid: number;
  store_number: string;
  codes: string[];
  in_a: number[];
  in_b: number[];
}

/** One store or one group, and the two lists. Ask for a week at a time. */
export interface BasketSearch {
  startDate: string;
  endDate: string;
  useGroups: number;
  singleStore: number;
  searchValue: number;
  list_a: string[];
  list_b: string[];
}

/** An error comes back as a 200 with `error` and `msg`. */
interface BasketResp {
  error: number;
  success: boolean;
  msg?: string;
  store_count?: number;
}

/** The most codes the two lists can hold together. */
export const BASKET_MAX_CODES = 2000;

const post = <T>(
  url: string,
  token: string,
  data: BasketSearch,
  signal?: AbortSignal,
) =>
  axios<BasketResp & T>({
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    url,
    data,
    signal,
  });

/**
 * Each list's baskets per shop, added up on the server. `regular_prices` is
 * `storeid|store_number|code` to the item's regular price there: a deal price type
 * that rang at it, or above, counts as regular.
 */
export const getBasketComparison = (
  url: string,
  token: string,
  body: BasketSearch & { regular_prices: Record<string, number> },
  signal?: AbortSignal,
) =>
  post<{ stores?: ShopBaskets[] }>(
    url + "baskets/comparison",
    token,
    body,
    signal,
  );

/** Every other item in those baskets, per shop. Neither list's own items are in it. */
export const getBoughtWith = (
  url: string,
  token: string,
  body: BasketSearch,
  signal?: AbortSignal,
) =>
  post<{ stores?: ShopBoughtWith[]; names?: Record<string, string> }>(
    url + "baskets/bought_with",
    token,
    body,
    signal,
  );
