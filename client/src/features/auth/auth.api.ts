import { request } from "@/lib/http";
import type { LoginInput, RegisterInput } from "./auth.schemas";

export class AuthUser {
  constructor(
    public id: number,
    public username: string,
    public email: string,
  ) {}
}

export class AuthSession {
  constructor(
    public user: AuthUser,
    public accessToken: string,
  ) {}
}

export const authApi = {
  register(input: RegisterInput) {
    return request<AuthSession>("/api/auth/register", {
      method: "POST",
      body: {
        username: input.username,
        email: input.email,
        password: input.password,
      },
    });
  },

  login(input: LoginInput) {
    return request<AuthSession>("/api/auth/login", {
      method: "POST",
      body: input,
    });
  },

  refresh() {
    return request<{ accessToken: string }>("/api/auth/refresh", {
      method: "POST",
    });
  },

  me(accessToken: string) {
    return request<{ user: AuthUser }>("/api/auth/me", { token: accessToken });
  },

  logout() {
    return request<{ message: string }>("/api/auth/logout", { method: "POST" });
  },
};
