import { component, example } from "./types";

export const forms = [
  component(
    "input",
    "Input",
    "Collect text in a native input or an optional multiline field.",
    [
      example(
        "sizes",
        "Editable",
        `<Input aria-label="Name" placeholder="Name" />`,
      ),
      example(
        "states",
        "Read-only and disabled",
        `<div className="preview-stack">
  <Input aria-label="Reference" value="AST-2048" readOnly />
  <Input aria-label="Unavailable" placeholder="Unavailable" disabled />
</div>`,
      ),
      example(
        "validation",
        "Validation and adornments",
        `<Input aria-label="Website" defaultValue="astrui" startAdornment="https://" error />`,
      ),
      example(
        "multiline",
        "Multiline input",
        `<Input multiline minRows={2} maxRows={5} aria-label="Notes" placeholder="Add notes" />`,
      ),
    ],
    "Input",
    ["text-inputs", "text-field"],
  ),
  component(
    "text-area",
    "TextArea",
    "Collect longer text in a field that grows with its content.",
    [
      example(
        "sizes",
        "Editable",
        `<TextArea aria-label="Notes" placeholder="Add a note" />`,
      ),
      example(
        "states",
        "Read-only and disabled",
        `<div className="preview-stack" style={{ width: "100%" }}>
  <TextArea aria-label="Published notes" value="The component is ready to preview." readOnly />
  <TextArea aria-label="Unavailable notes" placeholder="Unavailable" disabled />
</div>`,
      ),
    ],
  ),
  component(
    "search-field",
    "SearchField",
    "Use a search field with a clear action.",
    [
      example(
        "entry",
        "Search input",
        `<SearchField aria-label="Search" placeholder="Search components" defaultValue="Button" />`,
      ),
      example(
        "disabled",
        "Disabled input",
        `<SearchField aria-label="Disabled search" placeholder="Search unavailable" disabled />`,
      ),
    ],
  ),
  component(
    "switch",
    "Switch",
    "Toggle a setting with a labeled switch.",
    [
      example(
        "states",
        "On, off, and disabled",
        `<div className="preview-stack">
  <Switch label="Email notifications" defaultChecked />
  <Switch label="Sound effects" />
  <Switch label="Managed setting" defaultChecked disabled />
</div>`,
      ),
    ],
    "Switch",
    ["toggles"],
  ),
  component(
    "checkbox",
    "Checkbox",
    "Use a checkbox for independently selectable choices.",
    [
      example(
        "states",
        "Checked, unchecked, indeterminate, and disabled",
        `<>
  <Checkbox label="Remember me" defaultChecked />
  <Checkbox label="Email updates" />
  <Checkbox label="Some selected" indeterminate />
  <Checkbox label="Unavailable" disabled />
</>`,
      ),
    ],
  ),
  component(
    "select",
    "Select",
    "Choose one or more values from a list.",
    [
      example(
        "single",
        "Single select",
        `<div style={{ width: 260 }}>
  <Select aria-label="Team" options={teamOptions} placeholder="Choose a team" />
</div>`,
      ),
      example(
        "multiple",
        "Multiple and disabled",
        `<div className="preview-stack" style={{ width: 290 }}>
  <Select aria-label="Teams" options={teamOptions} isMulti />
  <Select aria-label="Unavailable team" options={teamOptions} isDisabled />
</div>`,
      ),
      example(
        "creation",
        "Create options",
        `<div style={{ width: 280 }}>
  <Select creatable aria-label="Tags" options={teamOptions} isMulti placeholder="Choose or create tags" />
</div>`,
      ),
    ],
    "Select, SelectComponents",
    ["select-and-date", "creatable-select"],
  ),
  component(
    "date-picker",
    "DatePicker",
    "Choose a calendar date with a controlled field.",
    [
      example(
        "editable",
        "Select a date",
        `<div className="preview-stack">
  <label htmlFor="date-picker-example">Date</label>
  <DemoValue initial={exampleDate} valueProp="selected">
    <DatePicker id="date-picker-example" className="preview-native-input" />
  </DemoValue>
</div>`,
      ),
      example(
        "disabled",
        "Disabled date",
        `<DatePicker selected={exampleDate} disabled className="preview-native-input" />`,
      ),
    ],
  ),
  component(
    "color-picker",
    "ColorPicker",
    "Choose from the Astrui palette or open the custom swatch.",
    [
      example(
        "palette",
        "Preset and custom colors",
        `<DemoValue initial="#4d80f0" resultKey="hex">
  <ColorPicker />
</DemoValue>`,
      ),
    ],
    "ColorPicker, colorPalette",
    ["color-pickers"],
  ),
  component(
    "hex-color-picker",
    "HexColorPicker",
    "Adjust a color directly with saturation and hue controls.",
    [
      example(
        "color",
        "Editable color",
        `<DemoValue initial="#4d80f0" valueProp="color">
  <HexColorPicker aria-label="Example color" />
</DemoValue>`,
      ),
    ],
  ),
  component(
    "copy-field",
    "CopyField",
    "Show a read-only value with a copy action.",
    [
      example(
        "value",
        "Copy a reference",
        `<CopyField label="Reference" value="AST-2048" />`,
      ),
    ],
    "CopyField",
    ["copy-and-upload"],
  ),
  component(
    "file-dropzone",
    "FileDropzone",
    "Accept files through a drop target or the browser’s file picker.",
    [
      example(
        "images",
        "Multiple images",
        `<DemoAction event="onFiles" message="Files selected for this example.">
  <FileDropzone accept="image/*" multiple />
</DemoAction>`,
      ),
      example(
        "custom-picker",
        "Custom browse action",
        `<DemoAction event="onBrowse" message="Custom picker opened.">
  <FileDropzone accept=".png" onFiles={choose}>Select an image or drop a file</FileDropzone>
</DemoAction>`,
      ),
      example(
        "disabled",
        "Disabled upload",
        `<FileDropzone disabled onFiles={choose} />`,
      ),
    ],
  ),
  component(
    "verification-code",
    "VerificationCodeForm",
    "Collect and verify a short one-time code.",
    [
      example(
        "verification",
        "Email verification",
        `<div style={{ width: 300 }}>
  <VerificationCodeForm destination="demo@example.com" resendDelaySeconds={3} onVerify={verifyCode} onResend={complete} />
</div>`,
        "Enter 123456 to try the verification callback.",
      ),
    ],
    "VerificationCodeForm",
  ),
];
