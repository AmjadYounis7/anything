import crypto from "node:crypto";
import { withTransaction } from "@/config/database";
import { env } from "@/config/env";
import { passwordResetRepository } from "@/repositories/passwordReset.repository";
import { refreshTokenRepository } from "@/repositories/refreshToken.repository";
import { userRepository } from "@/repositories/user.repository";
import type { LoginInput, ResetPasswordInput } from "@/schemas/auth.schema";
import type { ProfileInput } from "@/schemas/profile.schema";
import type { RegisterInput } from "@/schemas/register.schema";
import { mailService } from "@/services/mail.service";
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

  // Emails a link to choose a new password. It never tells the caller
  // whether the email has an account, so nobody can use it to find accounts.
  async requestPasswordReset(email: string): Promise<void> {
    if (!mailService.isSetUp) {
      throw new AppError(503, "Email is not set up on the server yet.");
    }

    const user = await userRepository.findByEmail(email);
    if (!user) return;
    // At most one email a minute per account.
    if (await passwordResetRepository.wasRequestedRecently(user.id)) return;

    const token = crypto.randomBytes(32).toString("hex");
    await passwordResetRepository.replaceForUser(user.id, sha256(token));

    // Not awaited: the reply takes the same time with or without an account.
    const link = `${env.clientUrl}/reset-password?token=${token}`;
    mailService
      .sendPasswordReset(user.email, user.username, link)
      .catch((error) =>
        console.error("Sending password reset email failed:", error),
      );
  },

  // The link works once. Changing the password logs out every device.
  async resetPassword(input: ResetPasswordInput): Promise<void> {
    await withTransaction(async (client) => {
      const userId = await passwordResetRepository.consume(
        sha256(input.token),
        client,
      );
      if (!userId) {
        throw new AppError(
          400,
          "This reset link is invalid or has expired. Ask for a new one.",
        );
      }
      await userRepository.setPasswordHash(
        userId,
        await hashPassword(input.password),
        client,
      );
      await refreshTokenRepository.deleteAllForUser(userId, client);
    });
  },

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await refreshTokenRepository.deleteByTokenHash(sha256(refreshToken));
  },
};
