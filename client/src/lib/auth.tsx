import { useMemo, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import type { AuthUser } from "@/features/auth/auth.api";
import { useAuthStore } from "@/features/auth/auth.store";
import { Spinner } from "@/components/ui";
import type { User } from "./types";

const DEFAULT_COLOR = "#ff8a5c";

function toUser(user: AuthUser): User {
  return {
    id: String(user.id),
    username: user.username,
    email: user.email,
    chatId: user.username.toLowerCase(),
    color: DEFAULT_COLOR,
  };
}

export function useAuth() {
  const authUser = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const logout = useAuthStore((state) => state.logout);
  const reloadUser = useAuthStore((state) => state.reloadUser);

  const user = useMemo(() => (authUser ? toUser(authUser) : null), [authUser]);
  const refresh = () => {
    reloadUser().catch(() => {});
  };

  return { user, login, register, logout, refresh };
}

export function useUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error("useUser needs a signed-in user");
  return user;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isCheckingSession = useAuthStore((state) => state.isCheckingSession);
  const location = useLocation();
  console.log("RequireAuth: user", user);
  if (isCheckingSession) {
    return (
      <div
        role="status"
        aria-label="Loading"
        className="flex min-h-dvh items-center justify-center"
      >
        <Spinner className="size-12 text-spark" />
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return children;
}
