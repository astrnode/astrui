import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccentColorSetting, ThemeSwitch, useDocumentTheme } from "./Appearance.js";

vi.mock("../HexColorPicker/index.js", () => ({
  HexColorPicker: ({ color, onChange }: { color: string; onChange: (color: string) => void }) => (
    <input aria-label="Accent color" value={color} onChange={(event) => onChange(event.currentTarget.value)} />
  ),
}));

const originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
afterEach(() => {
  document.documentElement.classList.remove("dark");
  if (originalMatchMedia) Object.defineProperty(window, "matchMedia", originalMatchMedia);
  else Reflect.deleteProperty(window, "matchMedia");
});

describe("appearance preferences", () => {
  it("tracks the system color scheme and restores the previously applied theme", () => {
    const subscription = new EventTarget();
    const media = {
      matches: false,
      addEventListener: vi.fn(subscription.addEventListener.bind(subscription)),
      removeEventListener: vi.fn(subscription.removeEventListener.bind(subscription)),
    };
    Object.defineProperty(window, "matchMedia", { configurable: true, value: vi.fn(() => media) });
    const root = document.documentElement;
    root.classList.add("dark");
    const theme = renderHook(({ value }: { value: "light" | "dark" | "system" }) => useDocumentTheme(value), {
      initialProps: { value: "system" },
    });
    expect(root).not.toHaveClass("dark");
    act(() => { media.matches = true; subscription.dispatchEvent(new Event("change")); });
    expect(root).toHaveClass("dark");
    theme.rerender({ value: "light" });
    expect(root).not.toHaveClass("dark");
    expect(media.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
    theme.rerender({ value: "dark" });
    expect(root).toHaveClass("dark");
    theme.unmount();
    expect(root).toHaveClass("dark");
    expect(media.addEventListener).toHaveBeenCalledTimes(1);
  });

  it("exposes the selected theme and calls back when another theme is chosen", async () => {
    const change = vi.fn();
    const { rerender } = render(<ThemeSwitch value="system" onChange={change} />);
    const control = screen.getByRole("button", { name: "Theme: System" });
    fireEvent.click(control);
    expect(screen.getByRole("menuitemradio", { name: "System" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(change).toHaveBeenCalledExactlyOnceWith("dark");
    await waitFor(() => expect(control).toHaveAttribute("aria-expanded", "false"));
    rerender(<ThemeSwitch value="dark" onChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Theme: Dark" }));
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Theme: Dark" })).toHaveAttribute("aria-expanded", "false");
  });

  it("discards a draft on Escape, commits outside the picker, and resets to the default", () => {
    const change = vi.fn();
    const { rerender } = render(<AccentColorSetting value="#123456" onChange={change} />);
    const control = () => screen.getByRole("button", { name: /Choose accent color/ });
    const picker = () => screen.getByRole("dialog", { name: "Accent color picker" });
    const field = () => screen.getByRole("textbox", { name: "Accent color" });
    fireEvent.click(control());
    fireEvent.change(field(), { target: { value: "#abcdef" } });
    expect(control()).toHaveAccessibleName(/#abcdef/);
    fireEvent.keyDown(picker(), { key: "Escape" });
    expect(field()).toHaveValue("#123456");
    expect(change).not.toHaveBeenCalled();
    fireEvent.keyDown(picker(), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(control());
    fireEvent.click(control());
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(control());
    fireEvent.change(field(), { target: { value: "#abcdef" } });
    fireEvent.pointerDown(document.body);
    expect(change).toHaveBeenCalledExactlyOnceWith("#abcdef");
    const restore = screen.getByRole("button", { name: "Restore default accent color" });
    fireEvent.click(restore);
    expect(change).toHaveBeenLastCalledWith("#4d80f0");
    rerender(<AccentColorSetting value="#00aabb" defaultValue="#00aabb" onChange={change} />);
    expect(restore).toBeDisabled();
  });
});

it("displays the system option for an unsupported saved theme", () => {
  const saved = "obsolete" as Parameters<typeof ThemeSwitch>[0]["value"];
  render(<ThemeSwitch value={saved} onChange={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Theme: System" })).toBeInTheDocument();
});
