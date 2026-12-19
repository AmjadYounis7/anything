import { request } from "@/lib/http";
import type { LoginInput, ProfileInput, RegisterInput } from "./auth.schemas";

export class AuthUser {
  constructor(
    public id: number,
    public username: string,
    public email: string,
  ) {}
}

export class AuthSession {
  constructor(public user: AuthUser) {}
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

  me() {
    return request<{ user: AuthUser }>("/api/auth/me");
  },

  updateProfile(input: ProfileInput) {
    return request<{ user: AuthUser }>("/api/users/me", {
      method: "PATCH",
      body: input,
    });
  },

  logout() {
    return request<{ message: string }>("/api/auth/logout", { method: "POST" });
  },
};
