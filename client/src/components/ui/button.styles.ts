import { cn } from "./cn";

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "quiet" | "danger" | "spark";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-canvas shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_28px_-14px_rgb(60_140_170/0.95)] hover:brightness-110",
  secondary:
    "bg-secondary text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] hover:brightness-115",
  outline:
    "border border-line-strong bg-surface/60 text-ink hover:border-primary",
  quiet: "text-ink underline-offset-4 hover:underline",
  danger: "bg-danger text-canvas hover:brightness-105",
  spark:
    "bg-spark text-canvas shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_10px_28px_-14px_rgb(255_138_92/0.9)] hover:brightness-105",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-4",
  lg: "min-h-14 px-6 text-[17px]",
};

export const buttonClass = (
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  extra?: string,
) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-[filter,border-color] duration-200",
    "disabled:opacity-40",
    VARIANT[variant],
    SIZE[size],
    variant === "quiet" && "px-1",
    extra,
  );
