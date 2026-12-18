// Interfaces
import type { HelpContent } from "../helpTypes";

/** Help for the Help Desk: raising a ticket and following it, and for the desk, the queue, a ticket, Closed and Techs. */
export const HELP_DESK_HELP: HelpContent = {
  screen: "Help Desk",
  purpose:
    "Raise a support ticket and follow the conversation on it without leaving CounterCtrl.",

  guides: [
    {
      id: "raise",
      title: "Raise a ticket",
      desc: "Say what happened and where",
      steps: [
        {
          title: "Start one",
          pre: "Press",
          chip: "New ticket",
          post: "beside the search. The form opens in the middle of the page.",
          anchor: "new-ticket",
        },
        {
          title: "Say what is happening",
          pre: "Give it a short title, something like “Saturday sales missing for one store”, and under What happened? describe what you were doing when it went wrong. A category is optional.",
        },
        {
          title: "Say which stores",
          pre: "Tick the stores it is about, as many as it affects, or tick",
          chip: "Not about a store",
          post: "if it is about something else, like signing in. One or the other is needed to send it.",
          see: "If you have only one store, it is named for you.",
        },
        {
          title: "Say if it is stopping a store",
          pre: "Tick",
          chip: "This is stopping a store from working",
          post: "only when it is. That marks it urgent, and the desk keeps a view of urgent tickets.",
        },
        {
          title: "Send it",
          pre: "Press",
          chip: "Send ticket",
          post: ". You can attach screenshots on the way.",
          see: "The ticket opens, and it is in your list under Open.",
        },
      ],
      issues: [
        {
          q: "I was looking at a problem on another page",
          a: "Use Report an issue from the title bar instead. It raises the form over the page you are on, so you do not have to leave the evidence behind to describe it.",
        },
        {
          q: "I cannot find the store in the list",
          a: "The list offers the stores you have access to. If one is missing, that is an access question: raise a ticket about it and say which store.",
        },
        {
          q: "Who will see my ticket?",
          a: "You, the support desk, and the managers and owners assigned to the stores you ticked. A ticket not about a store reaches the managers and owners of your own stores if you are not a manager yourself; otherwise only the support desk sees it.",
        },
      ],
    },
    {
      id: "follow",
      title: "Follow a ticket",
      desc: "Your list, the thread and replying",
      steps: [
        {
          title: "Find it in your list",
          pre: "Open tickets are grouped: Needs your reply, In progress, With a tech and Waiting for a tech. The list opens on the first group with tickets in it; open the others as you need them.",
          anchor: "client-views",
        },
        {
          title: "Search",
          pre: "The box above the list finds a ticket by its number or words in it, and opens every group with a match.",
          anchor: "client-search",
        },
        {
          title: "Reply",
          pre: "Type at the foot of the thread and press",
          chip: "Reply",
          post: ".",
          anchor: "reply",
          see: "Your reply joins the thread and the desk is told.",
        },
        {
          title: "Follow up on a closed one",
          pre: "A closed ticket has no reply box. Press",
          chip: "New ticket about this",
          post: "to raise a new one that names it.",
        },
      ],
      issues: [
        {
          q: "A ticket is under Needs your reply",
          a: "Somebody on the desk has asked you something. Read the last message in the thread and reply.",
        },
        {
          q: "A ticket disappeared from my list",
          a: "Usually it was closed: switch to Closed to read it, since closing deletes nothing. If it is not there either, its stores changed, or yours did, and it is no longer one of the tickets you can see.",
        },
      ],
    },
    {
      id: "queue",
      title: "Work the queue",
      desc: "For the desk: views, groups and ages",
      steps: [
        {
          title: "Pick Queue, Closed or Techs",
          pre: "The switch in the header. Queue is the open work, Closed the finished tickets, Techs the roster.",
          anchor: "desk-sections",
        },
        {
          title: "Pick a view",
          pre: "All open, Mine, Unassigned, Urgent, or one company. On a narrower screen the views are a list above the tickets.",
          anchor: "saved-views",
        },
        {
          title: "Read the groups",
          pre: "Needs response is where the client wrote last on a ticket somebody has. Then Unassigned, In progress and Waiting on the customer, newest first. An age in Needs response turns amber at a day and red at three.",
          anchor: "queue-groups",
        },
        {
          title: "Search and narrow",
          pre: "Search by ticket number, title, company or store. The filter button beside it narrows by status, priority and store.",
          anchor: "queue-search",
        },
      ],
      issues: [
        {
          q: "A ticket is in Needs response but I answered it",
          a: "Needs response follows the last public message. An internal note does not count as an answer to the client.",
        },
      ],
    },
    {
      id: "ticket",
      title: "Work a ticket",
      desc: "For the desk: take it, reply, scope and close",
      steps: [
        {
          title: "Take it",
          pre: "Press",
          chip: "Take it",
          post: "or pick a tech. The status picker beside it moves it along.",
          anchor: "ticket-manage",
        },
        {
          title: "Reply or leave a note",
          pre: "Tick",
          chip: "Internal note",
          post: "before posting. Only you see the note; no client and no other tech.",
          anchor: "reply",
          see: "The note sits in your thread marked as internal.",
        },
        {
          title: "Check the scope",
          pre: "The Scope tab lists the ticket's stores by company. The stores decide which managers see it.",
          anchor: "ticket-tabs",
        },
        {
          title: "Change the scope",
          pre: "Remove a store with its X, and Undo puts it back. Or press",
          chip: "Edit scope",
          post: ", tick stores company by company and press Save scope. Leaving with unsaved changes asks first.",
          anchor: "scope",
        },
        {
          title: "Close it",
          pre: "Pick Closed in the status picker and say what was done and what kind of fix it was.",
          anchor: "ticket-manage",
          see: "What was done posts to the thread, so the client reads it.",
        },
        {
          title: "Reopen it",
          pre: "On a closed ticket press",
          chip: "Reopen",
          post: ", or write a reply and press Reopen and send. An internal note leaves it closed.",
          anchor: "ticket-manage",
        },
      ],
      issues: [
        {
          q: "I posted a note and the client can see it",
          a: "The tick has to be set before sending; it is not retroactive. Raise it with whoever runs the desk if something sensitive went out.",
        },
        {
          q: "Reopen and send reopened the ticket but my reply is still in the box",
          a: "The reply did not post. The ticket stays open; press Reply to send it again.",
        },
      ],
    },
    {
      id: "techs",
      title: "Look after the techs",
      desc: "The roster, a tech's tickets, adding one",
      steps: [
        {
          title: "Find a tech",
          pre: "Techs lists everyone on the desk and how many tickets each holds. Search by name, username or code.",
          anchor: "techs-list",
        },
        {
          title: "Hand their tickets on",
          pre: "Pick a tech to see what they hold. Reassign moves one ticket; Reassign all moves the lot.",
          see: "Any ticket that did not move is named above the list.",
        },
        {
          title: "Take one off the desk",
          pre: "Untick",
          chip: "Can take tickets",
          post: "and press Save. Reassign what they hold first, or it stays with them.",
        },
        {
          title: "Add one",
          pre: "The + in the header opens Add a tech.",
        },
      ],
      issues: [
        {
          q: "I cannot change a tech",
          a: "Changing the roster is a programmer's job. Everyone else on the desk can read it.",
        },
      ],
    },
  ],

  fixes: [
    {
      id: "nothing-happening",
      title: "Nothing is happening on my ticket",
      questions: [
        {
          id: "q-group",
          title: "Which group is it in?",
          options: [
            { label: "Needs your reply", result: "r-waiting" },
            { label: "In progress", result: "r-in-progress" },
            { label: "With a tech", result: "r-with-tech" },
            { label: "Waiting for a tech", next: "q-urgent" },
            { label: "Closed", result: "r-closed" },
          ],
        },
        {
          id: "q-urgent",
          title: "Did you say it is stopping a store?",
          options: [
            { label: "Yes", result: "r-urgent" },
            { label: "No", result: "r-normal" },
          ],
        },
      ],
      results: [
        {
          id: "r-waiting",
          badge: "With you",
          tone: "warn",
          title: "It is waiting on your answer",
          why: "Somebody on the desk has asked you something. Until it is answered nobody can act on it.",
          todo: ["Read the last message in the thread.", "Reply at the foot of the thread."],
        },
        {
          id: "r-in-progress",
          badge: "Being worked",
          tone: "ok",
          title: "Somebody is working on it",
          why: "In progress means a tech has it in hand. The thread is where any update will appear.",
          todo: [
            "Add anything new to the thread rather than raising a second ticket; two tickets about one problem slow it down.",
          ],
        },
        {
          id: "r-with-tech",
          badge: "Taken",
          tone: "ok",
          title: "A tech has it",
          why: "It has somebody's name on it and is in their queue.",
          todo: ["If something has changed, say so in the thread."],
        },
        {
          id: "r-closed",
          badge: "Finished",
          tone: "ok",
          title: "It was closed",
          why: "Closed tickets stay readable under Closed. Nothing is deleted.",
          todo: ["If the problem came back, press New ticket about this on it."],
        },
        {
          id: "r-urgent",
          badge: "Chase it",
          tone: "bad",
          title: "Urgent should not sit",
          why: "The desk keeps a view of urgent tickets, so one that has not moved is worth raising directly.",
          todo: [
            "Add a reply saying it is still stopping work.",
            "If it is stopping trade, call it in rather than waiting on the thread.",
          ],
        },
        {
          id: "r-normal",
          badge: "In the queue",
          tone: "ok",
          title: "It is waiting its turn",
          why: "The desk works through the open tickets, urgent ones first.",
          todo: ["If it has become more urgent, say so in the thread."],
        },
      ],
    },
  ],

  terms: [
    {
      term: "Open",
      def: "Raised and not finished. A client sees it under Open; the desk under Queue.",
      anchor: "client-views",
    },
    {
      term: "In progress",
      def: "A tech has it and is working on it.",
    },
    {
      term: "Waiting",
      def: "Back with the client. A question has been asked and the answer has not come yet.",
    },
    {
      term: "Closed",
      def: "Finished. Still readable under Closed; closing deletes nothing.",
    },
    {
      term: "Needs response",
      def: "On the desk: the client wrote last on a ticket somebody has.",
      anchor: "queue-groups",
    },
    {
      term: "Unassigned",
      def: "In the queue with nobody's name on it. The group that needs somebody to take it.",
      anchor: "queue-groups",
    },
    {
      term: "Urgent",
      def: "Stopping a store from working. The desk keeps a view of these.",
    },
    {
      term: "Scope",
      def: "The stores a ticket is about. They decide which managers see it.",
      anchor: "ticket-tabs",
    },
    {
      term: "Internal note",
      def: "A note on the ticket that only its writer sees. The tick has to be set before posting; it is not retroactive.",
      anchor: "reply",
    },
    {
      term: "Internal ticket",
      def: "A whole ticket only DCR can see, such as a missing data report. The form starts with Internal ticked for a ticket tech or a programmer; untick it for a ticket the client should see.",
    },
    {
      term: "Not about a store",
      def: "A ticket about something other than a store, like signing in or setting up a user. The managers and owners of the stores of whoever raised it see it, if they are not a manager themselves; otherwise only support does.",
    },
    {
      term: "Report an issue",
      def: "The shortcut in the title bar. It raises the ticket form over the page you are on, so you can describe a problem while still looking at it.",
    },
  ],
};
