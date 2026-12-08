// Hooks
import type { ReactNode } from "react";
import { useItemCompsCtx } from "../hooks";
import { useCartSums, useTooManyCodes } from "../hooks/carts";
import { useWeekLoad } from "../hooks/report";

// Redux
import { retryCarts } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { cartCount, cartNotice, tooManyText } from "../utils/carts";
import { WEEKS } from "../utils/weeks";

// Interfaces
import type { CartLoad } from "../interfaces";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";

interface CartGateProps {
  /** What the tab needs: the baskets, or what else was in them. */
  load: CartLoad;
  children: ReactNode;
}

/** Holds back Baskets and Bought with until every one of the report's own weeks is in, and says what didn't load. */
const CartGate = ({ load, children }: CartGateProps) => {
  const { dispatch } = useItemCompsCtx();
  const sales = useWeekLoad().state;
  const sums = useCartSums();
  const over = useTooManyCodes();
  const notice = over ? null : cartNotice(load.state, sales);
  const { now } = load.state;

  const empty = over
    ? { title: "Too many items", description: tooManyText(over) }
    : sales.now === "failed"
      ? {
          title: "No baskets yet",
          description: "Retry the weeks that didn't load",
        }
      : now === "in" && !cartCount(sums.now)
        ? {
            title: "No baskets",
            description: "No basket held either list in these weeks",
          }
        : null;

  return (
    <div className="cc-scroll flex flex-col">
      {notice && (
        <div
          role="status"
          className="m-4 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0"
        >
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            onClick={() => dispatch(retryCarts())}
            className="underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
      {empty ? (
        <div className="flex-1 min-h-0 p-4">
          <EmptyPrompt {...empty} />
        </div>
      ) : now === "in" ? (
        children
      ) : (
        now === "loading" && (
          <SkeletonRows
            label="Loading baskets"
            progress={
              sales.now === "in"
                ? `Loading baskets: ${load.held} of ${WEEKS} weeks in`
                : undefined
            }
            rows={8}
            figures={4}
          />
        )
      )}
    </div>
  );
};

export default CartGate;
