import { component, example } from "./types";

export const layout = [
  component(
    "drawer",
    "Drawer",
    "Place a panel on either side of a workspace. It can take up space in the layout or sit above it.",
    [
      example(
        "layout",
        "Drawer playground",
        `<DrawerPlayground>
  <Drawer
    as="aside"
    aria-label="Workspace navigation"
    expandedWidth="min(13rem, 68%)"
    retractedWidth={52}
  />
</DrawerPlayground>`,
        "Use the controls to change the drawer’s position, layout, width, and visibility. Reload to see your settings restored. The navigation reads useDrawer to show initials or full labels.",
      ),
      example(
        "multiple-drawers",
        "Three drawers in one layout",
        `<MultiDrawerPlayground
  leftDrawer={<Drawer as="aside" aria-label="Project navigation" expandedWidth="min(8.5rem, 28%)" />}
  rightDrawer={<Drawer as="aside" aria-label="Project details" expandedWidth="min(8.5rem, 28%)" />}
  overlayDrawer={<Drawer as="aside" aria-label="Workspace tools" expandedWidth="min(9rem, 80%)" />}
/>`,
        "The left and right drawers take up space beside the workspace. The overlay opens above the right drawer at the layout’s edge. Give each drawer a different state, then reload to see all three restored from their own storage keys.",
      ),
      example(
        "props",
        "Configure with props",
        `<div className="preview-drawer-layout" style={{ width: "100%" }}>
  <div className="preview-drawer-workspace">
    <strong>Project overview</strong>
    <p>Review the project brief and release plan.</p>
  </div>
  <Drawer as="aside" aria-label="Workspace tools" side="right" mode="overlay" expanded={false}>
    <div className="preview-drawer-navigation">
      <span>Docs</span>
      <span>Tools</span>
    </div>
  </Drawer>
</div>`,
        "Edit side or mode to move the drawer. Set expanded to true for full width or add hidden to remove the drawer from view.",
      ),
    ],
    "Drawer, useDrawer, createDrawerStore",
    ["right-side-drawer", "right-side-drawer-expander"],
  ),
];
