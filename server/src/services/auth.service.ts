import { refreshTokenRepository } from "@/repositories/refreshToken.repository";
import { userRepository } from "@/repositories/user.repository";
import type { LoginInput } from "@/schemas/auth.schema";
import type { ProfileInput } from "@/schemas/profile.schema";
import type { RegisterInput } from "@/schemas/register.schema";
import { AppError } from "@/utils/AppError";
import { sha256 } from "@/utils/hash";
import { hashPassword, verifyPassword } from "@/utils/password";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "@/utils/tokens";

async function createTokens(userId: number) {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);
  await refreshTokenRepository.create(userId, sha256(refreshToken));
  return { accessToken, refreshToken };
}

async function checkNameAndEmailAreFree(
  username: string,
  email: string,
  userId = 0,
) {
  if (await userRepository.emailExists(email, userId)) {
    throw new AppError(409, "Email already in use");
  }
  if (await userRepository.usernameExists(username, userId)) {
    throw new AppError(409, "Username already taken");
  }
}

export const authService = {
  async register(input: RegisterInput) {
    await checkNameAndEmailAreFree(input.username, input.email);

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.create(
      input.username,
      input.email,
      passwordHash,
    );

    return { user, ...(await createTokens(user.id)) };
  },

  // Returns null for a wrong email or password, so both look the same.
  async login(input: LoginInput) {
    const found = await userRepository.findPasswordHash({ email: input.email });
    if (!found || !(await verifyPassword(input.password, found.hash))) {
      return null;
    }

    const user = await userRepository.findById(found.id);
    if (!user) return null;

    return { user, ...(await createTokens(user.id)) };
  },

  // Swaps a valid refresh token for a new pair. Each token works only once.
  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) return null;

    let userId: number;
    try {
      userId = verifyRefreshToken(refreshToken).userId;
    } catch {
      return null;
    }

    const deleted = await refreshTokenRepository.deleteByTokenHash(
      sha256(refreshToken),
    );
    if (deleted === 0) return null;

    return createTokens(userId);
  },

  async getUser(userId: number) {
    return userRepository.findById(userId);
  },

  async updateProfile(userId: number, input: ProfileInput) {
    const found = await userRepository.findPasswordHash({ id: userId });
    if (!found || !(await verifyPassword(input.currentPassword, found.hash))) {
      throw new AppError(400, "Current password is wrong.");
    }

    await checkNameAndEmailAreFree(input.username, input.email, userId);

    return userRepository.update(userId, {
      username: input.username,
      email: input.email,
      passwordHash: input.newPassword
        ? await hashPassword(input.newPassword)
        : undefined,
    });
  },

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await refreshTokenRepository.deleteByTokenHash(sha256(refreshToken));
  },
};
