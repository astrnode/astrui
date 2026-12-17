import { cn } from "../internal/cn.js";

export const SettingsPage = ({
  title,
  description,
  icon,
  titleBadge,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  titleBadge?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-8">
    <div className="flex flex-col gap-1 border-b border-surface-border pb-4">
      <div className="flex items-center gap-2 text-2xl font-semibold">
        <span className="flex items-center [&>svg]:h-7 [&>svg]:w-7">
          {icon}
        </span>
        <h2>{title}</h2>
        {titleBadge}
      </div>
      <p className="text-sm text-text-secondary">{description}</p>
    </div>
    {children}
  </div>
);

export const SettingsGroup = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="flex flex-col gap-1">
    <div className="mb-1 px-1">
      <h3 className="text-base font-semibold">{title}</h3>
    </div>
    <div className="overflow-hidden rounded-lg border border-surface-border bg-surface-default">
      {children}
    </div>
  </section>
);

export const SettingsTarget = ({
  id,
  highlighted = false,
  children,
  className,
}: {
  id: string;
  highlighted?: boolean;
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "scroll-mt-6 rounded-md outline-none transition-[background-color,box-shadow] duration-300",
        highlighted && "bg-accent/10 ring-1 ring-inset ring-accent",
        className,
      )}
      data-setting-item={id}
      tabIndex={-1}
    >
      {children}
    </div>
  );
};

export const SettingRow = ({
  id,
  highlighted = false,
  title,
  description,
  control,
  className,
}: {
  id: string;
  highlighted?: boolean;
  title: string;
  description?: string;
  control: React.ReactNode;
  className?: string;
}) => (
  <SettingsTarget
    id={id}
    highlighted={highlighted}
    className={cn(
      "flex min-h-16 flex-col justify-between gap-3 border-b border-surface-border px-4 py-3 last:border-b-0 sm:flex-row sm:items-center",
      className,
    )}
  >
    <div className="min-w-0">
      <div className="font-medium">{title}</div>
      {description && (
        <p className="text-sm text-text-secondary">{description}</p>
      )}
    </div>
    <div className="shrink-0">{control}</div>
  </SettingsTarget>
);
