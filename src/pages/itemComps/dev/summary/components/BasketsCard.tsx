// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import {
  useAlongItems,
  useAlongLoad,
  useCartLoad,
  useCartSums,
  useTooManyCodes,
} from "../../hooks/carts";
import { useWeekLoad } from "../../hooks/report";

// Redux
import { retryCarts } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { cartCount, tooManyText } from "../../utils/carts";
import { WEEKS } from "../../utils/weeks";
import { basketsCard } from "../utils";

// Components
import StatCard from "./StatCard";

/** Baskets' answer, with Bought with's under it: the average basket each list is in. The last line follows once Bought with is in. */
const BasketsCard = () => {
  const { dispatch } = useItemCompsCtx();
  const { state, held } = useCartLoad();
  const along = useAlongLoad().state.now;
  const sums = useCartSums();
  const items = useAlongItems();
  const over = useTooManyCodes();
  const waiting = useWeekLoad().state.now === "loading";
  const figures = useMemo(
    () =>
      state.now === "in" ? basketsCard(sums, items, state.prior, along) : null,
    [state, sums, items, along],
  );
  const card = { title: "Baskets", tab: "baskets" as const, figures };

  if (over)
    return (
      <StatCard {...card}>
        <p>{tooManyText(over)}</p>
      </StatCard>
    );
  if (state.now === "failed")
    return (
      <StatCard {...card}>
        <p>Some of the basket weeks didn't load.</p>
        <button
          type="button"
          onClick={() => dispatch(retryCarts())}
          className="cc-btn-outline text-[12px]"
        >
          Retry
        </button>
      </StatCard>
    );
  if (figures && !cartCount(sums.now))
    return (
      <StatCard {...card}>
        <p>No basket held either list.</p>
      </StatCard>
    );
  return (
    <StatCard
      {...card}
      note={
        figures || waiting ? "average basket" : `${held} of ${WEEKS} weeks in`
      }
    />
  );
};

export default BasketsCard;
