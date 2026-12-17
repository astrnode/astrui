import { Colorful } from "@uiw/react-color";

export type HexColorPickerProps = {
  "aria-label"?: string;
  color: string;
  onChange: (color: string) => void;
};

export const normalizeHexColor = (color: string) => {
  const normalized = color.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(normalized)) return normalized;
  if (/^#[0-9a-f]{3}$/.test(normalized)) {
    const [red, green, blue] = normalized.slice(1);
    return `#${red}${red}${green}${green}${blue}${blue}`;
  }
  return "#ffffff";
};

export const HexColorPicker = ({
  "aria-label": ariaLabel = "Color",
  color,
  onChange,
}: HexColorPickerProps) => (
  <Colorful
    aria-label={ariaLabel}
    color={normalizeHexColor(color)}
    disableAlpha
    onChange={(nextColor) => onChange(normalizeHexColor(nextColor.hex))}
  />
);
