import type { User } from "@/models/user.model";
import { refreshTokenRepository } from "@/repositories/refreshToken.repository";
import { userRepository } from "@/repositories/user.repository";
import type { RegisterInput } from "@/schemas/register.schema";
import { AppError } from "@/utils/AppError";
import { sha256 } from "@/utils/hash";
import { hashPassword } from "@/utils/password";

export const authService = {
  async register(input: RegisterInput): Promise<User> {
    if (await userRepository.emailExists(input.email)) {
      throw new AppError(409, "Email already in use");
    }

    if (await userRepository.usernameExists(input.username)) {
      throw new AppError(409, "Username already taken");
    }

    const passwordHash = await hashPassword(input.password);

    return userRepository.create(input.username, input.email, passwordHash);
  },

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await refreshTokenRepository.deleteByTokenHash(sha256(refreshToken));
  },
};
