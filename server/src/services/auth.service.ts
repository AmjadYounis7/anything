import { refreshTokenRepository } from "@/repositories/refreshToken.repository";
import { sha256 } from "@/utils/hash";

export const authService = {
  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await refreshTokenRepository.deleteByTokenHash(sha256(refreshToken));
  },
};
