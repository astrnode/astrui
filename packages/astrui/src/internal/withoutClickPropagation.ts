import type { MouseEventHandler } from "react";

export function withoutClickPropagation(
  onClick?: MouseEventHandler<HTMLButtonElement>,
): MouseEventHandler<HTMLButtonElement> {
  return (event) => {
    event.stopPropagation();
    onClick?.(event);
  };
}
