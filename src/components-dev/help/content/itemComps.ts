// Interfaces
import type { HelpContent } from "../helpTypes";

/** Help for Item Comps: two lists of items against each other over the last 4 weeks, for a store or a group. */
export const ITEM_COMPS_HELP: HelpContent = {
  screen: "Item Comps",
  purpose:
    "Two lists of items against each other, such as one brand against another: which sold more, what the deals did, how big the baskets were, what else was in them, and who supplies them.",

  guides: [
    {
      id: "lists",
      title: "Build the two lists",
      desc: "By item name, pasted UPCs or a CSV",
      steps: [
        {
          title: "Open your lists",
          pre: "The search opens them. From the report, click",
          chip: "Edit lists",
          post: ". The lists are on the left, and the open one's items are on the right. Type over its name to change it.",
          anchor: "shelf",
        },
        {
          title: "Find items by name",
          pre: "Type a name, or part of one, and press",
          chip: "Search",
          post: ". Search as many names as you need: each one is added to the list as a chip, and its × takes it out again.",
          anchor: "name-search",
        },
        {
          title: "Or bring your own UPCs",
          pre: "Click",
          chip: "Paste or upload UPCs",
          post: ", then paste them or choose a CSV with a UPC column.",
          see: "The items, with any UPC that didn't sell here kept as No sales.",
          anchor: "add-upcs",
        },
        {
          title: "Untick what doesn't belong",
          pre: "A name search can find more than you meant. Untick an item to leave it out; the box in the heading row does them all.",
          anchor: "results",
        },
        {
          title: "Choose A and B, then compare",
          pre: "The A and B buttons on each list choose which two are compared, and the arrows at the foot swap them. Then press",
          chip: "Compare",
          post: ".",
          see: "The report. A new search opens it on Summary.",
          anchor: "pair",
        },
      ],
      note: {
        title: "Weeks used",
        text: "All 8 to find items, so one that has stopped selling is still found. Units and Baskets count the last 4.",
      },
    },
    {
      id: "read",
      title: "See which list is ahead",
      desc: "The figures on top, Summary, and one store at a time",
      steps: [
        {
          title: "Read the figures on top",
          pre: "Each list's sales, List A's share of the two, both together, and each list's margin. The tag is the change on the 4 weeks before. They stay in view on every tab.",
          anchor: "figures",
        },
        {
          title: "Read Summary",
          pre: "It has the main answer from each tab. Click",
          chip: "Open",
          post: "on a card to go to its tab. Hold the mouse over a week or an item on the Movement card for the figures behind it.",
          see: "Each card fills in as its own figures arrive. Baskets takes longest. You can use the other tabs while it loads.",
          anchor: "summary",
        },
        {
          title: "Switch to units",
          pre: "Click",
          chip: "Qty",
          post: "for units instead of dollars, in the figures, the store list, Movement, and Summary's Movement and Deals cards.",
          anchor: "metric",
        },
        {
          title: "Look at one store",
          pre: "On a group, click a store and every tab changes to it. Click Whole group to go back. Click the A's share or Total heading to sort the stores.",
          anchor: "stores",
        },
      ],
      note: {
        title: "Weeks used",
        text: "The figures on top are the last 4, and the tag compares them with the 4 before. Margin and the store list are the last 4 only. On Summary, Movement uses all 8, Vendors has a change on the 4 before, and Deals and Baskets are the last 4 only.",
      },
    },
    {
      id: "movement",
      title: "Find the items behind the change",
      desc: "Movement: selling more, selling less, new and stopped",
      steps: [
        {
          title: "Pick a step",
          pre: "Open Movement and click Selling more, Selling less, New or Stopped. Together they add up to each list's whole change.",
          anchor: "bridges",
        },
        {
          title: "Read its items",
          pre: "The items are on the right, biggest change first. The Copy buttons over them copy each list's UPCs for that step.",
          anchor: "movers",
        },
      ],
      note: {
        title: "Weeks used",
        text: "All 8. What moved compares the last 4 with the 4 before, because a change needs both. Week by week shows the last 4; Summary's Movement card has all 8.",
      },
    },
    {
      id: "deals",
      title: "See what a deal did",
      desc: "Deals: one item by week, by price and by store",
      steps: [
        {
          title: "Pick an item",
          pre: "Every item that sold under its regular price, most deal sales first. The percent is how much of its sales were on deal.",
          anchor: "deal-items",
        },
        {
          title: "Read its four figures",
          pre: "Units a week against the 4 weeks before, the average deal price and how far under regular it is, the share of its units sold on deal, and its profit before vendor funding.",
          anchor: "deal-prices",
        },
        {
          title: "By week, by price, by store",
          pre: "By week has all 8 weeks, with the average price paid under each. By price has the profit on each unit at every price. By store, on a whole group, has each store's units on deal.",
          anchor: "deal-slides",
        },
      ],
      note: {
        title: "Weeks used",
        text: "Mostly the last 4, because it is about the deals that just ran. An item on deal only in the 4 before isn't listed. Units a week compares with the 4 before, and By week shows all 8, so you can see what the item sold earlier.",
      },
    },
    {
      id: "baskets",
      title: "See if a deal brings a bigger basket",
      desc: "Baskets: deal baskets against regular baskets",
      steps: [
        {
          title: "Let the receipts load",
          pre: "They start by themselves, newest week first, and the line goes away when they are all in. Stop keeps what has loaded; Load the rest carries on. A group of more than 50 stores asks first.",
          anchor: "receipts",
        },
        {
          title: "Compare deal baskets with regular ones",
          pre: "How much more or less each list's deal baskets spent, how many more items they had, and how many were small baskets. Click a row to open it on the right.",
          anchor: "deal-carts",
        },
        {
          title: "See the baskets behind it",
          pre: "Each list's deal and regular baskets side by side, and on a whole group every store under them.",
          anchor: "cart-slides",
        },
      ],
      note: {
        title: "Weeks used",
        text: "The last 4 only. It compares deal baskets with regular ones from the same weeks, so it doesn't need the 4 before. Receipts also take the longest to load.",
      },
      issues: [
        {
          q: "Did the deal cause the bigger basket?",
          a: "Not necessarily. Shoppers on a big trip may be the ones who look for deals.",
        },
      ],
    },
    {
      id: "bought-with",
      title: "Find what else is in the basket",
      desc: "Bought with: other items in the same receipts",
      steps: [
        {
          title: "Choose the order",
          pre: "Most common puts the items in the most baskets first. The two Leans buttons show only items found more often with that list, by a point or more.",
          anchor: "along-items",
        },
        {
          title: "Open an item",
          pre: "Click one for its share of each list's baskets, the number of baskets behind it, and the same by week and, on a whole group, by store.",
          anchor: "along-item",
        },
      ],
      note: {
        title: "Weeks used",
        text: "The last 4 only. It uses the same receipts as Baskets, and compares the two lists with each other, not with an earlier time.",
      },
    },
    {
      id: "vendors",
      title: "See who supplies each list",
      desc: "Vendors: everything they sell here, not only these items",
      steps: [
        {
          title: "Compare the two sides",
          pre: "Behind each list adds a list's vendors together, so a brand with several bottlers reads as one.",
          anchor: "behind-lists",
        },
        {
          title: "Look through the vendors",
          pre: "Every vendor by sales, then each list's own. The lists' vendors have a navy or blue bar.",
          anchor: "vendor-slides",
        },
        {
          title: "Count the warehouse",
          pre: "It carries most brands, so it starts left out. Untick",
          chip: "Leave out the warehouse",
          post: "to count it.",
          anchor: "vendor-slides",
        },
      ],
      note: {
        title: "Weeks used",
        text: "Sales, share, margin and Week by week are the last 4. The 4 before are used only for Change and Vs prior, to show if a vendor is growing.",
      },
    },
    {
      id: "change",
      title: "Change the store, the date or the lists",
      desc: "Without starting over",
      steps: [
        {
          title: "Change the store, group or date",
          pre: "Click",
          chip: "Back",
          post: ", pick again and press Update. Your lists stay as they are.",
          anchor: "search",
        },
        {
          title: "Change the lists",
          pre: "Click",
          chip: "Edit lists",
          post: "at the top right of the report.",
          anchor: "export",
        },
      ],
    },
    {
      id: "export",
      title: "Export the lists and their figures",
      desc: "CSV files, ready-made or your own columns",
      steps: [
        {
          title: "Open the export",
          pre: "Click the download arrow at the top right of the report.",
          anchor: "export",
        },
        {
          title: "Pick a ready-made file",
          pre: "Presets has each list's UPCs, both lists with their figures, and the stores. Tick as many as you need; each one is its own file.",
        },
        {
          title: "Or build your own",
          pre: "Custom groups the sales by period, week, list, store, item, UPC, price type or vendor, with a preview.",
        },
      ],
      note: {
        title: "Weeks used",
        text: "Both lists with figures and By store have the last 4, with the 4 before in their own columns. Custom has all 8: keep Period or Week ending ticked, or the two are added together.",
      },
      issues: [
        {
          q: "How do I keep a list for next time?",
          a: "Lists last until you sign out or reload the page. Export the list's UPCs, then paste them or choose the file next time.",
        },
      ],
    },
  ],

  fixes: [
    {
      id: "items",
      title: "An item isn't there",
      questions: [
        {
          id: "what",
          title: "What do you see?",
          options: [
            { label: "The name found nothing, or too little", result: "name" },
            { label: "A UPC reads No sales", result: "no-sales" },
            { label: "Units and baskets are from somewhere else", result: "elsewhere" },
            { label: "Compare can't be clicked", result: "compare" },
          ],
        },
      ],
      results: [
        {
          id: "name",
          tone: "ok",
          badge: "Short names",
          title: "The register may shorten it",
          why: "The search looks for what you typed in the name the store rings. Folgers is often FLGR.",
          todo: ["Try one of the shorter forms it offers, or type one of your own.", "Or add the UPCs instead."],
        },
        {
          id: "no-sales",
          tone: "ok",
          badge: "Didn't sell",
          title: "That UPC didn't sell here in the 8 weeks",
          why: "It stays in the list and adds nothing to the figures.",
          todo: ["Check the number. If it is right, there is nothing to fix."],
        },
        {
          id: "elsewhere",
          tone: "warn",
          badge: "Old search",
          title: "The store, group or date changed after this search",
          why: "The report uses the new one, but the list only has the items the old search found.",
          todo: ["Click Search again to find the items there. Pasted UPCs have to be added again."],
        },
        {
          id: "compare",
          tone: "warn",
          badge: "Nothing to compare",
          title: "One of the lists is empty",
          why: "An item in both lists counts for List A only, so List B is also empty when everything in it is in List A.",
          todo: ["Read the note over the button: it says which list.", "Tick or add items, or choose another list with the A and B buttons."],
        },
      ],
    },
    {
      id: "negative",
      title: "A margin or profit is below zero",
      questions: [
        {
          id: "deal",
          title: "Did it sell mostly on deal?",
          options: [
            { label: "Yes", result: "funding" },
            { label: "No", result: "cost" },
          ],
        },
      ],
      results: [
        {
          id: "funding",
          tone: "ok",
          badge: "Before vendor funding",
          title: "The deal price is under the recorded cost",
          why: "What a vendor pays toward a deal isn't on record, so a deal it helps pay for reads lower here than it really was.",
          todo: ["Open the item in Deals, then By price: the recorded cost is under the prices."],
        },
        {
          id: "cost",
          tone: "warn",
          badge: "Check the cost",
          title: "Its recorded cost may be wrong",
          why: "Margin uses the cost on file for each sale. A cost that can only be a whole case's is already left out.",
          todo: ["Have the item's cost checked."],
        },
      ],
    },
    {
      id: "missing",
      title: "A figure is missing",
      questions: [
        {
          id: "where",
          title: "What do you see?",
          options: [
            { label: "A message that weeks or receipts didn't load", result: "retry" },
            { label: "A dash in Baskets", result: "dash" },
            { label: "A dash for a vendor's margin", result: "vendor" },
          ],
        },
      ],
      results: [
        {
          id: "retry",
          tone: "warn",
          badge: "Didn't load",
          title: "Part of it didn't load",
          why: "Part of the 4 weeks is never shown as all of it, so those totals wait. Missing receipts are left out of Baskets and Bought with, and the page says so.",
          todo: ["Click Retry. Only what is missing is read again."],
        },
        {
          id: "dash",
          tone: "ok",
          badge: "Nothing to work it out from",
          title: "There were no deal baskets, or no regular ones",
          why: "In Week by week, a dash means that week's receipts aren't all in yet.",
          todo: [],
        },
        {
          id: "vendor",
          tone: "ok",
          badge: "No usable cost",
          title: "None of its sales has a cost that can be used",
          why: "A margin is worked out only on sales that have one. Hold the mouse over any margin to see how much of the sales had none.",
          todo: [],
        },
      ],
    },
    {
      id: "disagree",
      title: "Two figures don't agree",
      questions: [
        {
          id: "which",
          title: "Which two?",
          options: [
            { label: "Units in Your lists and in the report", result: "units" },
            { label: "A list's sales and its vendors' sales", result: "vendor-sales" },
            { label: "The two totals on Vendors", result: "vendor-totals" },
          ],
        },
      ],
      results: [
        {
          id: "units",
          tone: "ok",
          badge: "Use the report",
          title: "Your lists also counts voided lines",
          why: "The item search counts lines that were voided at the register, so its units can be a little higher. The report leaves them out.",
          todo: [],
        },
        {
          id: "vendor-sales",
          tone: "ok",
          badge: "Different things",
          title: "A vendor's sales are everything it sells here",
          why: "Vendors counts all of a vendor's items, not only the ones in your lists.",
          todo: [],
        },
        {
          id: "vendor-totals",
          tone: "ok",
          badge: "Different things",
          title: "One includes sales with no vendor on record",
          why: "Direct-delivery sales counts only vendors that deliver to the store. The total over the table also has sales with no vendor, and the warehouse once you count it. Shares are of that total.",
          todo: [],
        },
      ],
    },
  ],

  terms: [
    {
      term: "Last 4 weeks, prior",
      def: "The 28 days ending on the date you picked, and the 4 weeks before them. Every search covers both, and each tab's guide says which it uses. Week labels are each week's first day.",
      anchor: "figures",
    },
    {
      term: "A's share",
      def: "List A's part of both lists' sales together. A list can be up and still lose share if the other grew more.",
      anchor: "figures",
    },
    {
      term: "Margin",
      def: "On the cost recorded with each sale, before vendor funding. Sales with no usable cost are left out of it.",
      anchor: "figures",
    },
    {
      term: "New, Stopped",
      def: "New sold in the last 4 weeks and not in the 4 before. Stopped is the other way round. An item that sold exactly the same in both is in no step.",
      anchor: "bridges",
    },
    {
      term: "Deal",
      def: "A sale, TPR, store or manager's special price that was under the item's regular price at that store. One that charged the regular price counts as regular.",
      anchor: "deal-items",
    },
    {
      term: "Regular price",
      def: "What the item sells for at that store off deal. Stores can differ.",
      anchor: "deal-slides",
    },
    {
      term: "Other, in By price",
      def: "Prices that each sold few units, added together. Prices close to each other share a row.",
      anchor: "deal-slides",
    },
    {
      term: "Deal basket, regular basket",
      def: "A basket is one receipt. It is a deal basket when any of the list's items in it was on deal, even if others were at the regular price. Spend is the whole basket, before tax.",
      anchor: "deal-carts",
    },
    {
      term: "Small basket",
      def: "A basket of 1 to 3 items.",
      anchor: "deal-carts",
    },
    {
      term: "Leans",
      def: "How many more points of one list's baskets had an item than the other's. Under a point reads Even.",
      anchor: "along-items",
    },
    {
      term: "Direct delivery",
      def: "A vendor that delivers to the stores itself, not through the warehouse.",
      anchor: "vendors",
    },
    {
      term: "Net sales with a cost",
      def: "In a Custom export: the sales that Recorded cost belongs to. Use the two together to work out a margin.",
    },
  ],
};
