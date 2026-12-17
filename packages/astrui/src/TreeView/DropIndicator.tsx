import type { Instruction } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";
import { cn } from "../internal/cn.js";

export function DropIndicator({ instruction }: { instruction: Instruction }) {
  const blocked = instruction.type === "instruction-blocked";
  const target =
    instruction.type === "instruction-blocked"
      ? instruction.desired
      : instruction;
  const level =
    target.type === "reparent" ? target.desiredLevel : target.currentLevel;
  const style = { insetInlineStart: level * target.indentPerLevel };
  const color = blocked ? "border-orange-500" : "border-accent";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute end-0 z-10",
        target.type === "make-child"
          ? "inset-y-0 rounded border-2"
          : target.type === "reorder-above"
            ? "top-0 border-t-2"
            : "bottom-0 border-b-2",
        color,
      )}
      style={style}
    />
  );
}
