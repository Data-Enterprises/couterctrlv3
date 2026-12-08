// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { cartGroups } from "../utils";

// Interfaces
import type { BasketSums, StoreParts } from "../../interfaces";
import type { CartMeasure } from "../interfaces";

// Components
import CartColumns from "./CartColumns";
import CartStores from "./CartStores";

interface CartSlideProps {
  measure: CartMeasure;
  sums: BasketSums;
  /** Null when one store is showing. */
  stores: StoreParts[] | null;
}

/** One measure of the four sets of carts, then the same at every store of a group. */
const CartSlide = ({ measure, sums, stores }: CartSlideProps) => {
  const names = useSideNames();
  return (
    <>
      <CartColumns measure={measure} groups={cartGroups(sums, names)} />
      {stores && <CartStores measure={measure} stores={stores} />}
    </>
  );
};

export default CartSlide;
