/**
 * Item Comps' state, mounted at `state.dev.itemComps` and read only by
 * `pages/itemComps/dev`. Coming Soon: dev only, with no prod twin.
 */

// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type { CompSearch, CompWeeks } from "../../interfaces/itemComps";

interface DevItemCompsState {
  /** What was searched, kept apart from the search bar, which other pages move. */
  searched: CompSearch | null;
  weeks: CompWeeks;
}

const initialState: DevItemCompsState = {
  searched: null,
  weeks: 4,
};

const devItemCompsSlice = createSlice({
  name: "devItemComps",
  initialState,
  reducers: {
    /** A search: the page moves to the new store or group and date. */
    startComps: (state, action: PayloadAction<CompSearch>) => {
      state.searched = action.payload;
    },
    setCompWeeks: (state, action: PayloadAction<CompWeeks>) => {
      state.weeks = action.payload;
    },
  },
});

export const { startComps, setCompWeeks } = devItemCompsSlice.actions;
export default devItemCompsSlice.reducer;
