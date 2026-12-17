import { buttonDoc } from "./button";
import { component, example } from "./types";

export const primitives = [
  buttonDoc,
  component(
    "beta-chip",
    "BetaChip",
    "Mark a feature as a preview or use a short custom label.",
    [
      example(
        "labels",
        "Default and custom labels",
        `<>
  <BetaChip />
  <BetaChip>EARLY ACCESS</BetaChip>
</>`,
      ),
    ],
  ),
  component(
    "count-chip",
    "CountChip",
    "Display a count with an upper display limit.",
    [
      example(
        "limits",
        "Exact and capped counts",
        `<>
  <CountChip value={8} max={25} />
  <CountChip value={32} max={25} />
</>`,
      ),
    ],
  ),
  component(
    "status-badge",
    "StatusBadge",
    "Pair a status label with a small color marker.",
    [
      example(
        "states",
        "Status colors",
        `<>
  <StatusBadge dotColor="var(--color-surface-green)">Ready</StatusBadge>
  <StatusBadge dotColor="var(--color-surface-orange)">In progress</StatusBadge>
  <StatusBadge dotColor="var(--color-surface-red)">Blocked</StatusBadge>
</>`,
      ),
    ],
  ),
  component("divider", "Divider", "Separate related content with a rule.", [
    example(
      "layout",
      "Horizontal (default)",
      `<div className="preview-stack" style={{ width: "100%" }}>
  <span>Account</span>
  <Divider />
  <span>Notifications</span>
</div>`,
    ),
    example(
      "vertical",
      "Vertical",
      `<div className="flex min-h-8 items-center gap-3">
  <span>Account</span>
  <Divider orientation="vertical" />
  <span>Notifications</span>
</div>`,
    ),
  ]),
  component("label", "Label", "Display a title and its corresponding value.", [
    example(
      "content",
      "Text and composed values",
      `<>
  <Label title="Workspace" value="Astrui" />
  <Label title="Status" value={<StatusBadge dotColor="var(--color-surface-green)">Ready</StatusBadge>} />
</>`,
    ),
  ]),
  component(
    "inline-code",
    "InlineCode",
    "Style a short piece of code inside prose.",
    [
      example(
        "usage",
        "Inline usage",
        `<p>Import <InlineCode>Button</InlineCode> from <InlineCode>astrui</InlineCode>.</p>`,
      ),
    ],
  ),
  component(
    "kbd",
    "Kbd",
    "Display single keys and keyboard shortcuts.",
    [
      example(
        "keys",
        "Single keys",
        `<>
  <Kbd>Esc</Kbd>
  <Kbd>Enter</Kbd>
</>`,
      ),
      example(
        "shortcuts",
        "Key groups",
        `<KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>`,
      ),
    ],
    "Kbd, KbdGroup",
  ),
];
