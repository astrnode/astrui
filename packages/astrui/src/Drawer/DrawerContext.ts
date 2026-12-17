import { createContext, useContext } from "react";

export type DrawerState = {
  side: "left" | "right";
  mode: "inline" | "overlay";
  expanded: boolean;
  hidden: boolean;
};

export const defaultDrawerState: DrawerState = {
  side: "left",
  mode: "inline",
  expanded: true,
  hidden: false,
};

export const DrawerContext = createContext<Readonly<DrawerState> | null>(null);

export function useDrawer() {
  const drawer = useContext(DrawerContext);
  if (!drawer) {
    throw new Error("useDrawer must be used within a Drawer");
  }
  return drawer;
}
