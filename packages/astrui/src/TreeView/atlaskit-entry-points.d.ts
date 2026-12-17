// Atlaskit exposes these entry points as directories with their own package.json.
// Use the pinned packages' CommonJS files for native ESM resolution and their public types.
declare module "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/combine.js" {
  export { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
}

declare module "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/adapter.js" {
  export {
    draggable,
    dropTargetForElements,
    monitorForElements,
  } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
}

declare module "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/pointer-outside-of-preview.js" {
  export { pointerOutsideOfPreview } from "@atlaskit/pragmatic-drag-and-drop/element/pointer-outside-of-preview";
}

declare module "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/set-custom-native-drag-preview.js" {
  export { setCustomNativeDragPreview } from "@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview";
}

declare module "@atlaskit/pragmatic-drag-and-drop-hitbox/dist/cjs/tree-item.js" {
  export {
    attachInstruction,
    extractInstruction,
  } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";
}
