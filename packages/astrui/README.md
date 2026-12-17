# Astrui

React 19 components, application patterns, and light and dark theme tokens.

```tsx
import "@astrnode/astrui/styles.css";
import { Button, ConfirmationModal } from "@astrnode/astrui";
```

The stylesheet ships compiled and includes Tailwind’s layered base styles, Astrui utilities, and the date picker and image crop styles. The consuming project can use its own styling pipeline. Astrui ships an ESM build with TypeScript declarations for use with a bundler. The root and component entry points preserve `"use client"` so frameworks such as Next.js can render them as Client Components.

In the Next.js App Router, import `@astrnode/astrui/styles.css` in your root layout. Server Components can render Astrui components with serializable props. Pass event handlers from a Client Component.

## Appearance

Add `dark` to the document’s root element to opt into the dark palette. Keeping it on the document root also applies the palette to overlays rendered through portals.

`ThemeSwitch` accepts `value` and `onChange`. Use `useDocumentTheme(value)` to apply `light`, `dark`, or the OS preference. Persistence belongs to the host application. `AccentColorSetting` edits a hex color and reports it through `onChange`.

Set theme CSS variables in your application’s stylesheet. Buttons with `color="accent"` use `--color-accent`. Override `--color-accent-text` alongside the accent when the combination needs different contrast.

```css
:root {
  --color-accent: #5948c7;
  --color-accent-text: #fff;
}

:root.dark {
  --color-surface-default: #232531;
  --color-surface-text: #f4f4f8;
}
```

## Drawer layout

Use `Drawer` beside the main content in a flex row. The `side` prop accepts `"left"` or `"right"`. The default `mode="inline"` reserves space in the row. Use `mode="overlay"` with a positioned parent to place the drawer above the content.

The drawer defaults to 250px when expanded and 48px when retracted. Set `expandedWidth` and `retractedWidth` to customize those sizes. Set `expanded={false}` to retract and `hidden` to hide the drawer entirely. Descendants can read the current props with `useDrawer()` and adapt their content. Give icon-only controls accessible names.

Create the store once with a unique local storage key for each drawer whose preferences should persist.

```tsx
import { createDrawerStore, Drawer } from "@astrnode/astrui/Drawer";

const useNavigationDrawer = createDrawerStore("workspace:navigation", {
  side: "left",
});

export function Workspace() {
  const { drawer, setDrawer } = useNavigationDrawer();

  return (
    <div style={{ display: "flex", position: "relative", minHeight: 240 }}>
      <Drawer as="aside" aria-label="Workspace navigation" {...drawer}>
        Navigation
      </Drawer>
      <main style={{ flex: 1, minWidth: 0 }}>
        <button type="button" onClick={() => setDrawer({ hidden: !drawer.hidden })}>
          {drawer.hidden ? "Show navigation" : "Hide navigation"}
        </button>
      </main>
    </div>
  );
}
```

`setDrawer` updates the fields you pass, so hiding a retracted drawer keeps its width preference for when it opens again. `resetDrawer` restores the initial values.

## Component conventions

`AppLogo` accepts the host application’s image URL and alt text. Use `astrui-scrollbar` to apply Astrui's scrollbar styles to a scroll container.

`Button` supports `xs`, `sm`, `default`, and `lg` for text buttons and `icon-xs`, `icon-sm`, `icon`, and `icon-lg` for square icon buttons. Give each icon-only button an accessible name. Omit `variant` for the filled style, or set it to `outlined` or `text`.

Set `data-icon="inline-start"` on an icon before a button label or `data-icon="inline-end"` on an icon after it. The button adjusts padding in both text directions.

Pass native input attributes directly to `Input`, `SearchField`, `Checkbox`, and `Switch`. Set `label` for a visible checkbox or switch label. Use `Input multiline` for a textarea, `error` for an invalid state, and `startAdornment` or `endAdornment` for adjacent content.

Use `Select creatable` to let people add options. `ConfirmationModal` accepts synchronous and asynchronous actions through `onConfirm`. It stays open and displays the error when an action rejects.

`Divider` is horizontal by default. Use `orientation="vertical"` between items in a row. `Spinner` supports preset or custom sizes, an accessible label, and custom colors through `color` and `trackColor`. Set `color="accent"` to use the active theme accent.

Supply your own artwork in children and component slots that accept React nodes.

`Tooltip` accepts a `title`, a `placement`, and optional controlled `open` state with `onOpen` and `onClose` callbacks. Set `inline` for compact triggers in a row.

## License

Astrui is available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for styles included in the package.
