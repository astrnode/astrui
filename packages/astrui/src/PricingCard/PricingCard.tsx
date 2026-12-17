import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../internal/cn.js";

export type PricingCardProps = HTMLAttributes<HTMLElement> & {
  title: string;
  description: string;
  price: ReactNode;
  priceSuffix: string;
  features: readonly string[];
  action?: ReactNode;
  badge?: string;
  emphasized?: boolean;
};

export const PricingCard = ({
  title,
  description,
  price,
  priceSuffix,
  features,
  action,
  badge,
  emphasized = false,
  className,
  ...props
}: PricingCardProps) => (
  <article
    className={cn(
      "relative flex h-full min-h-[32rem] w-full flex-col overflow-hidden rounded-3xl border bg-surface-default p-6 shadow-sm md:p-8",
      emphasized
        ? "border-accent shadow-lg ring-1 ring-accent/30"
        : "border-surface-border",
      className,
    )}
    {...props}
  >
    {badge && (
      <div className="absolute right-5 top-5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
        {badge}
      </div>
    )}

    <div className="pr-20">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-3 min-h-12 text-sm leading-6 text-text-secondary">
        {description}
      </p>
    </div>

    <div className="mt-7 flex items-end gap-2">
      <div className="text-5xl font-semibold tracking-tight">{price}</div>
      <div className="pb-1.5 text-sm text-text-secondary">{priceSuffix}</div>
    </div>

    {action && <div className="mt-7">{action}</div>}

    <div className="my-7 border-t border-surface-border" />

    <ul className="flex flex-col gap-4" aria-label={`${title} features`}>
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-3 text-sm leading-6">
          <span aria-hidden="true" className="shrink-0 font-semibold text-accent before:content-['✓']" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  </article>
);
