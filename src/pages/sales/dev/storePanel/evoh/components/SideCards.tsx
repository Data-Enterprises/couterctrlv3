// Utils
import { DAY_CARD } from "../../utils";

// Interfaces
import type { EvohAverages, EvohBand, EvohPick } from "../interfaces";

// Components
import Carousel from "../../../../../../components-dev/Carousel";
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";
import Averages from "./Averages";
import SellThrough from "./SellThrough";

interface SideCardsProps {
  /** Null while they are on their way. */
  averages: EvohAverages | null;
  bands: EvohBand[] | null;
  pick: EvohPick;
  onPick: (pick: EvohPick) => void;
  /** Closer rows, for a short panel. */
  short: boolean;
}

/** The averages for what the grid shows, and its items by sell-through. */
const SideCards = ({ averages, bands, pick, onPick, short }: SideCardsProps) => (
  <div className={`flex-1 ${short ? "min-h-[180px]" : "min-h-[300px]"} min-w-0 overflow-hidden ${DAY_CARD}`}>
    <Carousel
      bare
      fill
      helpAnchor="evoh-side"
      slides={[
        {
          label: "Averages",
          body: averages ? (
            <Averages averages={averages} short={short} />
          ) : (
            <SkeletonRows rows={short ? 5 : 4} figures={1} height={short ? 21 : 56} />
          ),
        },
        {
          label: "Sell-through",
          body: bands ? (
            <SellThrough bands={bands} pick={pick} onPick={onPick} short={short} />
          ) : (
            <SkeletonRows rows={5} figures={1} height={short ? 24 : 44} />
          ),
        },
      ]}
    />
  </div>
);

export default SideCards;
