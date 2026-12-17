import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { MenuItemRow } from "./MenuItemRow.js";
import TreeItem from "../TreeView/tree-item.js";

afterEach(cleanup);

describe("compound menu rows", () => {
  it("keeps row activation, inner actions, input keys and refs independent", () => {
    const select = vi.fn();
    const expand = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <MenuItemRow ref={ref} onClick={select} aria-label="Chapter">
        <span>Chapter</span>
        <Button
          variant="text"
          size="xs"
          onClick={withoutClickPropagation(expand)}
        >
          Expand
        </Button>
        <input aria-label="Rename" />
      </MenuItemRow>,
    );
    const row = screen.getByRole("button", { name: "Chapter" });
    expect(ref.current).toBe(row);
    expect(row.tagName).toBe("DIV");
    expect(container.querySelector("button button")).toBeNull();
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: " " });
    expect(select).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(expand).toHaveBeenCalledOnce();
    expect(select).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: " " });
    expect(select).toHaveBeenCalledTimes(2);
  });

  it("uses a noninteractive drag wrapper around the rendered tree row", () => {
    const item = { id: "chapter", children: [] };
    const { container } = render(
      <TreeItem item={item} index={0} level={0} siblings={[item]} disableDnd />,
    );
    expect(screen.getByTestId("tree-item-chapter").tagName).toBe("DIV");
    expect(container.querySelector("button button")).toBeNull();
  });
});
