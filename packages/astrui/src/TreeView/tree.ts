import type { Instruction } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";

export type TreeItem<T extends object = object> = {
  id: string;
  isOpen?: boolean;
  children: TreeItem<T>[];
} & T;

export type TreeState<T extends object> = {
  lastAction: TreeAction | null;
  data: TreeItem<T>[];
};

export function getInitialTreeState<T extends object>(): TreeState<T> {
  return { data: getInitialData(), lastAction: null };
}

export function getInitialData<T extends object>(): TreeItem<T>[] {
  return [
    {
      id: "1",
      children: [
        {
          id: "1.3",
          children: [
            {
              id: "1.3.1",
              children: [],
            },
            {
              id: "1.3.2",
              children: [],
            },
          ],
        },
        { id: "1.4", children: [] },
      ],
    },
    {
      id: "2",
      children: [
        {
          id: "2.3",
          children: [
            {
              id: "2.3.1",
              children: [],
            },
            {
              id: "2.3.2",
              children: [],
            },
          ],
        },
      ],
    },
  ] as TreeItem<T>[];
}

export type TreeAction =
  | {
      type: "instruction";
      instruction: Instruction;
      itemId: string;
      targetId: string;
    }
  | {
      type: "modal-move";
      itemId: string;
      targetId: string;
      index: number;
    }
  | {
      type: "toggle";
      itemId: string;
    }
  | {
      type: "expand";
      itemId: string;
    }
  | {
      type: "collapse";
      itemId: string;
    };

export const tree = {
  remove<T extends object>(data: TreeItem<T>[], id: string): TreeItem<T>[] {
    return data
      .filter((item) => item.id !== id)
      .map((item) => {
        if (tree.hasChildren(item)) {
          return {
            ...item,
            children: tree.remove(item.children, id),
          };
        }
        return item;
      });
  },
  insertBefore<T extends object>(
    data: TreeItem<T>[],
    targetId: string,
    newItem: TreeItem<T>,
  ): TreeItem<T>[] {
    return data.flatMap((item) => {
      if (item.id === targetId) {
        return [newItem, item];
      }
      if (tree.hasChildren(item)) {
        return {
          ...item,
          children: tree.insertBefore(item.children, targetId, newItem),
        };
      }
      return item;
    });
  },
  insertAfter<T extends object>(
    data: TreeItem<T>[],
    targetId: string,
    newItem: TreeItem<T>,
  ): TreeItem<T>[] {
    return data.flatMap((item) => {
      if (item.id === targetId) {
        return [item, newItem];
      }

      if (tree.hasChildren(item)) {
        return {
          ...item,
          children: tree.insertAfter(item.children, targetId, newItem),
        };
      }

      return item;
    });
  },
  insertChild<T extends object>(
    data: TreeItem<T>[],
    targetId: string,
    newItem: TreeItem<T>,
  ): TreeItem<T>[] {
    return data.flatMap((item) => {
      if (item.id === targetId) {
        // already a parent: add as first child
        return {
          ...item,
          // opening item so you can see where item landed
          isOpen: true,
          children: [newItem, ...item.children],
        };
      }

      if (!tree.hasChildren(item)) {
        return item;
      }

      return {
        ...item,
        children: tree.insertChild(item.children, targetId, newItem),
      };
    });
  },
  find<T extends object>(
    data: TreeItem<T>[],
    itemId: string,
  ): TreeItem<T> | undefined {
    for (const item of data) {
      if (item.id === itemId) {
        return item;
      }

      if (tree.hasChildren(item)) {
        const result = tree.find(item.children, itemId);
        if (result) {
          return result;
        }
      }
    }
  },
  getPathToItem<T extends object>({
    current,
    targetId,
    parentIds = [],
  }: {
    current: TreeItem<T>[];
    targetId: string;
    parentIds?: string[];
  }): string[] | undefined {
    for (const item of current) {
      if (item.id === targetId) {
        return parentIds;
      }
      const nested = tree.getPathToItem({
        current: item.children,
        targetId: targetId,
        parentIds: [...parentIds, item.id],
      });
      if (nested) {
        return nested;
      }
    }
  },
  hasChildren<T extends object>(item: TreeItem<T>): boolean {
    return item.children.length > 0;
  },
};

export function treeStateReducer<T extends object>(
  state: TreeState<T>,
  action: TreeAction,
): TreeState<T> {
  return {
    data: dataReducer(state.data, action),
    lastAction: action,
  };
}

const dataReducer = <T extends object>(
  data: TreeItem<T>[],
  action: TreeAction,
) => {
  const item = tree.find(data, action.itemId);
  if (!item) {
    return data;
  }

  if (action.type === "instruction") {
    const instruction = action.instruction;

    const targetPath = tree.getPathToItem({
      current: data,
      targetId: action.targetId,
    });
    if (
      !targetPath ||
      action.itemId === action.targetId ||
      targetPath.includes(action.itemId)
    ) {
      return data;
    }

    if (instruction.type === "reparent") {
      const desiredId = targetPath[instruction.desiredLevel];
      if (!desiredId) return data;
      return tree.insertAfter(
        tree.remove(data, action.itemId),
        desiredId,
        item,
      );
    }

    if (instruction.type === "reorder-above") {
      let result = tree.remove(data, action.itemId);
      result = tree.insertBefore(result, action.targetId, item);
      return result;
    }

    if (instruction.type === "reorder-below") {
      let result = tree.remove(data, action.itemId);
      result = tree.insertAfter(result, action.targetId, item);
      return result;
    }

    if (instruction.type === "make-child") {
      let result = tree.remove(data, action.itemId);
      result = tree.insertChild(result, action.targetId, item);
      return result;
    }

    return data;
  }

  function toggle(item: TreeItem<T>): TreeItem<T> {
    if (!tree.hasChildren(item)) {
      return item;
    }

    if (item.id === action.itemId) {
      return { ...item, isOpen: !item.isOpen };
    }

    return { ...item, children: item.children.map(toggle) };
  }

  if (action.type === "toggle") {
    return data.map(toggle);
  }

  if (action.type === "expand") {
    if (tree.hasChildren(item) && !item.isOpen) {
      return data.map(toggle);
    }
    return data;
  }

  if (action.type === "collapse") {
    if (tree.hasChildren(item) && item.isOpen) {
      return data.map(toggle);
    }
    return data;
  }

  if (action.type === "modal-move") {
    const targetPath = action.targetId
      ? tree.getPathToItem({ current: data, targetId: action.targetId })
      : [];
    if (
      !targetPath ||
      action.targetId === item.id ||
      targetPath.includes(item.id)
    )
      return data;

    const remaining = tree.remove(data, item.id);
    const siblings = action.targetId
      ? (tree.find(remaining, action.targetId)?.children ?? [])
      : remaining;
    if (!siblings.length)
      return action.targetId
        ? tree.insertChild(remaining, action.targetId, item)
        : [item];

    const index = Math.min(
      Math.max(0, Math.trunc(action.index) || 0),
      siblings.length,
    );
    return index === siblings.length
      ? tree.insertAfter(remaining, siblings[index - 1].id, item)
      : tree.insertBefore(remaining, siblings[index].id, item);
  }

  return data;
};
