import { create } from "zustand";
import { authApi, type AuthUser } from "./auth.api";
import type { LoginInput, RegisterInput } from "./auth.schemas";

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  isCheckingSession: boolean;
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  reloadUser: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  accessToken: null,
  isCheckingSession: true,

  async register(input) {
    const { user, accessToken } = await authApi.register(input);
    set({ user, accessToken });
  },

  async login(input) {
    const { user, accessToken } = await authApi.login(input);
    set({ user, accessToken });
  },

  async logout() {
    set({ user: null, accessToken: null });
    await authApi.logout().catch(() => {});
  },

  async restoreSession() {
    try {
      const { accessToken } = await authApi.refresh();
      const { user } = await authApi.me(accessToken);
      set({ user, accessToken });
    } catch {
      set({ user: null, accessToken: null });
    } finally {
      set({ isCheckingSession: false });
    }
  },

  async reloadUser() {
    const { accessToken } = get();
    if (!accessToken) return;

    const { user } = await authApi.me(accessToken);
    set({ user });
  },
}));
