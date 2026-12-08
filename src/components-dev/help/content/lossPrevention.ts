// Interfaces
import type { HelpContent } from "../helpTypes";

/** Help for Loss Prevention: exception activity against each store's, cashier's, lane's and hour's own usual week. */
export const LOSS_PREVENTION_HELP: HelpContent = {
  screen: "Loss Prevention",
  purpose:
    "Exceptions for one week, store by store, graded against each one's usual week (the two weeks before), so unusual voids, refunds and no-sales stand out and can be traced to the receipt.",

  guides: [
    {
      id: "search",
      title: "Run a search",
      desc: "A store or group, a week, and the exceptions to count",
      steps: [
        {
          title: "Pick the store or group and the week",
          pre: "Choose a store or group and a week-ending date, then press",
          chip: "Load exceptions",
          post: ". The week is the seven days ending on that date.",
          anchor: "search-card",
        },
        {
          title: "Pick what to count",
          pre: "The type picker beside the Crit, Watch and OK chips counts every exception type together, or one. Every figure on the page follows it.",
          anchor: "type-picker",
        },
        {
          title: "Amount or qty, and the threshold",
          pre: "Grade on exception dollars or on units (No Sale has no dollars, so it is always qty), and set how far over its usual week counts as Critical. It starts at 5%.",
          anchor: "threshold",
        },
        {
          title: "Search again",
          pre: "Click",
          chip: "Back",
          post: "at the top of the store list to open the search again.",
          anchor: "search",
        },
      ],
    },
    {
      id: "group",
      title: "See where the group's exceptions went",
      desc: "Share of group exceptions, on a group search",
      steps: [
        {
          title: "Read the share list",
          pre: "Before a store is opened, each store's share of the group's exceptions is set against the share it usually takes. A larger share is the bad direction.",
          anchor: "share-balance",
        },
        {
          title: "Pick a store",
          pre: "The rail answers Is this new?, When did it happen?, Which exceptions? and Who rang it? from that store's own lines.",
        },
        {
          title: "Pick a day",
          pre: "Click a day card to grade every store on that day against the same weekday in the two weeks before; click it again for the week.",
        },
      ],
    },
    {
      id: "drill",
      title: "Get from a store to a receipt",
      desc: "Summary, Types, Cashiers, Lanes, Hourly, Transactions",
      steps: [
        {
          title: "Open the store",
          pre: "Click it in the list, or Open Store Comparison in the group view, which opens it on Compare.",
          see: "Its KPIs against its usual week, its day cards and its tabs. Summary shows its types, the cashiers and lanes to look at, and when it happened.",
          anchor: "list",
        },
        {
          title: "Look at a type, cashier, lane or hour",
          pre: "On Types, Cashiers, Lanes or Hourly, pick one from the list. The finding says whether it stands out, with three checks under it: more often, bigger, and in one place or one cashier. A type also shows its exception rate against the store's sales.",
        },
        {
          title: "Read the carousel",
          pre: "Types, By day, By hour, the lanes or cashiers, and the items. Show all items, beside the Items tab, opens every item on the exceptions.",
        },
        {
          title: "Open the receipt",
          pre: "See these transactions, or the Transactions tab, lists the exception transactions, flagged ones first. It opens on Flagged only; untick that for every one. Click one for the whole receipt, the exception lines highlighted.",
        },
      ],
    },
    {
      id: "export",
      title: "Export what you are looking at",
      desc: "A store's lists, a grouping of your own, the group's stores, or the items",
      steps: [
        {
          title: "Export a store",
          pre: "With a store open, click the download arrow at the right of its title bar. Presets holds each tab's list; tick the ones you want in the file.",
          see: "The file follows the exception type and the day picked on the page; its first line says which.",
          anchor: "export",
        },
        {
          title: "Narrow it",
          pre: "Cashiers can be cut to the grades you leave on. Transactions is every one, or the tab as it is filtered.",
        },
        {
          title: "Group it your own way",
          pre: "Custom groups the exceptions by day, hour, cashier, lane, type or item, with the figures you pick and a preview.",
        },
        {
          title: "Export the group or the items",
          pre: "Before a store is opened, the download arrow on Share of group exceptions has every store with its grade and share. Show all items has its own, for the items showing.",
        },
      ],
    },
    {
      id: "compare",
      title: "Compare two stores",
      desc: "Compare, then Types and Hourly side by side, on a group search",
      steps: [
        {
          title: "Pick a store to compare with",
          pre: "On Compare, every other store is set against its own usual week and its exception rate. The store furthest from the open store's rise comes first. Click one.",
          see: "Types, now comparing the two stores type by type. Types and Hourly compare the whole week, even with a day card picked.",
        },
        {
          title: "Read the types side by side",
          pre: "Each type's exception gap to the other store and its transactions, with each store's change on its usual under it. Pick a type for its report: where it breaks down, with Investigate beside it, then this week against the other store.",
        },
        {
          title: "Read the hours side by side",
          pre: "Hourly lists every hour with its gap to the other store, under a strip of what the day adds up to. Pick an hour for its report: its checks, this hour against the other store, and the hour by type. The exception picker narrows it to one type.",
        },
        {
          title: "Go back to the one store",
          pre: "Click",
          chip: "Back",
          post: "at the top of Types or Hourly. While two stores are compared, only the tabs that compare are shown; Summary, Cashiers, Lanes and Transactions come back with the one store.",
        },
      ],
    },
    {
      id: "investigate-store",
      title: "Investigate a type against the other store",
      desc: "Types compare, a type, then Investigate: why this store rings more of it",
      steps: [
        {
          title: "Open the investigation",
          pre: "On Types, with a store to compare with, pick a type and click",
          chip: "Investigate",
          post: ". It takes the whole page; the other store stands in for normal.",
          see: "Four steps across the top, each with its answer under its name: Summary, Where, Receipts and Hand-off. It always reads the whole week.",
          anchor: "tabs",
        },
        {
          title: "Check it is real on Summary",
          pre: "It holds when the receipts agree with the week's totals. The checks say whether it is more than a busier store, new or standing, enough to go on, clean data, more often or bigger, and spread or concentrated. Red points somewhere to look; green rules it out.",
          see: "Does it move money? A void never moves money on its own; what is shown is refunds and paid outs right after the voids, as sequences, never as proof the two are linked.",
        },
        {
          title: "Find where it sits",
          pre: "Where sets this store's share of the type against the other store's, by hours, lanes, days and cashiers, and says whether each is new. Cashiers shows concentration only; the other store's cashiers are never named.",
          see: "Each of this store's two cashiers opens their own investigation from there.",
        },
        {
          title: "Pull the receipts",
          pre: "Receipts lists the windows worth pulling on tape, and every receipt of the type in a grid you can filter by cashier, lane, hour, item and what came around it. Click a receipt to open it.",
        },
        {
          title: "Hand it off",
          pre: "Hand-off has a list for each owner: footage, cashier investigations to open, pricing, equipment, the store manager, and what fits the usual pattern. Each list has its own CSV. The download arrow in the navy bar opens the export window: tick the steps and the receipts you want in the file, or use Custom to group the receipts your own way.",
          anchor: "export",
        },
      ],
    },
    {
      id: "investigate-cashier",
      title: "Investigate a cashier",
      desc: "Cashiers, a cashier, then Investigate: a starting point for a conversation",
      steps: [
        {
          title: "Open the investigation",
          pre: "On Cashiers, pick a cashier and click",
          chip: "Investigate",
          post: ". It reads the type picked at the top of the page.",
          see: "Summary, When, Where and what, and Hand-off. It always reads the whole week.",
          anchor: "tabs",
        },
        {
          title: "Rule out the innocent readings first",
          pre: "Summary checks whether the receipts are really theirs, whether they are new or in training, and whether there is enough to go on, before whether it is normal for them, like their colleagues, and whether money went out right after.",
          see: "Their weeks show under the card: the eight weeks when the earlier weeks can be read, else three. Opened again after a conversation, the weeks since show there.",
        },
        {
          title: "See when and where",
          pre: "When lists the windows to look at, each against the store's other cashiers on the same lane and hours. Where and what covers the lane, items, refunds, and discounts and coupons.",
        },
        {
          title: "Take it to a conversation",
          pre: "Hand-off lists the coaching points with their receipts, the windows to pull, items to check, the lane to check, and when to look again. Every list has its own CSV, and the download arrow in the navy bar opens the export window, as it does for a store.",
        },
      ],
    },
  ],

  fixes: [
    {
      id: "grading",
      title: "Something is Critical",
      questions: [
        {
          id: "what",
          title: "What is on the row?",
          options: [
            { label: "A Critical or Watch dot", result: "graded" },
            { label: "A grey dot or New", result: "no-history" },
            { label: "A larger share in the group view", result: "share" },
          ],
        },
      ],
      results: [
        {
          id: "graded",
          tone: "warn",
          badge: "Over its usual week",
          title: "It ran over its own usual week",
          why: "Critical means more than the threshold over its usual week (the average of the two weeks before); Watch means over it by less; OK means at or under it. It is always compared with its own history, never with another store or cashier.",
          todo: [
            "Open the store and see which cashier, lane or hour carries it.",
            "Pick a day; one day often explains the week.",
            "Open the receipts before drawing a conclusion.",
          ],
        },
        {
          id: "no-history",
          tone: "ok",
          badge: "Nothing to compare",
          title: "There is no usual week yet",
          why: "Nothing in the two weeks before, so there is nothing to grade against: a new store, a new starter, or a lane not used before.",
          todo: ["Read its figures as they are, and grade it once two weeks exist."],
        },
        {
          id: "share",
          tone: "ok",
          badge: "Reading the group view",
          title: "A store can take a smaller share while its own exceptions rise",
          why: "Shares add up to the whole group. When the group is up, most stores take a smaller share even if they rose too; the store's own grade in the list still shows its rise.",
          todo: [],
        },
      ],
    },
  ],

  terms: [
    {
      term: "Exception types",
      def: "Voided: an item cancelled during the sale. Refunded: money sent back after a sale, so it leaves the register. Cancelled: cancelled at the register, so it is not in the receipt's total. No Sale: the drawer opened without a sale, including at log-in and log-out. Backup: a sale suspended to be opened again later. Modified: a price override, normally because the shelf price is wrong or an old sale tag was left up.",
    },
    {
      term: "Enough to go on",
      def: "An investigation needs 20 receipts of the type for a store, or 10 for a cashier, before its pattern means much. Under that it still shows the figures and says there are too few.",
    },
    {
      term: "Overlapping login",
      def: "One cashier's number ringing on two lanes within two minutes, so somebody else may have been using it. Settle that before reading anything into their figures.",
    },
    {
      term: "Investigation",
      def: "A full-page look at why one store rings more of a type than another store, or at one cashier's pattern. It shows what, where and when; never why or who is responsible.",
    },
    {
      term: "Money out",
      def: "A refund paid back or a paid out from the drawer. A void never moves money on its own; refunds and paid outs right after one are shown as sequences, not links.",
    },
    {
      term: "Window",
      def: "A stretch of neighbouring hours on one day and lane holding at least three receipts of the type: the minutes worth pulling on tape.",
    },
    {
      term: "Usual week",
      def: "The average of the two weeks before the searched week. A single day is compared with the same weekday in those two weeks.",
      anchor: "list",
    },
    {
      term: "Critical, Watch, OK",
      def: "More than the threshold over the usual week, over it by less, or at or under it. Grey means there is no usual week to compare with.",
      anchor: "severity-chips",
    },
    {
      term: "Share of group exceptions",
      def: "A store's part of the group's exceptions this week, against the part it usually takes. A larger share is the bad direction.",
      anchor: "share-balance",
    },
    {
      term: "Exception rate",
      def: "Exception dollars as a percent of the store's net sales on Amount, or exception units per 1,000 units sold on Qty. It lets a big store and a small one be compared fairly.",
    },
    {
      term: "Gap",
      def: "On Compare: the open store's change on its usual minus the other store's, in points. On Types and Hourly: the open store's exceptions minus the other store's. Red means the open store is worse; the colour shows direction, not a grade.",
    },
    {
      term: "The three checks",
      def: "Three checks on a type, cashier, lane or hour: more often than usual, bigger than usual, and mostly in one place (over 60% on one lane, or by one cashier). Two or more flagged reads It stands out; one reads Worth a look.",
    },
    {
      term: "Flags",
      def: "Big for this store: larger than 95% of the type's transactions in the usual weeks. Outside usual hours: in an hour with no exceptions in the usual weeks. Same item again: on two or more exception transactions this week.",
    },
  ],
};
