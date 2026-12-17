import { describe, expect, it } from "vitest";
import { lexoRank } from "../internal/lexoRank.js";
import {
  build, buildTree, expandAll, findNodeRecursive, flatten, flattenTree, getChildrenNodes,
  getNewChildOrder, getNewRankAmongSiblings, getPathToItem, getSameDepthNodes,
  sortMultipleTreesNodes, type TreeNode,
} from "./utils.js";

const middle = lexoRank.init();
const before = lexoRank.previous(middle);
const after = lexoRank.next(middle);

function raw(id: string, parentId: string | null, order: string) {
  return { id, name: id, parentId, order };
}
function fixture() {
  return [
    raw("grandchild", "child", middle),
    raw("z-root", null, after),
    raw("last-child", "first-root", after),
    raw("child", "first-root", before),
    raw("first-root", null, middle),
  ];
}

describe("ranked trees", () => {
  it("sorts populated ranks first and breaks ties and missing ranks by ID", () => {
    const other = lexoRank.between(middle, after);
    expect(lexoRank.sort([
      { id: "later", order: after },
      { id: "z-missing", order: null },
      { id: "b-tie", order: middle },
      { id: "a-tie", order: middle },
      { id: "between", order: other },
      { id: "a-missing", order: undefined },
      { order: undefined },
      { order: undefined },
    ], { orderField: "order" }).map(({ id }) => id)).toEqual([
      "a-tie", "b-tie", "between", "later", undefined, undefined, "a-missing", "z-missing",
    ]);
  });

  it("builds sorted roots and descendants even when parents follow their children", () => {
    const source = fixture();
    const nodes = build(source);
    expect(nodes.map(({ id }) => id)).toEqual(["first-root", "z-root"]);
    expect(nodes[0].children.map(({ id }) => id)).toEqual(["child", "last-child"]);
    expect(nodes[0].children[0].children[0].id).toBe("grandchild");
    expect(source[0]).not.toHaveProperty("children");
    expect(buildTree(source)).toEqual(nodes);
    const unsorted = buildTree(source, { sorted: false });
    expect(unsorted.map(({ id }) => id)).toEqual(["z-root", "first-root"]);
    expect(sortMultipleTreesNodes(unsorted)).toEqual(nodes);
  });

  it("rejects orphan nodes in both builders", () => {
    const orphan = raw("child", "missing", middle);
    expect(() => build([orphan])).toThrow("parent not found");
    expect(() => buildTree([orphan])).toThrow("parent not found");
  });

  it("flattens depth-first with normalized parents and sibling indices", () => {
    const nodes = build(fixture());
    expect(flatten(nodes).map(({ id, parentId, depth, index }) => [id, parentId, depth, index])).toEqual([
      ["first-root", null, 0, 0], ["child", "first-root", 1, 0],
      ["grandchild", "child", 2, 0], ["last-child", "first-root", 1, 1], ["z-root", null, 0, 1],
    ]);
    expect(flattenTree(nodes)).toEqual(flatten(nodes));
    expect(flatten(nodes, "outside", 4)[0]).toMatchObject({ parentId: "outside", depth: 4 });
    expect(expandAll(nodes).map(({ id }) => id)).toEqual(flatten(nodes).map(({ id }) => id));
  });

  it("finds paths, siblings and children and handles missing nodes", () => {
    const nodes = build(fixture());
    expect(getPathToItem({ current: nodes, targetId: "grandchild" })).toEqual(["first-root", "child"]);
    expect(getPathToItem({ current: nodes, targetId: "z-root", parentIds: ["outside"] })).toEqual(["outside"]);
    expect(getPathToItem({ current: nodes, targetId: "missing" })).toBeUndefined();
    expect(findNodeRecursive(nodes, "grandchild")?.id).toBe("grandchild");
    expect(findNodeRecursive([...nodes, { id: "no-children" }], "missing")).toBeUndefined();
    expect(getSameDepthNodes(flatten(nodes), "child").map(({ id }) => id)).toEqual(["child", "last-child"]);
    expect(getSameDepthNodes(flatten(nodes), "missing")).toEqual([]);
    expect(getSameDepthNodes([{ id: "orphan", parentId: "missing" }], "orphan")).toEqual([]);
    expect(getSameDepthNodes([raw("root", null, middle)], "root")).toEqual([raw("root", null, middle)]);
    expect(getChildrenNodes(nodes, "first-root")).toBe(nodes[0].children);
    expect(getChildrenNodes(nodes, "missing")).toEqual([]);
  });

  it("assigns ranks before, between, and after existing siblings", () => {
    const nodes = [raw("first", null, before), raw("middle", null, middle), raw("last", null, after)];
    expect(getNewRankAmongSiblings(nodes, "first")).toBe(lexoRank.previous(middle));
    expect(getNewRankAmongSiblings(nodes, "middle")).toBe(lexoRank.between(before, after));
    expect(getNewRankAmongSiblings(nodes, "last")).toBe(lexoRank.next(middle));
    expect(getNewRankAmongSiblings([nodes[0]], "first")).toBe(middle);
    expect(() => getNewRankAmongSiblings(nodes, "missing")).toThrow("node not found");
    const roots: TreeNode<object>[] = build(fixture());
    expect(getNewChildOrder(roots, "first-root")).toBe(lexoRank.next(after));
    expect(getNewChildOrder(roots, "z-root")).toBe(middle);
  });
});

it("orders equal ranks by ID even when the larger ID follows the smaller one", () => {
  const nodes = [raw("a", null, middle), raw("z", null, middle)];
  expect(lexoRank.sort(nodes, { orderField: "order" }).map(({ id }) => id)).toEqual(["a", "z"]);
});
