import { create } from "zustand";
import { closeSocket } from "@/lib/socket";
import { authApi, type AuthUser } from "./auth.api";
import type { LoginInput, RegisterInput } from "./auth.schemas";

type AuthState = {
  user: AuthUser | null;
  isCheckingSession: boolean;
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  setUser: (user: AuthUser) => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isCheckingSession: true,

  async register(input) {
    const { user } = await authApi.register(input);
    set({ user });
  },

  async login(input) {
    const { user } = await authApi.login(input);
    set({ user });
  },

  async logout() {
    set({ user: null });
    closeSocket();
    await authApi.logout().catch(() => {});
  },

  // /me refreshes the session by itself when the access cookie expired.
  async restoreSession() {
    try {
      const { user } = await authApi.me();
      set({ user });
    } catch {
      set({ user: null });
    } finally {
      set({ isCheckingSession: false });
    }
  },

  setUser(user) {
    set({ user });
  },
}));
