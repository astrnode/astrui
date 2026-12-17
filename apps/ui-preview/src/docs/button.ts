import type { ButtonProps, ButtonSize } from "@astrnode/astrui/Button";
import type { ComponentDoc } from "./types";

export const buttonSizeLabels = {
  xs: "Extra small",
  sm: "Small",
  default: "Default",
  lg: "Large",
  "icon-xs": "Extra small icon",
  "icon-sm": "Small icon",
  icon: "Default icon",
  "icon-lg": "Large icon",
} as const satisfies Record<ButtonSize, string>;

const variants = [
  {
    id: "default",
    title: "Default",
    description: "Omit the variant prop for a filled button.",
  },
  {
    id: "outlined",
    title: "Outlined",
    description:
      "Use a visible border for an action alongside a primary button.",
  },
  {
    id: "text",
    title: "Text",
    description: "Use text buttons for actions that need less visual emphasis.",
  },
] as const satisfies readonly {
  id: "default" | NonNullable<ButtonProps["variant"]>;
  title: string;
  description: string;
}[];

const colors = [
  { id: "primary", title: "Primary" },
  { id: "muted", title: "Muted" },
  { id: "error", title: "Error" },
  { id: "accent", title: "Accent" },
] as const satisfies readonly {
  id: NonNullable<ButtonProps["color"]>;
  title: string;
}[];

const rows = [
  { label: "Enabled", attributes: "", suffix: "" },
  { label: "Disabled", attributes: " disabled", suffix: " Disabled" },
];

function stateRows(
  buttonLines: (attributes: string, suffix: string) => string[],
) {
  const groups = rows.map(({ label, attributes, suffix }) => {
    return `  <div role="group" aria-label="${label}">
${buttonLines(attributes, suffix).join("\n")}
  </div>`;
  });
  return `<>\n${groups.join("\n")}\n</>`;
}

function variationCode(variant: (typeof variants)[number]["id"]) {
  const variantAttribute = variant === "default" ? "" : ` variant="${variant}"`;
  return stateRows((attributes, suffix) =>
    colors.map(
      ({ id, title }) =>
        `    <Button${variantAttribute} color="${id}"${attributes}>${title}${suffix}</Button>`,
    ),
  );
}

const sizeCode = stateRows((attributes, suffix) =>
  Object.entries(buttonSizeLabels)
    .filter(([size]) => !size.startsWith("icon"))
    .map(([size, label]) => {
      const sizeAttribute = size === "default" ? "" : ` size="${size}"`;
      return `    <Button${sizeAttribute}${attributes}>${label}${suffix}</Button>`;
    }),
);

const iconSizeCode = stateRows((attributes, suffix) =>
  Object.entries(buttonSizeLabels)
    .filter(([size]) => size.startsWith("icon"))
    .map(
      ([size, label]) =>
        `    <Button size="${size}" variant="outlined" aria-label="${label}${suffix}"${attributes}><span aria-hidden="true">+</span></Button>`,
    ),
);

const variantsCode = `<>
  <Button color="accent">Default</Button>
  <Button variant="outlined" color="accent">Outlined</Button>
  <Button variant="text" color="accent">Text</Button>
</>`;

const backgroundCode = `<>
  <Button color="muted" bgColor="var(--color-surface-alt)">Continue</Button>
  <Button variant="outlined" bgColor="var(--color-surface-active)">Review</Button>
  <Button variant="text" bgColor="var(--color-surface-active)">Dismiss</Button>
</>`;

const withIconsCode = `<div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, maxWidth: "100%" }}>
  <Button><span data-icon="inline-start" aria-hidden="true">+</span> New project</Button>
  <Button variant="outlined">Continue <span data-icon="inline-end" aria-hidden="true">→</span></Button>
</div>`;

const loadingCode = `<>
  <Button disabled><Spinner data-icon="inline-start" /> Publishing…</Button>
  <Button variant="outlined" disabled>Syncing… <Spinner data-icon="inline-end" /></Button>
</>`;

const buttonGroupCode = `<ButtonGroup aria-label="Draft actions">
  <Button variant="outlined">Save draft</Button>
  <Button variant="outlined">Discard</Button>
</ButtonGroup>`;

const rtlCode = `<div dir="rtl" lang="ar" style={{ display: "flex", gap: 8 }}>
  <Button size="sm"><span data-icon="inline-start" aria-hidden="true">+</span> إضافة</Button>
  <Button size="sm" variant="outlined">تم <span data-icon="inline-end" aria-hidden="true">✓</span></Button>
</div>`;

export const buttonDoc = {
  slug: "button",
  aliases: ["icon-button", "icon-buttons", "add-button"],
  name: "Button",
  exports: "Button, ButtonGroup",
  description: "Trigger an action with text, an icon, or both.",
  examples: [
    {
      id: "variants",
      title: "Variants",
      description:
        'Set color="accent" to use the theme’s accent color. Edit the JSX below any preview to try changes live.',
      source: variantsCode,
    },
    {
      id: "sizes",
      title: "Sizes",
      description:
        'Use size="xs", "sm", or "lg" to adjust the text button. Omit size for the default.',
      source: sizeCode,
      matrix: true,
    },
    {
      id: "icon-sizes",
      title: "Icon sizes",
      description:
        "Use a square icon size and give the button an accessible label.",
      source: iconSizeCode,
      matrix: true,
    },
    ...variants.map(({ id, title, description }) => ({
      id,
      title,
      description:
        description +
        " Hover, hold to press, or Tab to an enabled example to try its interaction states.",
      source: variationCode(id),
      matrix: true,
      showInteraction: true,
    })),
    {
      id: "with-icons",
      title: "With icons",
      description:
        'Use data-icon="inline-start" before the label or data-icon="inline-end" after it.',
      source: withIconsCode,
    },
    {
      id: "loading",
      title: "Loading",
      description:
        "Pair a disabled Button with Spinner while an action runs.",
      source: loadingCode,
    },
    {
      id: "grouped",
      title: "Button Group",
      source: buttonGroupCode,
    },
    {
      id: "rtl",
      title: "Right to left",
      source: rtlCode,
    },
    {
      id: "custom-background",
      title: "Custom background",
      description: "Use bgColor to set a custom background for any variant.",
      source: backgroundCode,
    },
  ],
} satisfies ComponentDoc;
