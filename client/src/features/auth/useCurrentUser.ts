import { useAuthStore } from "./auth.store";

export function useCurrentUser() {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("useCurrentUser needs a signed-in user");
  return user;
}
