import { Link } from "react-router";

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#3c8caa" />
      <path
        d="M12 10.5 7 16l5 5.5M20 10.5l5 5.5-5 5.5"
        stroke="#04090b"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.6 8.5 14.4 23.5"
        stroke="#ff8a5c"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ to = "/" }: { to?: string }) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <Link
      to={to}
      onClick={scrollToTop}
      className="font-display flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-tight"
    >
      <LogoMark />
      <span>CodeCollab</span>
    </Link>
  );
}
