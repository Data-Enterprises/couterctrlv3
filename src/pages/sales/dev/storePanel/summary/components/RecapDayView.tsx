// Utils
import { bothRead } from "../utils";

// Interfaces
import type { PopupReadStatus } from "../../../interfaces";
import type {
  DayMixState,
  RecapDay,
  RecapMoney,
  WeekExceptionsState,
} from "../interfaces/index";

// Components
import RecapBasketsCard from "./RecapBasketsCard";
import RecapExceptionsCard from "./RecapExceptionsCard";
import RecapLayout from "./RecapLayout";
import RecapMoneyCard from "./RecapMoneyCard";
import RecapPriceMix from "./RecapPriceMix";
import RecapShapeCard from "./RecapShapeCard";
import RecapShapeSkeleton from "./RecapShapeSkeleton";
import RecapStatSkeleton from "./RecapStatSkeleton";
import RecapWhenRead from "./RecapWhenRead";

interface RecapDayViewProps {
  /** The period's figures: one day's, or the week's combined. */
  day: RecapDay;
  /** The day, or the week's seven. */
  dates: string[];
  /** "on Thu Oct 30" or "across the week", for spoken labels. */
  period: string;
  money: RecapMoney;
  mix: DayMixState;
  exceptions: WeekExceptionsState;
  /** This week's subs for the store: Money and Baskets wait on them. */
  subsRead: PopupReadStatus;
  /** This week's hours for the store: Baskets and Hourly wait on them. */
  hoursRead: PopupReadStatus;
  withPounds: boolean;
  narrow: boolean;
  short: boolean;
  itemsTip: string;
  onViewItems: () => void;
}

/**
 * Summary for one period: the week (board 16), or a day picked from its day
 * card (board 15). The same cards in the same places either way, so a day
 * card is a filter on one view rather than a door to another.
 *
 * No heading: the highlighted day card already says which period, and Money
 * gives its net sales. Each card fills in when its own read lands.
 */
const RecapDayView = ({
  day,
  dates,
  period,
  money: m,
  mix,
  exceptions,
  subsRead,
  hoursRead,
  withPounds,
  narrow,
  short,
  itemsTip,
  onViewItems,
}: RecapDayViewProps) => (
  <RecapLayout
    narrow={narrow}
    short={short}
    money={
      <RecapWhenRead
        read={subsRead}
        title="Money"
        short={short}
        waiting={
          <RecapStatSkeleton title="Money" rows={2} short={short}>
            <RecapPriceMix state={{ status: "loading" }} short={short} />
          </RecapStatSkeleton>
        }
      >
        <RecapMoneyCard money={m} mix={mix} short={short} />
      </RecapWhenRead>
    }
    baskets={
      <RecapWhenRead
        read={bothRead(subsRead, hoursRead)}
        title="Baskets"
        short={short}
        waiting={<RecapStatSkeleton title="Baskets" rows={3} short={short} />}
      >
        <RecapBasketsCard
          day={day}
          mix={mix}
          withPounds={withPounds}
          short={short}
          itemsTip={itemsTip}
          onViewItems={onViewItems}
        />
      </RecapWhenRead>
    }
    exceptions={
      <RecapExceptionsCard dates={dates} state={exceptions} short={short} />
    }
    hourly={
      <RecapWhenRead
        read={hoursRead}
        title="Hourly"
        short={short}
        waiting={<RecapShapeSkeleton narrow={narrow} short={short} />}
      >
        <RecapShapeCard
          day={day}
          period={period}
          narrow={narrow}
          short={short}
        />
      </RecapWhenRead>
    }
  />
);

export default RecapDayView;
