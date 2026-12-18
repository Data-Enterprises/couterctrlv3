// Components
import Bar from "./Bar";

interface PhoneCardSkeletonProps {
  /** The big figure a scope card leads with. */
  hero?: boolean;
}

/**
 * A phone card on its way: its name and figure, then its paired bars, in the
 * card's own box.
 */
const PhoneCardSkeleton = ({ hero = false }: PhoneCardSkeletonProps) => (
  <section aria-busy="true" className="cc-card-phone flex flex-col gap-2 px-4 py-3.5">
    <div className="flex items-center justify-between gap-3">
      <Bar w="55%" h={13} />
      <Bar w="56px" h={13} />
    </div>
    {hero && <Bar w="40%" h={30} />}
    <Bar h={8} />
    <Bar w="80%" h={8} />
  </section>
);

export default PhoneCardSkeleton;
