import { component, example } from "./types";

export const overlays = [
  component(
    "tooltip",
    "Tooltip",
    "Reveal a short label when a control is hovered or focused.",
    [
      example(
        "placements",
        "Placements",
        `<>
  <Tooltip title="Shown above" placement="top" inline><Button>Hover or focus</Button></Tooltip>
  <Tooltip title="Shown below" placement="bottom" inline><Button variant="outlined">Below</Button></Tooltip>
</>`,
      ),
      example(
        "disabled",
        "Disabled tooltip",
        `<Tooltip title="Hidden hint" disabled inline><Button variant="text">Tooltip disabled</Button></Tooltip>`,
      ),
    ],
  ),
  component(
    "menu",
    "Menu",
    "Anchor a list of actions to the control that opens it.",
    [
      example(
        "actions",
        "Action menu",
        `<DemoTrigger label="Open menu" anchored>
  <Menu>
    <MenuItem role="menuitem" compact>Edit</MenuItem>
    <MenuItem role="menuitem" selected compact>Duplicate</MenuItem>
    <MenuItem role="menuitem" disabled compact>Archive</MenuItem>
  </Menu>
</DemoTrigger>`,
      ),
    ],
    "Menu",
    ["menus-and-modals"],
  ),
  component(
    "menu-item",
    "MenuItem",
    "Render clickable options, with trailing information when needed.",
    [
      example(
        "states",
        "Default, selected, and disabled",
        `<div className="preview-stack" style={{ width: 250 }}>
  <MenuItem>Grid view<MenuItemInfo>G</MenuItemInfo></MenuItem>
  <MenuItem selected>List view</MenuItem>
  <MenuItem disabled>Unavailable</MenuItem>
</div>`,
      ),
      example(
        "row",
        "Row with a secondary action",
        `<MenuItemRow compact>
  Project Atlas
  <MenuItemOptions show><Button size="icon" variant="text" aria-label="More options"><span aria-hidden="true">⋮</span></Button></MenuItemOptions>
</MenuItemRow>`,
      ),
    ],
    "MenuItem, MenuItemInfo, MenuItemOptions, MenuItemRow",
  ),
  component(
    "menu-layer",
    "MenuLayer",
    "Coordinate focus and dismissal across nested overlays.",
    [
      example(
        "nested",
        "Menu with a nested modal",
        `<DemoTrigger label="Open menu" anchored>
  <Menu>
    <MenuItem compact>Recent items</MenuItem>
    <DemoTrigger label="Open modal">
      <Modal aria-label="Nested modal"><span>Press Escape to return to the menu.</span></Modal>
    </DemoTrigger>
  </Menu>
</DemoTrigger>`,
      ),
    ],
    "MenuLayer, MenuLayerProvider, useMenuLayer",
  ),
  component(
    "modal",
    "Modal",
    "Use a focused surface for a short dialog or task.",
    [
      example(
        "dialog",
        "Dialog",
        `<DemoTrigger label="Open dialog">
  <Modal aria-label="Example dialog" className="preview-dialog">
    <strong>Example dialog</strong>
    <p>Press Escape or click the backdrop to close.</p>
  </Modal>
</DemoTrigger>`,
      ),
    ],
  ),
  component("popover", "Popover", "Show a small surface next to an anchor.", [
    example(
      "placements",
      "End and start placements",
      `<>
  <DemoTrigger label="Bottom end" anchored>
    <Popover placement="bottom-end" aria-label="Bottom end">Quick actions</Popover>
  </DemoTrigger>
  <DemoTrigger label="Right start" anchored>
    <Popover placement="right-start" aria-label="Right start">Item info</Popover>
  </DemoTrigger>
</>`,
    ),
  ]),
  component(
    "confirmation-modal",
    "ConfirmationModal",
    "Confirm an action and show pending or error feedback for asynchronous work.",
    [
      example(
        "actions",
        "Confirm and delete",
        `<>
  <DemoTrigger label="Confirm">
    <ConfirmationModal title="Apply changes?" onConfirm={choose}>The current preferences will be saved.</ConfirmationModal>
  </DemoTrigger>
  <DemoTrigger label="Delete">
    <ConfirmationModal title="Delete draft?" type="delete" onConfirm={choose}>Remove the example draft.</ConfirmationModal>
  </DemoTrigger>
</>`,
      ),
      example(
        "confirmation",
        "Async confirmation",
        `<DemoTrigger label="Save draft">
  <ConfirmationModal title="Save draft?" confirmLabel="Save" onConfirm={complete}>Save the example draft.</ConfirmationModal>
</DemoTrigger>`,
      ),
    ],
    "ConfirmationModal",
    ["confirmation", "confirmation-dialog"],
  ),
  component(
    "notification",
    "Notification",
    "Show a message and provide an optional follow-up action.",
    [
      example(
        "status",
        "Status message",
        `<DemoAction event="onAction" message="Changes restored.">
  <Notification title="Changes saved" actionLabel="Undo">The draft is up to date.</Notification>
</DemoAction>`,
      ),
      example(
        "urgent",
        "Urgent message",
        `<Notification title="Connection lost" urgent>Reconnect to continue syncing.</Notification>`,
      ),
    ],
    "Notification",
    ["feedback"],
  ),
  component(
    "spinner",
    "Spinner",
    "Show indeterminate progress at a size and color suited to its context.",
    [
      example(
        "sizes",
        "Sizes and colors",
        `<>
  <Spinner size="xs" label="Loading" />
  <Spinner size="md" color="accent" />
  <Spinner size={36} color="#8b5cf6" trackColor="var(--color-surface-border)" />
</>`,
      ),
      example(
        "inline",
        "Inline progress",
        `<Button disabled><Spinner data-icon="inline-start" /> Saving…</Button>`,
      ),
    ],
    "Spinner",
    ["loading", "moon-loader"],
  ),
  component(
    "loading-overlay",
    "LoadingOverlay",
    "Temporarily block an interaction with a loading status.",
    [
      example(
        "loading",
        "Active overlay",
        `<DemoLoading label="Show loading">
  <LoadingOverlay label="Loading your workspace…" />
</DemoLoading>`,
      ),
    ],
  ),
  component(
    "hint-ring",
    "HintRing",
    "Draw attention to the control that an instructional hint refers to.",
    [
      example(
        "states",
        "Active and inactive",
        `<>
  <HintRing active><Button variant="outlined">Highlighted</Button></HintRing>
  <HintRing active={false}><Button variant="outlined">Inactive</Button></HintRing>
</>`,
      ),
    ],
  ),
  component(
    "hint-popover",
    "HintPopover",
    "Offer short guidance beside the relevant control.",
    [
      example(
        "hint",
        "Anchored guidance",
        `<DemoTrigger label="Show hint" anchored>
  <HintPopover title="Quick search" progress="Step 1 of 2">Type a component name to find examples.</HintPopover>
</DemoTrigger>`,
      ),
    ],
    "HintPopover",
    ["hints"],
  ),
  component(
    "error-fallback",
    "ErrorFallback",
    "Show an error state with an optional retry action.",
    [
      example(
        "retry",
        "Retry action",
        `<DemoAction event="onRetry" message="Retry requested.">
  <ErrorFallback title="Unable to load component" retryLabel="Retry">Try the example again.</ErrorFallback>
</DemoAction>`,
      ),
    ],
  ),
];
