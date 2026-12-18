import { Link, useSearchParams } from "react-router";

export function SwitchLink({ to, label }: { to: string; label: string }) {
  const [params] = useSearchParams();
  const query = params.toString() ? `?${params}` : "";

  return (
    <Link
      to={`${to}${query}`}
      className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
    >
      {label}
    </Link>
  );
}
