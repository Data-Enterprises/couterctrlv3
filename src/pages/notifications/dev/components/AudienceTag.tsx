// Utils
import { AUDIENCE_LABEL, AUDIENCE_TAG } from "../utils";

// Interfaces
import type { Audience } from "../../../../interfaces/notifications";

interface AudienceTagProps {
  audience: Audience;
}

/** Which version of the email something sends: Developer or Customer. */
const AudienceTag = ({ audience }: AudienceTagProps) => (
  <span className={`cc-tag text-[10px] uppercase ${AUDIENCE_TAG[audience]}`}>
    {AUDIENCE_LABEL[audience]}
  </span>
);

export default AudienceTag;
