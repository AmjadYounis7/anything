import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { PageSpinner } from "@/components/ui";
import { useAuthStore } from "../auth.store";

export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const isCheckingSession = useAuthStore((state) => state.isCheckingSession);
  const location = useLocation();

  if (isCheckingSession) {
    return <PageSpinner />;
  }

  if (!user) {
    const next = location.pathname;
    return <Navigate to={`/login?next=${next}`} />;
  }

  return children;
}
