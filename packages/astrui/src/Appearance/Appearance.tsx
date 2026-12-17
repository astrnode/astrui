import { useEffect, useState } from "react";
import { HexColorPicker } from "../HexColorPicker/index.js";
import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { Menu } from "../Menu/index.js";
import { MenuItem } from "../MenuItem/index.js";
import { Popover, type PopoverCloseReason } from "../Popover/index.js";

export type ThemePreference = "light" | "dark" | "system";

const themeOptions = [
  { value: "light", label: "Light", symbol: "☀" },
  { value: "dark", label: "Dark", symbol: "☾" },
  { value: "system", label: "System", symbol: "◐" },
] as const;

export function useDocumentTheme(theme: ThemePreference) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.classList.contains("dark");
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      root.classList.toggle(
        "dark",
        theme === "dark" || (theme === "system" && media.matches),
      );
    apply();
    if (theme === "system") media.addEventListener("change", apply);
    return () => {
      media.removeEventListener("change", apply);
      root.classList.toggle("dark", previous);
    };
  }, [theme]);
}

export type ThemeSwitchProps = {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
};

export function ThemeSwitch({ value, onChange }: ThemeSwitchProps) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const { symbol, label } =
    themeOptions.find((option) => option.value === value) ?? themeOptions[2];
  return (
    <>
      <Button
        size="icon"
        variant="text"
        aria-label={`Theme: ${label}`}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={withoutClickPropagation((event) =>
          setAnchor(event.currentTarget),
        )}
      >
        <span aria-hidden="true">{symbol}</span>
      </Button>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {themeOptions.map(({ value: next, label }) => (
          <MenuItem
            key={next}
            role="menuitemradio"
            aria-checked={value === next}
            selected={value === next}
            compact
            onClick={() => {
              onChange(next);
              setAnchor(null);
            }}
          >
            <span className="flex-1">{label}</span>
            {value === next && <span aria-hidden="true">✓</span>}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

export type AccentColorSettingProps = {
  value: string;
  onChange: (value: string) => void;
  defaultValue?: string;
};

export function AccentColorSetting({
  value,
  onChange,
  defaultValue = "#4d80f0",
}: AccentColorSettingProps) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [draft, setDraft] = useState(value);
  const close = (reason: PopoverCloseReason) => {
    if (reason === "escapeKeyDown" && draft !== value) {
      setDraft(value);
      return;
    }
    setAnchor(null);
    if (reason !== "escapeKeyDown" && draft !== value) onChange(draft);
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        size="icon"
        variant="text"
        aria-label="Restore default accent color"
        disabled={value === defaultValue && !anchor}
        onClick={withoutClickPropagation(() => {
          setAnchor(null);
          onChange(defaultValue);
        })}
      >
        <span aria-hidden="true">↺</span>
      </Button>
      <button
        type="button"
        aria-label={`Choose accent color. Current color ${anchor ? draft : value}`}
        aria-expanded={Boolean(anchor)}
        aria-haspopup="dialog"
        className="size-8 rounded border border-surface-border shadow-sm outline-none ring-offset-2 ring-offset-surface-default focus-visible:ring-2 focus-visible:ring-accent"
        style={{ backgroundColor: anchor ? draft : value }}
        onClick={(event) => {
          if (anchor) close("outsidePress");
          else {
            setDraft(value);
            setAnchor(event.currentTarget);
          }
        }}
      />
      <Popover
        anchorEl={anchor}
        aria-label="Accent color picker"
        onClose={(_event, reason) => close(reason)}
        open={Boolean(anchor)}
      >
        <HexColorPicker
          aria-label="Accent color"
          color={draft}
          onChange={setDraft}
        />
      </Popover>
    </div>
  );
}
