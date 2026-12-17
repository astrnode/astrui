import { useParentMenuLayer } from "../MenuLayer/index.js";
import { colorPalette, type Color } from "./palette.js";
import { useRef, useState } from "react";
import { HexColorPicker, normalizeHexColor } from "../HexColorPicker/index.js";
import { MenuItem } from "../MenuItem/index.js";
import { Popover, type PopoverCloseReason } from "../Popover/index.js";

const CUSTOM_COLOR_NAME = "Custom";
const CUSTOM_COLOR_FALLBACK = "#ffffff";

export type ColorOptionProps = {
  color: Color;
  onClick: () => void;
  isSelected?: boolean;
};

export const ColorOption = ({
  color,
  isSelected = false,
  onClick,
}: ColorOptionProps) => (
  <MenuItem
    aria-label={`Choose ${color.name} color`}
    aria-pressed={isSelected}
    className={`h-8 !w-8 flex-none rounded-md ring-offset-2 ring-offset-surface-default focus-visible:ring-2 focus-visible:ring-accent ${isSelected ? "ring-2 ring-accent" : ""}`}
    noPadding
    onClick={onClick}
    style={{ backgroundColor: color.hex }}
    title={color.name}
  />
);

export type ColorPickerProps = {
  value: string;
  onChange: (color: Color) => void;
  palette?: readonly Color[];
};

export const ColorPicker = ({
  value,
  onChange,
  palette = colorPalette,
}: ColorPickerProps) => {
  const parentLayer = useParentMenuLayer();
  const pickerRef = useRef<HTMLDivElement>(null);
  const customButtonRef = useRef<HTMLButtonElement>(null);
  const customColorTouchedRef = useRef(false);
  const originalCustomColorRef = useRef(CUSTOM_COLOR_FALLBACK);
  const normalizedValue = normalizeHexColor(value);
  const isCustomValue = !palette.some((color) => color.hex === normalizedValue);
  const [draftColor, setDraftColor] = useState(
    isCustomValue ? normalizedValue : CUSTOM_COLOR_FALLBACK,
  );
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const openCustomPicker = () => {
    const initialColor = isCustomValue
      ? normalizedValue
      : CUSTOM_COLOR_FALLBACK;
    originalCustomColorRef.current = initialColor;
    customColorTouchedRef.current = false;
    setDraftColor(initialColor);
    setIsCustomOpen(true);
  };

  const closeCustomPicker = (reason: PopoverCloseReason) => {
    if (reason === "escapeKeyDown") {
      if (parentLayer) {
        customColorTouchedRef.current = false;
        setDraftColor(originalCustomColorRef.current);
        setIsCustomOpen(false);
        return;
      }
      if (draftColor !== originalCustomColorRef.current) {
        customColorTouchedRef.current = false;
        setDraftColor(originalCustomColorRef.current);
        return;
      }

      setIsCustomOpen(false);
      return;
    }

    setIsCustomOpen(false);
    if (
      customColorTouchedRef.current ||
      draftColor !== originalCustomColorRef.current
    ) {
      onChange({ name: CUSTOM_COLOR_NAME, hex: draftColor });
    }
  };

  const choosePreset = (color: Color) => {
    setIsCustomOpen(false);
    customColorTouchedRef.current = false;
    setDraftColor(CUSTOM_COLOR_FALLBACK);
    onChange(color);
  };

  const toggleCustomPicker = () => {
    if (isCustomOpen) {
      closeCustomPicker("outsidePress");
      return;
    }
    openCustomPicker();
  };

  const displayedCustomColor = isCustomOpen
    ? draftColor
    : isCustomValue
      ? normalizedValue
      : CUSTOM_COLOR_FALLBACK;
  const menuRoot = pickerRef.current?.closest<HTMLElement>('[role="menu"]');

  return (
    <div
      className="grid w-fit grid-cols-4 gap-2 p-1"
      data-testid="color-picker-grid"
      ref={pickerRef}
    >
      {palette.map((color) => (
        <ColorOption
          key={color.hex}
          color={color}
          isSelected={!isCustomValue && color.hex === normalizedValue}
          onClick={() => choosePreset(color)}
        />
      ))}
      <MenuItem
        aria-expanded={isCustomOpen}
        aria-haspopup="dialog"
        aria-label={`Choose custom color. Current color ${displayedCustomColor}`}
        aria-pressed={isCustomValue}
        className={`h-8 !w-8 flex-none rounded-md !p-0.5 ring-offset-2 ring-offset-surface-default focus-visible:ring-2 focus-visible:ring-accent ${isCustomValue ? "ring-2 ring-accent" : ""}`}
        data-testid="custom-color-swatch"
        noPadding
        onClick={toggleCustomPicker}
        ref={customButtonRef}
        style={{
          backgroundImage:
            "conic-gradient(from 90deg, #dc5741, #e5834b, #f8d45d, #5cb35f, #4eae9b, #5495c4, #7862a4, #d45a6e, #dc5741)",
        }}
        title="Custom color"
      >
        <span
          className="block h-full w-full rounded-[5px]"
          data-testid="custom-color-swatch-fill"
          style={{ backgroundColor: displayedCustomColor }}
        />
      </MenuItem>
      <Popover
        anchorEl={customButtonRef.current}
        aria-label="Custom color picker"
        onClose={(_event, reason) => closeCustomPicker(reason)}
        open={isCustomOpen}
        outsidePressBoundary={pickerRef.current}
        placement="bottom-start"
        portalRoot={menuRoot}
      >
        <HexColorPicker
          aria-label="Custom color"
          color={draftColor}
          onChange={(color) => {
            customColorTouchedRef.current = true;
            setDraftColor(color);
          }}
        />
      </Popover>
    </div>
  );
};
