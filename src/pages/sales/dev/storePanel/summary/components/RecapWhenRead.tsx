// Interfaces
import type { ReactNode } from "react";
import type { PopupReadStatus } from "../../../interfaces";

// Components
import RecapStatCard from "./RecapStatCard";

interface RecapWhenReadProps {
  /** How the read this card draws from stands. */
  read: PopupReadStatus;
  title: string;
  short: boolean;
  /** The card's skeleton, drawn while its read is out. */
  waiting: ReactNode;
  children: ReactNode;
}

/**
 * One of Summary's cards, held until the read it draws from is in: its
 * skeleton while the read is out, the card once it lands, and a card that
 * says so if it failed. Each card waits on its own read only.
 */
const RecapWhenRead = ({
  read,
  title,
  short,
  waiting,
  children,
}: RecapWhenReadProps) =>
  read === "ready" ? (
    <>{children}</>
  ) : read === "error" ? (
    <RecapStatCard
      title={title}
      hero="—"
      heroSub="could not be read"
      short={short}
      rows={[]}
    />
  ) : (
    <>{waiting}</>
  );

export default RecapWhenRead;
