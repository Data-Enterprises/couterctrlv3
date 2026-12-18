// Utils
import { PRIORITY_CLASS, TAG_SIZE, priorityLabel } from "../utils/ticketsUtils";

interface PriorityTagProps {
  priority: string;
  size: "head" | "row";
}

/** A ticket's priority as a tag; urgent in the critical colours. */
const PriorityTag = ({ priority, size }: PriorityTagProps) => (
  <span
    className={`${TAG_SIZE[size]} ${PRIORITY_CLASS[priority] ?? PRIORITY_CLASS.normal}`}
  >
    {priorityLabel(priority)}
  </span>
);

export default PriorityTag;
