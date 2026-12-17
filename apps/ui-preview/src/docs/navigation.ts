import { component, example } from "./types";

export const navigation = [
  component(
    "app-bar",
    "AppBar",
    "Provide a workspace header with dedicated brand and action slots.",
    [
      example(
        "slots",
        "Brand and actions",
        `<AppBar brand={<AppLogo src={brandImage} alt="Astrui" size={24} invertInDark />} actions={<Avatar name="Jordan Rivera" />}>
  <strong>Workspace</strong>
</AppBar>`,
      ),
      example("minimal", "Title only", "<AppBar>Untitled project</AppBar>"),
    ],
    "AppBar",
    ["app-navigation"],
  ),
  component(
    "app-logo",
    "AppLogo",
    "Display a supplied mark at a consistent size.",
    [
      example(
        "sizes",
        "Logo sizes",
        `<>
  <AppLogo src={brandImage} alt="Astrui" size={24} invertInDark />
  <AppLogo src={brandImage} alt="Astrui" size={32} invertInDark />
  <AppLogo src={brandImage} alt="Astrui" size={48} invertInDark />
</>`,
      ),
    ],
  ),
  component(
    "avatar",
    "Avatar",
    "Display a person’s photo or an initial when no image is supplied.",
    [
      example(
        "image",
        "Image and initial",
        `<>
  <Avatar name="Jordan Rivera" src={brandImage} />
  <Avatar name="Avery Ellis" />
</>`,
      ),
    ],
  ),
  component(
    "tab",
    "Tab",
    "Represent the active section in a row of related views.",
    [
      example(
        "active",
        "Active and inactive",
        "<>\n  <Tab active>Overview</Tab>\n  <Tab>Activity</Tab>\n</>",
      ),
    ],
  ),
  component(
    "tree-view",
    "Tree View",
    "Present nested items that users can expand and collapse.",
    [
      example(
        "nested",
        "Expandable folders",
        `<DemoTree expanded={["Library"]}>
  <TreeView
    disableDnd
    data={[
      { id: "Library", children: [
        { id: "Components", children: [] },
        { id: "Tokens", children: [] }
      ] },
      { id: "Release notes", children: [] }
    ]}
  />
</DemoTree>`,
      ),
    ],
    "TreeView, Tree, DefaultNodeRender",
  ),
  component(
    "data-table",
    "DataTable",
    "Present records using a typed table instance.",
    [
      example(
        "rows",
        "Columns and rows",
        `<DemoTable
  columns={[
    { header: "Project", accessorKey: "name" },
    { header: "Team", accessorKey: "team" },
    { header: "Status", accessorKey: "status" }
  ]}
  data={[
    { name: "Project Atlas", team: "Design", status: "In progress" },
    { name: "Launch notes", team: "Engineering", status: "Ready" },
    { name: "Research brief", team: "Research", status: "Draft" }
  ]}
>
  <DataTable />
</DemoTable>`,
      ),
      example(
        "loading",
        "Loading rows",
        `<DemoTable loading columns={[{ header: "Project", accessorKey: "name" }]} data={[]}>
  <DataTable />
</DemoTable>`,
      ),
    ],
    "DataTable, useDataTable",
  ),
  component(
    "search-result-item",
    "SearchResultItem",
    "Present a searchable result with location, category, and matching text.",
    [
      example(
        "matches",
        "Highlighted match",
        `<SearchResultItem title="Design tokens" description="Shared color tokens for every surface" query="tokens" location="Workspace / Design" category="Guide" />`,
      ),
      example(
        "selected",
        "Selected result",
        `<SearchResultItem title="Release notes" category="Document" selected />`,
      ),
    ],
    "SearchResultItem",
    ["search-results"],
  ),
  component(
    "search-dialog",
    "SearchDialog",
    "Open a searchable list with keyboard-accessible results.",
    [
      example(
        "search",
        "Search workspace",
        `<DemoTrigger label="Search workspace">
  <SearchDialog label="Search workspace" onSelect={choose} items={[
    { id: "guidelines", title: "Design guidelines", category: "Guide" },
    { id: "drafts", title: "Release drafts", category: "Document" },
    { id: "icons", title: "Icon library", category: "Assets" }
  ]} />
</DemoTrigger>`,
      ),
    ],
  ),
  component(
    "timeline-point",
    "TimelinePoint",
    "Label a position on a timeline and offer a drag-handle treatment.",
    [
      example(
        "markers",
        "Basic and drag-handle markers",
        `<>
  <TimelinePoint marker={1} label="Outline" />
  <TimelinePoint marker={2} label="Review" showDragHandle />
</>`,
      ),
    ],
    "TimelinePoint",
    ["timeline"],
  ),
  component(
    "timeline-connector",
    "TimelineConnector",
    "Connect timeline points and optionally offer an insertion action.",
    [
      example(
        "actions",
        "Connector and insert action",
        `<>
  <TimelineConnector />
  <DemoAction event="onInsert" message="Insert requested.">
    <TimelineConnector insertLabel="Insert step" />
  </DemoAction>
</>`,
      ),
    ],
  ),
  component(
    "floating-toolbar",
    "FloatingToolbar",
    "Group tools into sections and collapse overflow when space is limited.",
    [
      example(
        "tools",
        "Tool groups",
        `<FloatingToolbar
  ariaLabel="Editor tools"
  trailingContent={<Kbd>⌘</Kbd>}
  items={[
    { id: "bold", section: "text", content: <Button size="icon" variant="text" aria-label="Bold"><strong aria-hidden="true">B</strong></Button> },
    { id: "italic", section: "text", content: <Button size="icon" variant="text" aria-label="Italic"><span className="italic" aria-hidden="true">I</span></Button> },
    { id: "link", section: "links", content: <Button variant="text">Edit link</Button> }
  ]}
/>`,
      ),
    ],
    "FloatingToolbar, ToolbarDivider",
    ["editor-controls"],
  ),
  component(
    "link-editor-popover",
    "LinkEditorPopover",
    "Edit a link’s label and target from an anchored surface.",
    [
      example(
        "edit",
        "Edit an existing link",
        `<DemoTrigger label="Edit link" anchored>
  <LinkEditorPopover value={{ text: "Astrui", href: "https://example.com" }} onApply={choose} onRemove={choose} />
</DemoTrigger>`,
      ),
    ],
  ),
];
