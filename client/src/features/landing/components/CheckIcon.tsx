type CheckIconProps = { size?: number; label?: string; className?: string };

export function CheckIcon({ size = 20, label, className }: CheckIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <path d="M4 10.5l4 4L16 6" stroke="#9fe3c9" strokeWidth="2" />
    </svg>
  );
}
