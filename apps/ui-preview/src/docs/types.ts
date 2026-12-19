export type ComponentExample = {
  id: string;
  title: string;
  source: string;
  description?: string;
  matrix?: boolean;
  showInteraction?: boolean;
};

export type ComponentDoc = {
  slug: string;
  name: string;
  exports: string;
  description: string;
  examples: readonly ComponentExample[];
  aliases?: readonly string[];
  isNew?: boolean;
};

export type AppearanceProps = {
  accent: string;
  defaultAccent: string;
  onAccentChange: (color: string) => void;
};

export function example(
  id: string,
  title: string,
  source: string,
  description?: string,
): ComponentExample {
  return { id, title, source, description };
}

export function component(
  slug: string,
  name: string,
  description: string,
  examples: ComponentExample[],
  exports = name,
  aliases?: string[],
): ComponentDoc {
  return { slug, name, description, examples, exports, aliases };
}
