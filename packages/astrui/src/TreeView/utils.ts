import { lexoRank } from "../internal/lexoRank.js";
// import { arrayMove } from '@dnd-kit/sortable';
// import type { UniqueIdentifier } from '@dnd-kit/core';
// import type { BaseTreeItem, FlattenedItem, TreeItem } from './types.js';

type Item<T extends object> = T & {
  id: string;
  name: string;
  order: string;
  parentId: string | null;
};

export type TreeNode<T extends object> = Item<T> & {
  children: TreeNode<T>[];
};

export type FlatTreeNode<T extends object> = TreeNode<T> & {
  depth: number;
  index: number;
};

/**
 * This function takes a flat array of items, and returns an array of tree nodes.
 *
 * This function assumes you're going to provide multiple items with no parentIds,
 * making them the roots of their own trees.
 * @param FlatItems
 * @returns
 */
export function build<T extends object>(FlatItems: Item<T>[]): TreeNode<T>[] {
  /**
   * This is a "root" node to hold the tree together.
   * However, the function only returns its children.
   *
   * The purpose is support multiple trees.
   */
  const root: TreeNode<object> = {
    id: "root",
    order: "",
    name: "root",
    parentId: null,
    children: [],
  };

  const nodes: Record<string, TreeNode<object>> = { [root.id]: root };
  // initialize the provided items with empty children array to avoid null errors
  const items: TreeNode<object>[] = FlatItems.map((item) => ({
    ...item,
    children: [],
  }));

  for (const item of items) {
    const { id, children, order, name } = item;
    const parentId = item.parentId ?? root.id;
    const parent = nodes[parentId] ?? findItem(items, parentId);

    if (!parent)
      throw new Error(
        "parent not found. This should not happen, because it should default to the placeholder root",
      );

    nodes[id] = { id, children, order, parentId, name };
    parent.children.push(item);
  }

  return sortTreeNodes(root.children) as TreeNode<T>[];
}

const findItem = <T extends object>(items: TreeNode<T>[], itemId: string) => {
  return items.find(({ id }) => id === itemId);
};

/**
 * Sorts the children of tree nodes
 * @param nodes
 * @returns
 */
const sortTreeNodes = <T extends object>(
  nodes: TreeNode<T>[],
): TreeNode<T>[] => {
  const sortTree = (node: TreeNode<T>): TreeNode<T> => {
    node.children = lexoRank.sort(node.children, { orderField: "order" });
    for (let child of node.children) {
      child = sortTree(child);
    }
    return node;
  };

  // sort the root nodes
  nodes = lexoRank.sort(nodes, { orderField: "order" });
  // sort the children nodes
  return nodes.map((node) => sortTree(node));
};

export function flatten<T extends object>(
  items: TreeNode<T>[],
  parentId: string | null = null,
  depth = 0,
): FlatTreeNode<T>[] {
  return items.reduce<FlatTreeNode<T>[]>((acc, item, index) => {
    return [
      ...acc,
      { ...item, parentId, depth, index },
      ...flatten(item.children, item.id, depth + 1),
    ];
  }, []);
}

export const expandAll = <T extends object>(
  items: TreeNode<T>[],
): TreeNode<T>[] => {
  const expandedItems: TreeNode<T>[] = [];

  const traverse = (nodes: TreeNode<T>[]) => {
    for (const node of nodes) {
      expandedItems.push(node);
      if (node.children.length > 0) {
        traverse(node.children);
      }
    }
  };

  traverse(items);
  return expandedItems;
};

export const getPathToItem = <T extends object>({
  current,
  targetId,
  parentIds = [],
}: {
  current: TreeNode<T>[];
  targetId: string;
  parentIds?: string[];
}): string[] | undefined => {
  for (const item of current) {
    if (item.id === targetId) {
      return parentIds;
    }
    const nested = getPathToItem({
      current: item.children,
      targetId: targetId,
      parentIds: [...parentIds, item.id],
    });
    if (nested) {
      return nested;
    }
  }
};

/**
 *
 * OTHER UTILS
 */

/**
 * get projection is a function to calculate the new depth of a dragged item.
 * it's used to figure out of the dragged item will be a child or a sibling depending on the drag X offset
 * @param items
 * @param activeId
 * @param overId
 * @param dragOffset
 * @param indentationWidth
 * @returns
 */
// export function getProjection(
//   items: FlattenedItem[],
//   activeId: UniqueIdentifier,
//   overId: UniqueIdentifier,
//   dragOffset: number,
//   indentationWidth: number
// ) {
//   const overItemIndex = items.findIndex(({ id }) => id === overId);
//   const activeItemIndex = items.findIndex(({ id }) => id === activeId);
//   const activeItem = items[activeItemIndex];
//   if (!activeItem) throw new Error('activeItem not found');
//   const newItems = arrayMove(items, activeItemIndex, overItemIndex);
//   const previousItem = newItems[overItemIndex - 1];
//   const nextItem = newItems[overItemIndex + 1];
//   const dragDepth = getDragDepth(dragOffset, indentationWidth);
//   const projectedDepth = activeItem.depth + dragDepth;
//   const maxDepth = getMaxDepth({
//     previousItem,
//   });
//   const minDepth = getMinDepth({ nextItem });
//   //   const order = getNewLexoRank({ previousItem, nextItem });
//   let depth = projectedDepth;

//   if (projectedDepth >= maxDepth) {
//     depth = maxDepth;
//   } else if (projectedDepth < minDepth) {
//     depth = minDepth;
//   }

//   return {
//     depth,
//     maxDepth,
//     minDepth,
//     parentId: getParentId(),
//   };

//   function getParentId() {
//     if (depth === 0 || !previousItem) {
//       return null;
//     }

//     if (depth === previousItem.depth) {
//       return previousItem.parentId;
//     }

//     if (depth > previousItem.depth) {
//       return previousItem.id;
//     }

//     const newParent = newItems
//       .slice(0, overItemIndex)
//       .reverse()
//       .find((item) => item.depth === depth)?.parentId;

//     return newParent ?? null;
//   }
// }

function getDragDepth(offset: number, indentationWidth: number) {
  return Math.round(offset / indentationWidth);
}

function getMaxDepth({ previousItem }: { previousItem?: FlattenedItem }) {
  if (previousItem) {
    return previousItem.depth + 1;
  }

  return 0;
}

function getMinDepth({ nextItem }: { nextItem?: FlattenedItem }) {
  if (nextItem) {
    return nextItem.depth;
  }

  return 0;
}
/**
 * Workaround types for building, need to define them later.
 */
type TreeItem = any;
type FlattenedItem = any;
type BaseTreeItem = any;

function getNewLexoRank({
  previousItem,
  nextItem,
}: {
  previousItem?: TreeItem;
  nextItem?: TreeItem;
}): string {
  if (previousItem && nextItem) {
    return lexoRank.between(previousItem.order, nextItem.order);
    // if there is no previous item, then the new item will be the first item
  } else if (!previousItem && nextItem) {
    return lexoRank.previous(nextItem.order);
  }
  // if there is no next item, then the new item will be the last item
  else if (previousItem && !nextItem) {
    return lexoRank.next(previousItem.order);
  } else {
    throw Error(
      "Neither Previous not Next Items were provided, this should not happen",
    );
  }
}

export function buildTree(
  RawTreeItems: BaseTreeItem[],
  options: { sorted?: boolean } = { sorted: true },
): TreeItem[] {
  const root: TreeItem = {
    id: "root",
    children: [],
    order: "",
    name: "root",
    parentId: null,
  };
  const nodes: Record<string, TreeItem> = { [root.id]: root };
  const items = RawTreeItems.map((item) => ({ ...item, children: [] }));

  for (const item of items) {
    const { id, children, order, name } = item;
    const parentId = item.parentId ?? root.id;
    const parent = nodes[parentId] ?? findItem(items, parentId);

    if (!parent)
      throw new Error(
        "parent not found. This should not happen, because it should default to the placeholder root",
      );

    nodes[id] = { id, children, order, parentId, name };
    parent.children.push(item);
  }

  if (options.sorted) {
    return sortMultipleTreesNodes(root.children);
  }

  return root.children;
}

// export function findItem(items: TreeItem[], itemId: UniqueIdentifier) {
//   return items.find(({ id }) => id === itemId);
// }

// function flatten(
//   items: TreeItem[],
//   parentId: string | null = null,
//   depth = 0
// ): FlattenedItem[] {
//   return items.reduce<FlattenedItem[]>((acc, item, index) => {
//     return [
//       ...acc,
//       { ...item, parentId, depth, index },
//       ...flatten(item.children, item.id, depth + 1),
//     ];
//   }, []);
// }

export function flattenTree(items: TreeItem[]): FlattenedItem[] {
  return flatten(items);
}

export const findNodeRecursive = (
  nodes: TreeItem[],
  id: string,
): TreeItem | undefined => {
  for (const node of nodes) {
    if (node.id === id) {
      return node;
    }
    if (node.children) {
      const child = findNodeRecursive(node.children, id);
      if (child) {
        return child;
      }
    }
  }
};

export const getSameDepthNodes = (
  nodes: TreeItem[],
  id: string,
): TreeItem[] => {
  const node = findNodeRecursive(nodes, id);
  if (!node) return [];

  const { parentId } = node;
  // no parent means it's one of the root nodes, so get all of the roots as siblings
  if (!parentId) return nodes;

  const parent = findNodeRecursive(nodes, parentId);
  if (!parent) return [];

  return parent.children;
};

/**
 * function to get a new lexorankk for a particular node amongst its siblings.
 * this function is generally used when we reorder a node, and we need to find its new lexorank
 * @param nodes
 * @param id
 */
export const getNewRankAmongSiblings = (
  nodes: TreeItem[],
  id: string,
): string => {
  const nodeIndex = nodes.findIndex((node) => node.id === id);
  if (nodeIndex === -1) throw new Error("node not found");
  const previousNode = nodes[nodeIndex - 1];
  const nextNode = nodes[nodeIndex + 1];
  if (previousNode && nextNode) {
    return lexoRank.between(previousNode.order, nextNode.order);
  }
  // this means it's the first one in the list
  if (!previousNode && nextNode) {
    return lexoRank.previous(nextNode.order);
  }
  // this means it's the last one in the list
  if (previousNode && !nextNode) {
    return lexoRank.next(previousNode.order);
  }

  // this is in the case of it being the only node in the list
  return lexoRank.init();
};

export const getChildrenNodes = (nodes: TreeItem[], id: string): TreeItem[] => {
  const node = findNodeRecursive(nodes, id);
  if (!node) return [];

  return node.children;
};

export const getNewChildOrder = (
  nodes: TreeItem[],
  parentId: string,
): string => {
  const children = getChildrenNodes(nodes, parentId);
  if (children.length === 0) return lexoRank.init();

  const lastChild = children[children.length - 1];
  if (!lastChild) return lexoRank.init();
  return lexoRank.next(lastChild.order);
};

// export const sortTreeNodes = (node: TreeItem): TreeItem => {
//   node.children = lexoRank.sort(node.children, { orderField: 'order' });
//   for (let child of node.children) {
//     child = sortTreeNodes(child);
//   }
//   return node;
// };

export const sortMultipleTreesNodes = (trees: TreeItem[]): TreeItem[] => {
  // sort the root nodes
  trees = lexoRank.sort(trees, { orderField: "order" });
  // sort the children nodes
  return trees.map((tree) => sortTreeNodes(tree));
};
