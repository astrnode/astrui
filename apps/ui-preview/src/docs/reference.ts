import { component, example } from "./types";

export const reference = [
  component(
    "settings",
    "Settings",
    "Compose settings pages from groups, rows, and controls.",
    [
      example(
        "group",
        "Settings rows and highlighted target",
        `<SettingsPage title="Preferences" description="Manage your workspace preferences.">
  <SettingsGroup title="Notifications">
    <SettingRow id="email" title="Email" description="Receive workspace updates." control={<Switch defaultChecked aria-label="Email updates" />} />
    <SettingRow id="sound" title="Sound" highlighted control={<Switch aria-label="Sound" />} />
    <SettingsTarget id="storage" className="preview-usage"><UsageMeter label="Storage" value={3} max={10} /></SettingsTarget>
  </SettingsGroup>
</SettingsPage>`,
      ),
    ],
    "SettingsPage, SettingsGroup, SettingRow, SettingsTarget",
    ["appearance"],
  ),
  component(
    "theme-switch",
    "ThemeSwitch",
    "Offer explicit light, dark, and system theme options.",
    [
      example(
        "theme",
        "Theme menu",
        `<DemoValue initial="system"><ThemeSwitch /></DemoValue>`,
        "Open the menu and select a theme to update the sample control.",
      ),
    ],
  ),
  component(
    "accent-color-setting",
    "AccentColorSetting",
    "Choose a custom accent with a swatch and a reset control.",
    [
      example(
        "selection",
        "Choose or reset the swatch",
        `<DemoValue initial="#4d80f0"><AccentColorSetting /></DemoValue>`,
      ),
    ],
  ),
  component(
    "usage-meter",
    "UsageMeter",
    "Show a measured value against a known limit.",
    [
      example(
        "limits",
        "Partial and full usage",
        `<div className="preview-stack" style={{ width: 320 }}>
  <UsageMeter label="Projects used" value={3} max={10} />
  <UsageMeter label="Seats used" value={10} max={10} />
</div>`,
      ),
    ],
  ),
  component(
    "code-block",
    "CodeBlock",
    "Highlight source code for a chosen language.",
    [
      example(
        "tsx",
        "JSX and TypeScript",
        `<CodeBlock language="tsx" theme="astrui" code={'<Button color="accent">Save</Button>'} />`,
      ),
      example(
        "javascript",
        "JavaScript",
        `<CodeBlock language="javascript" theme="astrui" code={'const project = { name: "Astrui", ready: true };'} />`,
      ),
    ],
    "CodeBlock",
    ["code-examples"],
  ),
  component(
    "table-of-contents",
    "Table of contents",
    "Link to sections of a page with indentation for nested headings.",
    [
      example(
        "section-links",
        "Section links",
        `<div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 16, width: "100%", maxWidth: 500 }}>
  <div role="region" aria-label="Sample guide" tabIndex={0} style={{ height: 128, overflowY: "auto", scrollPaddingBlockStart: 8 }}>
    <div id="toc-example-overview" style={{ minHeight: 112 }}><strong>Overview</strong><p>Set up your workspace.</p></div>
    <div id="toc-example-tools" style={{ minHeight: 112 }}><strong>Tools</strong><p>Find the controls you need.</p></div>
    <div id="toc-example-shortcuts" style={{ minHeight: 128 }}><strong>Shortcuts</strong><p>Navigate with the keyboard.</p></div>
  </div>
  <TableOfContents title="Guide sections" headings={[
    { id: "toc-example-overview", title: "Overview", level: 2 },
    { id: "toc-example-tools", title: "Tools", level: 2 },
    { id: "toc-example-shortcuts", title: "Shortcuts", level: 3 }
  ]} />
</div>`,
      ),
    ],
    "TableOfContents",
  ),
];
