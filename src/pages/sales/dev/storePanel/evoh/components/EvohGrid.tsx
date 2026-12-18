// Hooks
import { useState } from "react";
import { usePanelSize } from "../../hooks/usePanelSize";

// Utils
import { DAY_CARD } from "../../utils";
import { SLIDES } from "../utils";

// Interfaces
import type { EvohGridState } from "../interfaces";

// Components
import Carousel from "../../../../../../components-dev/Carousel";
import UpcContextMenu from "../../../../../../components-dev/UpcContextMenu";
import ItemPager from "../../components/ItemPager";
import EvohList from "./EvohList";
import GridFilters from "./GridFilters";

interface EvohGridProps {
  grid: EvohGridState;
}

/** The items, a slide for each way of looking at them, with the filters they
 *  share above and the open slide's pager below. Right-click an item for the
 *  app's UPC menu. */
const EvohGrid = ({ grid }: EvohGridProps) => {
  const { ref, narrow } = usePanelSize(760);
  const [menu, setMenu] = useState<{ x: number; y: number; upc: string } | null>(null);

  return (
    <div
      ref={ref}
      className={`h-full min-w-0 flex flex-col overflow-hidden text-content animate-windowIn motion-reduce:animate-none ${DAY_CARD}`}
    >
      <div className="flex-1 min-h-0">
        <Carousel
          bare
          fill
          helpAnchor="evoh-grid"
          at={grid.at}
          onAt={(i) => {
            if (i !== grid.at) grid.setPick(SLIDES[i].pick);
          }}
          above={<GridFilters grid={grid} />}
          slides={grid.slides.map((s, i) => ({
            label: narrow ? SLIDES[i].brief : s.label,
            count: s.rows.length,
            body: (
              <EvohList
                rows={s.page}
                sort={i === grid.at ? grid.sort : null}
                onSort={grid.onSort}
                openItem={i === grid.at ? grid.openItem : null}
                onToggle={grid.toggleItem}
                onMenu={setMenu}
                narrow={narrow}
              />
            ),
          }))}
        />
      </div>
      <ItemPager
        page={grid.page}
        pageSize={grid.pageSize}
        total={grid.shown.length}
        onPage={grid.setPage}
        onPageSize={grid.setPageSize}
      />
      {menu && (
        <UpcContextMenu
          x={menu.x}
          y={menu.y}
          upc={menu.upc}
          allUpcs={grid.shown.map((r) => r.code)}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  );
};

export default EvohGrid;
