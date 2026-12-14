// Interfaces
import type {
  TicketAttachment,
  TicketComment,
} from "../../../../../api/tickets";
import type { Dispatch, RefObject, SetStateAction } from "react";

// Components
import CommentBubble from "./CommentBubble";
import FilesStrip from "./FilesStrip";

interface ThreadProps {
  thread: RefObject<HTMLDivElement | null>;
  wasAtBottom: RefObject<boolean>;
  attachments: TicketAttachment[];
  comments: TicketComment[];
  userid: number;
  detailLoading: boolean;
  openAttachment: (attachmentId: number) => void;
  filesOpen: boolean;
  setFilesOpen: Dispatch<SetStateAction<boolean>>;
}

/** A ticket's conversation: the comment bubbles, scrolled and tracked for "at bottom", with a collapsible Files bar listing the attachments. */
const Thread = ({
  thread,
  wasAtBottom,
  attachments,
  comments,
  userid,
  detailLoading,
  openAttachment,
  filesOpen,
  setFilesOpen,
}: ThreadProps) => {
  return (
    <div className="relative flex-1 min-h-0">
      <div
        ref={thread}
        onScroll={(e) => {
          const box = e.currentTarget;
          wasAtBottom.current =
            box.scrollHeight - box.scrollTop - box.clientHeight < 80;
        }}
        // Leaves room for the collapsed Files bar, so it never covers the newest message.
        className={`h-full overflow-y-auto thin-scrollbar px-4 pt-3 flex flex-col gap-3 ${
          attachments.length > 0 ? "pb-14" : "pb-3"
        }`}
      >
        {comments.map((comment) => (
          <CommentBubble
            key={comment.id}
            comment={comment}
            mine={comment.userid === userid}
          />
        ))}

        {comments.length === 0 && !detailLoading && (
          <p className="text-[12.5px] text-content/95">
            Nothing in the thread yet.
          </p>
        )}
      </div>

      {attachments.length > 0 && (
        <FilesStrip
          attachments={attachments}
          openAttachment={openAttachment}
          filesOpen={filesOpen}
          setFilesOpen={setFilesOpen}
        />
      )}
    </div>
  );
};

export default Thread;
