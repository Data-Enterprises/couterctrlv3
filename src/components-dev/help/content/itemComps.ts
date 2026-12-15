// Interfaces
import type { HelpContent } from "../helpTypes";

/** Help for Item Comps: two lists of items against each other over the last 4 weeks, for a store or a group. */
export const ITEM_COMPS_HELP: HelpContent = {
  screen: "Item Comps",
  purpose:
    "Two lists of items against each other, such as one brand against another: which sold more, what the deals did, how big the baskets were, what else was in them, and who supplies them.",

  guides: [
    {
      id: "card",
      title: "Search for two lists",
      desc: "The search card: names, UPCs, or names within a CSV",
      steps: [
        {
          title: "Fill in List A and List B",
          pre: "Type an item name in each, or paste UPCs. Put commas between names to search several for one list, up to 10. A box takes names or UPCs, not both.",
          anchor: "card-lists",
        },
        {
          title: "Use only the items in a CSV",
          pre: "Optional. Click",
          chip: "Only use UPCs from a CSV",
          post: "and choose one file for both lists, or drop it on them. Then type a name in each list: it gets the items with that name that are in the file. The × takes the file out.",
          anchor: "card-file",
        },
        {
          title: "Find the items",
          pre: "Press",
          chip: "Find the items",
          post: ". Your lists open once both have items that sold here.",
          see: "If not, the card stays as you typed it, with the reason under the list.",
        },
      ],
      issues: [
        {
          q: "Can each list have its own file?",
          a: "Not on the card. Paste each file's UPCs into its list, or open Edit lists and use Paste or upload UPCs on each one.",
        },
        {
          q: "Can I use a file exported from this page?",
          a: "Yes. If it has both lists, their names fill in and each one gets its own items back.",
        },
      ],
    },
    {
      id: "lists",
      title: "Change what is in a list",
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
          post: ". Search as many names as you need: each one is added to the list as a chip, and its × takes it out again. All items shows every item from every search, with the search that found it. Click a chip to see only its items.",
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
          title: "Leave out a sub department",
          pre: "A coffee search can also find creamer and nicotine pouches. Click a sub department over the items to leave out everything in it, from every search in the list. Click it again to put it back.",
          see: "The ones left out crossed through. 3 of 4 means some of its items are unticked.",
          anchor: "sub-tags",
        },
        {
          title: "Check what a discount found",
          pre: "A search also finds items by the discounts they rang with, so pepsi can find Mountain Dew. Those have the discount beside their name. Click",
          chip: "Discount",
          post: "under Found by to leave them all out. Look through them first: real Coke can be there too, when its own name says Coca Cola. Found by shows only when there are some.",
          anchor: "found-tags",
        },
        {
          title: "Untick what doesn't belong",
          pre: "A name search can find more than you meant. Untick an item to leave it out; the box in the heading row does them all.",
          anchor: "results",
        },
        {
          title: "Tidy up your lists",
          pre: "Each list's",
          chip: "⋯",
          post: "duplicates it, clears its items or deletes it; the last list stays. Start over, next to + Add list, swaps every list for two empty ones. The × on A or B takes a list out of the comparison without deleting it.",
          anchor: "shelf",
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
        title: "Weeks searched",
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
          pre: "Each list's sales, List A's share of the two, both together, and each list's margin. The tag is the change on the prior 4 weeks. They stay in view on every tab.",
          anchor: "figures",
        },
        {
          title: "Read Summary",
          pre: "It has the main answer from each tab, a block for each list. Deals and Vendors are totals for the last 4 weeks, and Baskets is the average basket across them, each with what it was in the prior 4. Click",
          chip: "Open",
          post: "on a card to go to its tab. Hold the mouse over a week or an item on the Movement card for the figures behind it.",
          see: "Each card fills in as its own figures arrive. Baskets and Vendors take longest. You can use the other tabs while it loads.",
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
          pre: "On a group, each store has its change under its share and total. Click a store and every tab changes to it. Click Whole group to go back. Click the A's share or Total heading to sort the stores. Under Stopped are the stores that sold the lists in the prior 4 weeks and not the last 4.",
          anchor: "stores",
        },
      ],
      note: {
        title: "Weeks used",
        text: "Every figure is the last 4 weeks, and every change is against the prior 4. The last 4 show first, then the changes fill in.",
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
        {
          title: "Follow the weeks",
          pre: "Week by week has a line for each list across all 8 weeks. Hold the mouse over a week for its figures.",
        },
      ],
    },
    {
      id: "deals",
      title: "See what a deal did",
      desc: "Deals: one item by week, by price and by store",
      steps: [
        {
          title: "Pick an item",
          pre: "Every item that sold under its regular price, most deal sales first. The percent is how much of its sales were on deal, with its change in points, and the change on the right is in its deal sales. Under Stopped are the items on deal in the prior 4 weeks and not the last 4.",
          anchor: "deal-items",
        },
        {
          title: "Read its four figures",
          pre: "Units over the 4 weeks, the average deal price and how far under regular it is, the share of its units sold on deal, and its profit, with no vendor funding on record. Each has its change on the prior 4 weeks.",
          anchor: "deal-prices",
        },
        {
          title: "By week, by price, by store",
          pre: "By week has all 8 weeks, with the average price paid under each. By price has the profit on each unit at every price, the last 4 weeks and then the prior 4. By store, on a whole group, has each store's units on deal and average deal price.",
          anchor: "deal-slides",
        },
      ],
    },
    {
      id: "baskets",
      title: "See if a deal brings a bigger basket",
      desc: "Baskets: their size, and deal against regular",
      steps: [
        {
          title: "Read each basket",
          pre: "The average spend, the average items and the share of small baskets for each list, with the change on the prior 4 weeks. Click a row to open it on the right.",
          anchor: "each-cart",
        },
        {
          title: "Compare deal baskets with regular ones",
          pre: "The large figure is how much more or less a list's deal baskets had than its regular ones in the last 4 weeks. Under it, how many of the list's baskets were on deal, then the deal and regular baskets side by side: a bar each for the last 4 weeks beside a pale one for the prior 4, then the prior 4, the change and how many baskets each is from; an average needs at least 2 baskets, and on a whole group baskets from at least 2 stores, so one basket or one store shows —. On a whole group every store is under those. See baskets lists every basket that held the list in the last 4 weeks, biggest first, with its receipt, the list's items marked. Search the receipt, or show only the list's items. On a whole group, pick a store first.",
          anchor: "cart-slides",
        },
      ],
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
      desc: "Bought with: other items in the same baskets",
      steps: [
        {
          title: "Choose the order",
          pre: "Most common puts the items in the most baskets first. The two Leans buttons show only items found more often with that list, by a point or more. The change under each share is on the prior 4 weeks. New means no basket with that list had the item then. Under Stopped are the items in the baskets in the prior 4 weeks and not the last 4.",
          anchor: "along-items",
        },
        {
          title: "Open an item",
          pre: "Click one for its share of each list's baskets, the number of baskets behind it then and now, and the same by week and, on a whole group, by store with each store's change.",
          anchor: "along-item",
        },
      ],
    },
    {
      id: "vendors",
      title: "See who supplies each list",
      desc: "Vendors: everything they sell here, not only these items",
      steps: [
        {
          title: "Compare the two sides",
          pre: "Behind each list adds a list's vendors together, so a brand with several bottlers reads as one. A vendor that supplied the list in either period counts, so one that stopped is compared too. The change on the prior 4 weeks is under each figure.",
          anchor: "behind-lists",
        },
        {
          title: "Look through the vendors",
          pre: "Every vendor by sales, then each list's own. The lists' vendors have a navy or blue bar. Under Stopped are the vendors that sold in the prior 4 weeks and not the last 4.",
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
          post: ". The search opens as you filled it in. Change the store, group, date or what each list finds, and press Find the items: lists A and B are found again in place of what they held, and the lists open so you can set them. Close it to change nothing. Your other lists search again at the new store or date by themselves.",
          anchor: "search",
        },
        {
          title: "Change the lists",
          pre: "Click",
          chip: "Edit lists",
          post: "next to Back, above the store list.",
          anchor: "edit-lists",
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
        title: "Weeks in the files",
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
            { label: "The search card won't take my CSV", result: "file" },
            { label: "A UPC reads No sales", result: "no-sales" },
            { label: "An item is in a sub department I didn't expect", result: "sub" },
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
          id: "file",
          tone: "warn",
          badge: "Check the file",
          title: "It has to be a CSV with whole UPCs",
          why: "An Excel file can't be read. Excel also shortens long UPCs to something like 4.9E+10, and the rest of the number is lost when it saves a CSV.",
          todo: [
            "In Excel, format the UPC column as a number with no decimals.",
            "Use Save As, choose CSV, then pick that file.",
          ],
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
          id: "sub",
          tone: "ok",
          badge: "As the store files it",
          title: "Sub departments come from the stores' own sales",
          why: "Where stores in a group file an item differently, it goes where it sold the most. An item with no sales has none.",
          todo: ["Tick or untick the item itself."],
        },
        {
          id: "elsewhere",
          tone: "warn",
          badge: "Old search",
          title: "The store, group or date changed after this search",
          why: "The list searches again there by itself. The note stays only until that is done, or if it didn't work.",
          todo: ["Wait a moment for the new search.", "If the note stays, click Search again. Pasted UPCs have to be added again."],
        },
        {
          id: "compare",
          tone: "warn",
          badge: "Nothing to compare",
          title: "One of the lists is empty",
          why: "An item in both lists counts for the smaller one, so a list is also empty when both have the same items.",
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
          badge: "No vendor funding on record",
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
            { label: "A message that weeks didn't load", result: "retry" },
            { label: "Baskets says there are too many items", result: "too-many" },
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
          why: "Part of the 4 weeks is never shown as all of it, so those totals wait.",
          todo: ["Click Retry. Only what is missing is read again."],
        },
        {
          id: "too-many",
          tone: "warn",
          badge: "Over 2,000 items",
          title: "The two lists are too long for Baskets",
          why: "Baskets and Bought with take up to 2,000 items in the two lists together. The other tabs still work.",
          todo: ["Click Edit lists and untick items, or leave out a sub department."],
        },
        {
          id: "dash",
          tone: "ok",
          badge: "Nothing to work it out from",
          title: "There were no deal baskets, or no regular ones",
          why: "In Week by week, a week with no bars and a dash in its tooltip didn't load.",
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
      def: "The 28 days ending on the date you picked, and the 4 weeks before them. Figures are the last 4, and a change is against the prior 4. The report's header shows both, last 4 vs prior 4. Week labels are each week's first day.",
      anchor: "figures",
    },
    {
      term: "A's share",
      def: "List A's part of both lists' sales together. A list can be up and still lose share if the other grew more.",
      anchor: "figures",
    },
    {
      term: "Margin",
      def: "On the cost recorded with each sale, with no vendor funding on record. Sales with no usable cost are left out of it.",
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
      anchor: "cart-slides",
    },
    {
      term: "Small basket",
      def: "A basket of 1 to 3 items.",
      anchor: "each-cart",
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
