// Hooks
import { useState, useMemo } from "react";
import { useSearchScopeLabel } from "../../../../hooks/useSearchScopeLabel";

// Utils
import { fmtDate } from "./utils";

// Interfaces
import type {
  GroupedOrderCard,
  SelectedOrderKey,
} from "../../../../features/dev/devOrdersSlice";
import type { SelectFilterOption } from "../../../../components-dev/filters/interfaces";

// Components
import { ChevronRightIcon } from "@heroicons/react/20/solid";
import TextFilter from "../../../../components-dev/filters/TextFilter";
import SelectFilter from "../../../../components-dev/filters/SelectFilter";
import MobilePerfHeader from "../../../../components-dev/mobile/MobilePerfHeader";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";

interface OrdersAvailableScreenProps {
  cards: GroupedOrderCard[];
  selectedKey: SelectedOrderKey;
  loading: boolean;
  startDate: string;
  endDate: string;
  onSelectStore: (
    order_date: string,
    order_type: string,
    storeid: number,
    storenumber: string,
  ) => void;
  onSelectAllStores: (
    order_date: string,
    order_type: string,
    storeids: number[],
  ) => void;
  onOpenSearch: () => void;
}

/** The phone Orders first screen: orders found for the search, grouped by order type (tabs, collapsible in All)
 *  with a store filter, a date filter and per-store order counts. Tapping a store, or "Select all N stores",
 *  opens its orders. */
const OrdersAvailableScreen = ({
  cards,
  selectedKey,
  loading,
  startDate,
  endDate,
  onSelectStore,
  onSelectAllStores,
  onOpenSearch,
}: OrdersAvailableScreenProps) => {
  const [activeType, setActiveType] = useState("all");
  const [storeFilter, setStoreFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [openTypes, setOpenTypes] = useState<Set<string>>(new Set());
  // What was searched, not what came back — the same label the multi-store
  // Performance pages carry.
  const scopeLabel = useSearchScopeLabel();

  const toggleType = (type: string) =>
    setOpenTypes((prev) => {
      const s = new Set(prev);
      s.has(type) ? s.delete(type) : s.add(type);
      return s;
    });

  const isSelected = (
    order_date: string,
    order_type: string,
    storeid: number,
  ) =>
    selectedKey?.order_date === order_date &&
    selectedKey?.order_type === order_type &&
    !!selectedKey?.storeids.includes(storeid);

  const typeFiltered =
    activeType === "all"
      ? cards
      : cards.filter((c) => c.order_type === activeType);

  const dateOptions = useMemo<SelectFilterOption[]>(() => {
    const dates = new Set<string>();
    typeFiltered.forEach((c) =>
      c.dates.forEach((d) => dates.add(d.order_date)),
    );
    return Array.from(dates)
      .sort((a, b) => b.localeCompare(a))
      .map((d) => ({ value: d, label: fmtDate(d) }));
  }, [typeFiltered]);

  const visibleCards = useMemo(() => {
    return typeFiltered
      .map((card) => ({
        ...card,
        dates: card.dates
          .filter((dg) => !dateFilter || dg.order_date === dateFilter)
          .map((dg) => ({
            ...dg,
            stores: dg.stores.filter(
              (s) =>
                !storeFilter ||
                s.store_name.toLowerCase().includes(storeFilter.toLowerCase()),
            ),
          }))
          .filter((dg) => dg.stores.length > 0),
      }))
      .filter((card) => card.dates.length > 0);
  }, [typeFiltered, storeFilter, dateFilter]);

  const fmtRangePart = (mdy: string, withYear = false) => {
    const [m, d, y] = mdy.split("/");
    return withYear ? `${+m}/${+d}/${y}` : `${+m}/${+d}`;
  };
  const weekLabel = `${fmtRangePart(startDate)} – ${fmtRangePart(endDate, true)}`;

  // "Select all stores" shows once a specific type is active, regardless of the
  // date filter. With a date chosen it's scoped to that day (visibleCards is
  // already narrowed to it); with no date chosen it spans every date currently
  // visible, combined — OrdersMobile.tsx widens the fetch to the full search range.
  const allVisibleStoreIds = useMemo(() => {
    if (activeType === "all") return [];
    const ids = new Set<number>();
    visibleCards[0]?.dates.forEach((d) =>
      d.stores.forEach((s) => ids.add(s.storeid)),
    );
    return Array.from(ids);
  }, [visibleCards, activeType]);

  return (
    <div className="flex flex-col h-full">
      <MobilePerfHeader
        pageName="Orders"
        storeName={scopeLabel}
        dateRange={weekLabel}
        onSearch={onOpenSearch}
        helpPage="orders"
      />

      {/* Type tabs */}
      {cards.length > 0 && (
        <div className="flex border-b border-line_hair flex-shrink-0 bg-custom-white">
          <button
            onClick={() => {
              setActiveType("all");
              setDateFilter("");
              setOpenTypes(new Set());
            }}
            className={`text-[10px] font-semibold py-2 whitespace-nowrap border-b-2 transition-colors flex-1 text-center ${
              activeType === "all"
                ? "border-brand_navy text-brand_navy"
                : "border-transparent text-content"
            }`}
          >
            All
          </button>
          {cards.map((card) => (
            <button
              key={card.order_type}
              onClick={() => {
                setActiveType(card.order_type);
                setDateFilter("");
                setOpenTypes(new Set());
              }}
              className={`text-[10px] font-semibold py-2 whitespace-nowrap border-b-2 transition-colors flex-1 text-center ${
                activeType === card.order_type
                  ? "border-brand_navy text-brand_navy"
                  : "border-transparent text-content"
              }`}
            >
              {card.order_type}
            </button>
          ))}
        </div>
      )}

      {/* Filter bar */}
      {cards.length > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-line_hair bg-custom-white flex-shrink-0">
          <TextFilter
            value={storeFilter}
            onChange={setStoreFilter}
            placeholder="Filter by store…"
          />
          <SelectFilter
            options={dateOptions}
            value={dateFilter}
            onChange={setDateFilter}
            placeholder="All dates"
            className="w-[32%]"
          />
        </div>
      )}

      {allVisibleStoreIds.length > 1 && (
        <div className="px-3 py-2 border-b border-line_hair bg-custom-white flex-shrink-0">
          <button
            onClick={() =>
              onSelectAllStores(dateFilter, activeType, allVisibleStoreIds)
            }
            className="w-full text-[11px] font-medium py-2 rounded-md border border-brand_navy/20 text-brand_navy transition-colors"
          >
            Select all {allVisibleStoreIds.length} stores
          </button>
        </div>
      )}

      {/* List — pb-14 clears the fixed bottom tab bar. */}
      <div className="flex-1 overflow-y-auto thin-scrollbar pb-14">
        {loading && (
          <SkeletonRows label="Loading orders" rows={8} figures={2} />
        )}
        {!loading && cards.length === 0 && (
          <div className="flex items-center justify-center py-16 text-[12px] text-content">
            No orders found for this date range.
          </div>
        )}

        {visibleCards.map((card) => {
          const typeOpen =
            activeType !== "all" ||
            openTypes.has(card.order_type) ||
            !!dateFilter ||
            !!storeFilter;
          return (
            <div key={card.order_type} className="border-b border-line_hair">
              {/* Order type header — collapsible in All tab */}
              {activeType === "all" && (
                <button
                  onClick={() => toggleType(card.order_type)}
                  className="w-full flex items-center gap-2 bg-brand_navy/5 hover:bg-brand_navy/10 px-4 py-2.5 transition-colors"
                >
                  <ChevronRightIcon
                    className="w-3 h-3 text-brand_navy/95 flex-shrink-0 transition-transform"
                    style={{
                      transform: typeOpen ? "rotate(90deg)" : "rotate(0deg)",
                    }}
                  />
                  <span className="text-[11px] font-semibold text-brand_navy uppercase tracking-wide flex-1 text-left">
                    {card.order_type}
                  </span>
                  <span className="text-[10px] text-brand_navy">
                    {card.dates.reduce((n, d) => n + d.stores.length, 0)}
                  </span>
                </button>
              )}

              {/* Stores — flat list with date shown inline */}
              {typeOpen && (
                <div className="divide-y divide-line_hair">
                  {card.dates.flatMap((dateGroup) =>
                    dateGroup.stores.map((store) => {
                      const sel = isSelected(
                        dateGroup.order_date,
                        card.order_type,
                        store.storeid,
                      );
                      return (
                        <button
                          key={`${dateGroup.order_date}-${store.storeid}__${store.storenumber}`}
                          onClick={() =>
                            onSelectStore(
                              dateGroup.order_date,
                              card.order_type,
                              store.storeid,
                              store.storenumber,
                            )
                          }
                          style={
                            sel
                              ? {
                                  boxShadow:
                                    "inset 0 0 8px rgba(37,99,235,0.22)",
                                }
                              : undefined
                          }
                          className={`w-full flex items-center justify-between pl-6 pr-4 py-2.5 text-left transition-colors ${
                            sel ? "bg-custom-white" : "hover:bg-fill_soft"
                          }`}
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="text-[12px] font-medium text-content truncate">
                              {store.store_name}
                            </span>
                            <span className="text-[10px] text-content mt-px">
                              {fmtDate(dateGroup.order_date)}
                            </span>
                          </div>
                          <span className="text-[10px] text-content bg-fill_muted rounded-full px-2 py-0.5 flex-shrink-0 ml-2">
                            {store.frequency}{" "}
                            {store.frequency === 1 ? "order" : "orders"}
                          </span>
                        </button>
                      );
                    }),
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrdersAvailableScreen;
