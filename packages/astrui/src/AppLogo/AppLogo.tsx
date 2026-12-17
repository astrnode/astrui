import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../internal/cn.js";

export type AppLogoProps = Omit<
  ComponentPropsWithoutRef<"img">,
  "src" | "alt"
> & {
  src: string;
  alt: string;
  size?: number;
  invertInDark?: boolean;
};

export function AppLogo({
  src,
  alt,
  size = 32,
  invertInDark,
  className,
  ...props
}: AppLogoProps) {
  return (
    <img
      width={size}
      height={size}
      {...props}
      src={src}
      alt={alt}
      className={cn("object-contain", invertInDark && "dark:invert", className)}
    />
  );
}
