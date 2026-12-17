import React, { useState, useEffect } from "react";
import { cn } from "../internal/cn.js";
import { Image } from "../Image/index.js";

interface CardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, ...props }) => {
  const { className, ...rest } = props;
  return (
    <button
      type="button"
      className={cn(
        "group relative h-96 w-64 overflow-hidden rounded",
        className,
      )}
      {...rest}
    >
      <div className="relative h-full">{children}</div>
    </button>
  );
};

export type CardImageProps = {
  src: string;
  blurDataUrl?: string;
  alt?: string;
};

export const CardImage = (props: CardImageProps) => {
  const { src, blurDataUrl, alt } = props;
  return (
    <div className="absolute inset-0 transform transition-transform duration-300 ease-in-out group-hover:scale-110">
      <Image alt={alt} src={src} blurDataUrl={blurDataUrl} />
    </div>
  );
};

export const CardDetails = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="absolute bottom-0 left-0 h-20 w-full bg-black/50 p-2 text-left text-white backdrop-blur">
      {children}
    </div>
  );
};
export const CardText = ({ children }: { children: React.ReactNode }) => {
  return <div className="text-lg">{children}</div>;
};
