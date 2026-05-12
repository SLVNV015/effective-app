import { UserContext } from "../../types/user-context.type";
import * as jwt from "jsonwebtoken";
import { envSchema } from "../../config/config";
import { AppError } from "../../common/error/app-error";

export class AuthService {
  constructor() {}

  private get _env() {
    return envSchema.parse(process.env);
  }

  private _blockedUsers: Set<string> = new Set();

  public addToBlockedUsers(id: string) {
    this._blockedUsers.add(id);
  }

  public isBlocked(id: string) {
    return this._blockedUsers.has(id);
  }

  async getAccessToken(data: UserContext): Promise<string> {
    return jwt.sign(data, this._env.ACCESS_JWT_SECRET, {
      expiresIn: this._env.ACCESS_JWT_EXPIRES_IN,
    } as jwt.SignOptions);
  }

  async getRefreshToken(data: UserContext): Promise<string> {
    return jwt.sign(data, this._env.REFRESH_JWT_SECRET, {
      expiresIn: this._env.REFRESH_JWT_EXPIRES_IN,
    } as jwt.SignOptions);
  }

  async verifyAccessToken(token: string): Promise<UserContext> {
    try {
      return jwt.verify(token, this._env.ACCESS_JWT_SECRET) as UserContext;
    } catch (error) {
      this._errorHandler(error);
      throw new Error("Unreachable");
    }
  }

  async verifyRefreshToken(token: string): Promise<UserContext> {
    try {
      return jwt.verify(token, this._env.REFRESH_JWT_SECRET) as UserContext;
    } catch (error) {
      this._errorHandler(error);
      throw new Error("Unreachable");
    }
  }

  async getTokenPair(
    user: UserContext,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = await this.getAccessToken(user);
    const refreshToken = await this.getRefreshToken(user);
    return { accessToken, refreshToken };
  }

  private _errorHandler(error: unknown): never {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(
        `JWT expired: ${error.message}, expiredAt: ${error.expiredAt}`,
        401,
      );
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError(`JWT invalid token: ${error.message}`, 401);
    } else {
      throw new AppError(`JWT error: ${error}`, 401);
    }
  }
}
