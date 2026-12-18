import { useAuthStore } from "@/features/auth/auth.store";

export function useStartLink() {
  const isLoggedIn = useAuthStore((state) => state.user !== null);

  return isLoggedIn
    ? { isLoggedIn, to: "/dashboard", label: "Open your dashboard" }
    : { isLoggedIn, to: "/register", label: "Create an account" };
}
