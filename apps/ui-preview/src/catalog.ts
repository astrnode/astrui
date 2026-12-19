import { newComponents } from "./docs/newComponents";
import { forms } from "./docs/forms";
import { layout } from "./docs/layout";
import { media } from "./docs/media";
import { navigation } from "./docs/navigation";
import { overlays } from "./docs/overlays";
import { primitives } from "./docs/primitives";
import { reference } from "./docs/reference";
import type { ComponentDoc } from "./docs/types";

export const catalog: readonly ComponentDoc[] = [
  ...primitives,
  ...forms,
  ...overlays,
  ...layout,
  ...navigation,
  ...media,
  ...reference,
  ...newComponents,
].sort((a, b) => a.name.localeCompare(b.name, "en"));

export function componentPath(slug: string) {
  return `/components/${slug}`;
}
