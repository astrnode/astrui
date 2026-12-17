import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../internal/cn.js";

export type TableOfContentsHeading = {
  id: string;
  title: string;
  level?: number;
};

export type TableOfContentsProps = Omit<
  ComponentPropsWithoutRef<"nav">,
  "children" | "title"
> & {
  headings: readonly TableOfContentsHeading[];
  title?: string;
};

export function TableOfContents({
  headings,
  title = "On this page",
  className,
  ...props
}: TableOfContentsProps) {
  if (headings.length === 0) return null;

  const firstLevel = headings.reduce(
    (lowest, { level = 1 }) => Math.min(lowest, level),
    Infinity,
  );

  return (
    <nav
      aria-label={title}
      {...props}
      className={cn("min-w-0 text-sm text-surface-text", className)}
    >
      <p className="mb-2 font-semibold">{title}</p>
      <ul className="space-y-1">
        {headings.map(({ id, title, level = 1 }) => (
          <li
            key={id}
            style={{ paddingInlineStart: `${level - firstLevel}rem` }}
          >
            <a
              href={`#${encodeURIComponent(id)}`}
              className="block rounded py-1 text-surface-text/75 hover:text-surface-text focus-visible:outline-2 focus-visible:outline-accent"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
