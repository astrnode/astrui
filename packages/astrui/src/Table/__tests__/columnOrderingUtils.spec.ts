import { describe, it, expect } from "vitest";
import { reorderColumns } from "../utils/columnOrderingUtils.js";

describe("reorderColumns", () => {
  const initialOrder = ["col1", "col2", "col3", "col4"];

  describe("successful reordering", () => {
    it("moves column forward", () => {
      const result = reorderColumns(initialOrder, "col1", "col3");
      expect(result).toEqual(["col2", "col3", "col1", "col4"]);
    });

    it("moves column backward", () => {
      const result = reorderColumns(initialOrder, "col3", "col1");
      expect(result).toEqual(["col3", "col1", "col2", "col4"]);
    });

    it("moves column to the end", () => {
      const result = reorderColumns(initialOrder, "col1", "col4");
      expect(result).toEqual(["col2", "col3", "col4", "col1"]);
    });

    it("moves column to the beginning", () => {
      const result = reorderColumns(initialOrder, "col4", "col1");
      expect(result).toEqual(["col4", "col1", "col2", "col3"]);
    });

    it("handles adjacent columns", () => {
      const result = reorderColumns(initialOrder, "col1", "col2");
      expect(result).toEqual(["col2", "col1", "col3", "col4"]);
    });
  });

  describe("edge cases", () => {
    it("returns original array when fromId not found", () => {
      const result = reorderColumns(initialOrder, "nonexistent", "col2");
      expect(result).toBe(initialOrder);
    });

    it("returns original array when toId not found", () => {
      const result = reorderColumns(initialOrder, "col1", "nonexistent");
      expect(result).toBe(initialOrder);
    });

    it("handles same position (fromId equals toId)", () => {
      const result = reorderColumns(initialOrder, "col2", "col2");
      expect(result).toEqual(["col1", "col2", "col3", "col4"]);
    });

    it("does not mutate original array", () => {
      const original = ["a", "b", "c"];
      const originalCopy = [...original];
      reorderColumns(original, "a", "c");
      expect(original).toEqual(originalCopy);
    });

    it("handles empty array", () => {
      const result = reorderColumns([], "col1", "col2");
      expect(result).toEqual([]);
    });

    it("handles single element array", () => {
      const result = reorderColumns(["col1"], "col1", "col1");
      expect(result).toEqual(["col1"]);
    });

    it("handles two element array", () => {
      const result = reorderColumns(["col1", "col2"], "col1", "col2");
      expect(result).toEqual(["col2", "col1"]);
    });
  });
});
