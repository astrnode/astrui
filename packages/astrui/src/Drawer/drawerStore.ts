import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultDrawerState, type DrawerState } from "./DrawerContext.js";

export type DrawerStore = {
  drawer: DrawerState;
  setDrawer: (update: Partial<DrawerState>) => void;
  resetDrawer: () => void;
};

function mergeDrawerState(
  drawer: DrawerState,
  update?: Partial<DrawerState>,
): DrawerState {
  return {
    side:
      update?.side === "left" || update?.side === "right"
        ? update.side
        : drawer.side,
    mode:
      update?.mode === "inline" || update?.mode === "overlay"
        ? update.mode
        : drawer.mode,
    expanded:
      typeof update?.expanded === "boolean" ? update.expanded : drawer.expanded,
    hidden: typeof update?.hidden === "boolean" ? update.hidden : drawer.hidden,
  };
}

export function createDrawerStore(
  storageKey: string,
  initialState?: Partial<DrawerState>,
) {
  const initialDrawer = mergeDrawerState(defaultDrawerState, initialState);

  return create<DrawerStore>()(
    persist(
      (set) => ({
        drawer: initialDrawer,
        setDrawer: (update) =>
          set(({ drawer }) => ({ drawer: mergeDrawerState(drawer, update) })),
        resetDrawer: () => set({ drawer: initialDrawer }),
      }),
      {
        name: storageKey,
        partialize: ({ drawer }) => drawer,
        merge: (saved, state) => ({
          ...state,
          drawer: mergeDrawerState(
            state.drawer,
            saved as Partial<DrawerState> | undefined,
          ),
        }),
      },
    ),
  );
}
