import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MenuItem } from "./MenuItem.js";
import { MenuItemInfo } from "./MenuItemInfo.js";
import { MenuItemOptions } from "./MenuItemOptions.js";
import { MenuItemRow } from "./MenuItemRow.js";
import { useMenuItemContext } from "./useMenuItemContext.js";

describe("menu item options", () => {
  it("shows hover actions on entry and calls supplied mouse handlers", () => {
    const enter = vi.fn();
    const leave = vi.fn();
    const click = vi.fn();
    const { rerender } = render(
      <MenuItem onMouseEnter={enter} onMouseLeave={leave} onClick={click}>
        Rename <MenuItemInfo>F2</MenuItemInfo><MenuItemOptions>Options</MenuItemOptions>
      </MenuItem>,
    );
    const item = screen.getByRole("button", { name: /Rename/ });
    const options = () => screen.getByText("Options");
    expect(options()).toHaveClass("opacity-0");
    expect(screen.getByText("F2")).toHaveClass("ml-auto");
    fireEvent.mouseEnter(item);
    expect(options()).toHaveClass("opacity-100");
    expect(enter).toHaveBeenCalledOnce();
    fireEvent.mouseLeave(item);
    expect(options()).toHaveClass("opacity-0");
    expect(leave).toHaveBeenCalledOnce();
    fireEvent.click(item);
    expect(click).toHaveBeenCalledOnce();
    rerender(<MenuItem noPadding selected color="danger"><MenuItemOptions show>Options</MenuItemOptions></MenuItem>);
    expect(screen.getByRole("button")).toHaveClass("hover:text-red-500");
    expect(screen.getByRole("button")).not.toHaveClass("px-2");
    expect(options()).toHaveClass("opacity-100");
    fireEvent.mouseEnter(item);
    fireEvent.mouseLeave(item);
    rerender(<MenuItem disabled selected onClick={click}><MenuItemOptions hide show>Options</MenuItemOptions></MenuItem>);
    expect(options()).toHaveClass("opacity-0");
    expect(item).toBeDisabled();
    fireEvent.click(item);
    expect(click).toHaveBeenCalledOnce();
  });

  it("respects disabled rows, native child focus, and a prevented key event", () => {
    const select = vi.fn();
    const enter = vi.fn();
    const leave = vi.fn();
    const { rerender } = render(
      <MenuItemRow onClick={select} onMouseEnter={enter} onMouseLeave={leave} onKeyDown={(event) => {
        if (event.key === "Enter") event.preventDefault();
      }} selected>
        <span>Server</span><button>Configure</button><MenuItemOptions>Options</MenuItemOptions>
      </MenuItemRow>,
    );
    const row = screen.getByRole("button", { name: /Server/ });
    fireEvent.mouseEnter(row);
    expect(enter).toHaveBeenCalledOnce();
    expect(screen.getByText("Options")).toHaveClass("opacity-100");
    fireEvent.mouseLeave(row);
    expect(leave).toHaveBeenCalledOnce();
    expect(screen.getByText("Options")).toHaveClass("opacity-0");
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Configure" }), { key: " " });
    fireEvent.keyDown(row, { key: "A" });
    expect(select).not.toHaveBeenCalled();
    fireEvent.keyDown(row, { key: " " });
    expect(select).toHaveBeenCalledOnce();
    rerender(<MenuItemRow onClick={select} disabled selected>Server</MenuItemRow>);
    expect(row).toHaveAttribute("aria-disabled", "true");
    expect(row).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(row, { key: " " });
    fireEvent.click(row);
    expect(select).toHaveBeenCalledOnce();
  });

  it("requires menu context for an options consumer", () => {
    expect(() => renderHook(() => useMenuItemContext())).toThrow("within a MenuItem");
  });
});
