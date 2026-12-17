import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DataTableRowActionMenu } from "../components/DataTableRowActionMenu.js";
import type { Row } from "@tanstack/react-table";

type TestData = {
  id: string;
  name: string;
};

const createMockRow = (data: TestData): Row<TestData> =>
  ({
    id: data.id,
    original: data,
    index: 0,
    depth: 0,
    getValue: () => data.name,
    getVisibleCells: () => [],
    getIsSelected: () => false,
    getCanSelect: () => false,
    getCanExpand: () => false,
    getIsExpanded: () => false,
    toggleSelected: vi.fn(),
    toggleExpanded: vi.fn(),
  }) as unknown as Row<TestData>;

describe("DataTableRowActionMenu", () => {
  const mockRow = createMockRow({ id: "1", name: "Test" });

  describe("when renderRowActionMenuItems is not provided", () => {
    it("returns null", () => {
      const { container } = render(
        <DataTableRowActionMenu
          row={mockRow}
          renderRowActionMenuItems={undefined}
        />,
      );
      expect(container.firstChild).toBeNull();
    });
  });

  describe("when renderRowActionMenuItems is provided", () => {
    it("renders menu button", () => {
      render(
        <DataTableRowActionMenu
          row={mockRow}
          renderRowActionMenuItems={() => []}
        />,
      );
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("labels the menu trigger and reports its collapsed state", () => {
      render(
        <DataTableRowActionMenu
          row={mockRow}
          renderRowActionMenuItems={() => []}
        />,
      );
      const button = screen.getByRole("button", { name: "Row actions" });
      expect(button).toHaveAttribute("aria-haspopup", "menu");
      expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("opens menu on button click", () => {
      const renderItems = vi
        .fn()
        .mockReturnValue([<div key="1">Menu Item</div>]);

      render(
        <DataTableRowActionMenu
          row={mockRow}
          renderRowActionMenuItems={renderItems}
        />,
      );

      fireEvent.click(screen.getByRole("button"));

      // Menu should call renderRowActionMenuItems
      expect(renderItems).toHaveBeenCalled();
    });

    it("calls renderRowActionMenuItems with row and closeMenu", () => {
      const renderItems = vi.fn().mockReturnValue([]);

      render(
        <DataTableRowActionMenu
          row={mockRow}
          renderRowActionMenuItems={renderItems}
        />,
      );

      fireEvent.click(screen.getByRole("button"));

      expect(renderItems).toHaveBeenCalledWith(
        expect.objectContaining({
          row: mockRow,
          closeMenu: expect.any(Function),
        }),
      );
    });

    it("passes correct row to renderRowActionMenuItems", () => {
      const renderItems = vi.fn().mockReturnValue([]);

      render(
        <DataTableRowActionMenu
          row={mockRow}
          renderRowActionMenuItems={renderItems}
        />,
      );

      fireEvent.click(screen.getByRole("button"));

      const firstCall = renderItems.mock.calls[0];
      if (!firstCall) {
        throw new Error("Expected renderRowActionMenuItems to be called");
      }
      const callArgs = firstCall[0];
      expect(callArgs.row.original.name).toBe("Test");
      expect(callArgs.row.original.id).toBe("1");
    });
  });
});

it("lets an action close its own menu", () => {
  const row = createMockRow({ id: "note", name: "Notes" });
  render(<DataTableRowActionMenu row={row} renderRowActionMenuItems={({ closeMenu }) => [
    <button key="close" onClick={closeMenu}>Finish</button>,
  ]} />);
  const trigger = screen.getByRole("button", { name: "Row actions" });
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(screen.getByRole("button", { name: "Finish" }));
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});
