// Hooks
import { useMemo, useRef, useState } from "react";
import { useFollowThread, usePolling, useTicketsCtx } from "../../hooks";

// Redux
import { openFollowUp } from "../../../../../features/dev/devTicketsSlice";

// Utils
import { attachmentProblem } from "../../utils/ticketsUtils";
import { clientThread, sentFrom } from "../utils";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";
import TicketHeader from "../../components/TicketHeader";
import Thread from "../../components/conversation/Thread";
import Composer from "../../components/conversation/Composer";
import ClientFacts from "./ClientFacts";
import SentFrom from "./SentFrom";
import ClosedBar from "./ClosedBar";

/** The middle panel for a client: the open ticket (header, facts, Sent from, thread, reply box or closed bar), or an empty prompt. It checks the open ticket every five seconds. */
const ClientTicket = () => {
  const ctx = useTicketsCtx();
  const [draft, setDraft] = useState<string>("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [filesOpen, setFilesOpen] = useState<boolean>(false);
  const picker = useRef<HTMLInputElement>(null);
  const { thread, wasAtBottom } = useFollowThread(ctx.comments.length);
  usePolling(ctx.poll, 5000, ctx.selectedId !== null);

  const ticket = ctx.detail;
  const comments = useMemo(
    () => (ticket ? clientThread(ctx.comments, ticket.description) : []),
    [ctx.comments, ticket],
  );

  // Opening a ticket: its header and thread as bars, where they will land.
  if (!ticket && ctx.detailLoading) {
    return (
      <div
        aria-busy="true"
        className="cc-panel min-h-0 min-w-0 max-w-[880px] flex-1 gap-3 p-5 shadow-lg"
      >
        <SkeletonStatus label="Opening the ticket" />
        <Bar w="55%" h={18} />
        <Bar w="35%" h={10} />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-1.5 pt-3">
            <Bar w="30%" h={10} />
            <Bar h={48} />
          </div>
        ))}
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-0 min-w-0 max-w-[880px] flex-1">
        <EmptyPrompt title="Pick a ticket" />
      </div>
    );
  }

  const send = () => {
    ctx.reply(draft, false);
    setDraft("");
  };

  const chooseFile = (file: File | undefined) => {
    if (!file) return;
    const problem = attachmentProblem(file, ctx.lookups?.attachments);
    setFileError(problem);
    if (!problem) ctx.attach(file);
  };

  return (
    <section className="cc-panel min-h-0 min-w-0 max-w-[880px] flex-1 shadow-lg">
      <TicketHeader ticket={ticket} />
      <ClientFacts ticket={ticket} userid={ctx.userid} />
      <SentFrom items={sentFrom(ticket.description)} />
      <Thread
        thread={thread}
        wasAtBottom={wasAtBottom}
        attachments={ctx.attachments}
        comments={comments}
        userid={ctx.userid}
        detailLoading={ctx.detailLoading}
        openAttachment={ctx.openAttachment}
        filesOpen={filesOpen}
        setFilesOpen={setFilesOpen}
      />
      {/* Clients never reopen: a closed ticket has no reply box. */}
      {ticket.status === "closed" ? (
        <ClosedBar
          ticket={ticket}
          onFollowUp={() => ctx.dispatch(openFollowUp(ticket.id))}
        />
      ) : (
        <Composer
          draft={draft}
          setDraft={setDraft}
          isTech={false}
          canManage={false}
          internal={false}
          setInternal={() => undefined}
          fileError={fileError}
          picker={picker}
          chooseFile={chooseFile}
          working={ctx.working}
          send={send}
        />
      )}
    </section>
  );
};

export default ClientTicket;
