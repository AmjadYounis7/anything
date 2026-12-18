import { create } from "zustand";
import { authApi, type AuthUser } from "./auth.api";
import type { LoginInput, RegisterInput } from "./auth.schemas";

type AuthState = {
  user: AuthUser | null;
  isCheckingSession: boolean;
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  reloadUser: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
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
    await authApi.logout().catch(() => {});
  },

  async restoreSession() {
    try {
      await authApi.refresh();
      const { user } = await authApi.me();
      set({ user });
    } catch {
      set({ user: null });
    } finally {
      set({ isCheckingSession: false });
    }
  },

  async reloadUser() {
    const { user } = await authApi.me();
    set({ user });
  },
}));
