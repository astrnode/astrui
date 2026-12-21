import { describe, expect, it } from "vitest";
import { getInitialData, getInitialTreeState, tree, treeStateReducer, type TreeAction, type TreeItem } from "./tree.js";

function fixture() {
  return [
    {
      id: "team",
      children: [
        { id: "backend", children: [{ id: "build", children: [] }] },
        { id: "design", children: [] },
      ],
    },
    { id: "archive", children: [] },
  ] satisfies TreeItem[];
}

function apply(action: TreeAction, data: TreeItem[] = fixture()) {
  const state = treeStateReducer({ data, lastAction: null }, action);
  expect(state.lastAction).toEqual(action);
  return state.data;
}

function instruction(type: "reorder-above" | "reorder-below" | "make-child", itemId: string, targetId: string): TreeAction {
  return { type: "instruction", instruction: { type, currentLevel: 1, indentPerLevel: 16 }, itemId, targetId };
}

describe("tree structure and drag instructions", () => {
  it("creates independent initial state and reports a node's path from the root", () => {
    const initial = getInitialTreeState();
    expect(initial).toEqual({ data: getInitialData(), lastAction: null });
    expect(initial.data).not.toBe(getInitialData());
    const data = fixture();
    expect(tree.getPathToItem({ current: data, targetId: "build" })).toEqual(["team", "backend"]);
    expect(tree.getPathToItem({ current: data, targetId: "archive", parentIds: ["workspace"] })).toEqual(["workspace"]);
    expect(tree.find(data, "missing")).toBeUndefined();
    expect(tree.getPathToItem({ current: data, targetId: "missing" })).toBeUndefined();
  });

  it("reorders items above and below nested siblings without mutating the input", () => {
    const data = fixture();
    const above = apply(instruction("reorder-above", "archive", "design"), data);
    expect(tree.find(above, "team")?.children.map(({ id }) => id)).toEqual(["backend", "archive", "design"]);
    const below = apply(instruction("reorder-below", "archive", "build"), data);
    expect(tree.find(below, "backend")?.children.map(({ id }) => id)).toEqual(["build", "archive"]);
    expect(data).toEqual(fixture());
  });

  it("makes the dropped row a child and opens its new parent", () => {
    const data = apply(instruction("make-child", "archive", "backend"));
    expect(tree.find(data, "backend")).toMatchObject({ isOpen: true, children: [{ id: "archive" }, { id: "build" }] });
  });

  it("reparents below the target ancestor at the instructed depth", () => {
    const action = {
      type: "instruction",
      instruction: { type: "reparent", currentLevel: 2, desiredLevel: 0, indentPerLevel: 16 },
      itemId: "design",
      targetId: "build",
    } satisfies TreeAction;
    expect(apply(action).map(({ id }) => id)).toEqual(["team", "design", "archive"]);
    const data = fixture();
    expect(apply({ ...action, instruction: { ...action.instruction, desiredLevel: 3 } }, data)).toBe(data);
  });

  it("ignores missing, cyclic, self, and blocked drops", () => {
    const data = fixture();
    for (const action of [
      instruction("make-child", "missing", "archive"),
      instruction("make-child", "team", "build"),
      instruction("make-child", "archive", "archive"),
      instruction("reorder-below", "archive", "missing"),
      {
        type: "instruction",
        instruction: { type: "instruction-blocked", desired: { type: "make-child", currentLevel: 1, indentPerLevel: 16 } },
        itemId: "archive",
        targetId: "team",
      } satisfies TreeAction,
    ]) {
      expect(apply(action, data)).toBe(data);
    }
  });

  it("folds branches explicitly, toggles them, and leaves leaf nodes alone", () => {
    const data = fixture();
    expect(apply({ type: "expand", itemId: "archive" }, data)).toBe(data);
    expect(apply({ type: "collapse", itemId: "backend" }, data)).toBe(data);
    const expanded = apply({ type: "expand", itemId: "backend" }, data);
    expect(tree.find(expanded, "backend")?.isOpen).toBe(true);
    expect(apply({ type: "expand", itemId: "backend" }, expanded)).toBe(expanded);
    const collapsed = apply({ type: "collapse", itemId: "backend" }, expanded);
    expect(tree.find(collapsed, "backend")?.isOpen).toBe(false);
    expect(tree.find(apply({ type: "toggle", itemId: "team" }, collapsed), "team")?.isOpen).toBe(true);
  });

  it("moves items to bounded positions using the move dialog", () => {
    const data = fixture();
    const first = apply({ type: "modal-move", itemId: "archive", targetId: "team", index: -3 }, data);
    expect(tree.find(first, "team")?.children.map(({ id }) => id)).toEqual(["archive", "backend", "design"]);
    const last = apply({ type: "modal-move", itemId: "archive", targetId: "team", index: 99 }, data);
    expect(tree.find(last, "team")?.children.map(({ id }) => id)).toEqual(["backend", "design", "archive"]);
    const root = apply({ type: "modal-move", itemId: "build", targetId: "", index: NaN }, data);
    expect(root.map(({ id }) => id)).toEqual(["build", "team", "archive"]);
    const only = apply({ type: "modal-move", itemId: "archive", targetId: "", index: 0 }, [{ id: "archive", children: [] }]);
    expect(only).toEqual([{ id: "archive", children: [] }]);
    const child = apply({ type: "modal-move", itemId: "build", targetId: "archive", index: 0 }, data);
    expect(tree.find(child, "archive")?.children).toMatchObject([{ id: "build" }]);
    for (const targetId of ["build", "team", "missing"]) {
      expect(apply({ type: "modal-move", itemId: "team", targetId, index: 0 }, data)).toBe(data);
    }
  });
});

it("preserves the tree when an older caller supplies an unsupported action", () => {
  const data = fixture();
  const action = { type: "unsupported", itemId: "archive" } as unknown as TreeAction;
  expect(apply(action, data)).toBe(data);
});
