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

interface EvohGridProps {
  grid: EvohGridState;
}

/** The items, a slide for each way of looking at them, with the open slide's
 *  pager below. Right-click an item to copy its UPC, or every UPC the filters
 *  leave, across all the pages. */
const EvohGrid = ({ grid }: EvohGridProps) => {
  const { ref, narrow } = usePanelSize(1000);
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
          slides={grid.slides.map((s, i) => ({
            label: narrow ? SLIDES[i].brief : s.label,
            count: s.rows.length,
            tabAction: grid.narrowed && (
              <button
                type="button"
                onClick={grid.clear}
                className="px-1.5 text-[12px] underline underline-offset-2 cc-muted-link"
              >
                Clear filters
              </button>
            ),
            body: (
              <EvohList
                grid={grid}
                rows={s.page}
                sort={i === grid.at ? grid.sort : null}
                openItem={i === grid.at ? grid.openItem : null}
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
