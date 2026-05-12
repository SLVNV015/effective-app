import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../common/error/app-error";
import { AuthService } from "../modules/users/auth.service";
import { logger } from "../infra/logger/logger";
import { userStorage } from "../common/als/context.als";

export class AuthMiddleWare {
  constructor(private readonly _authService: AuthService) {}

  authenticate = async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        next(new UnauthorizedError());
        return;
      }

      const token = authHeader.split(" ")[1];
      if (!token) {
        next(new UnauthorizedError("No Auth token was found"));
        return;
      }

      const data = await this._authService.verifyAccessToken(token);
      if (this._authService.isBlocked(data.id)) {
        next(new UnauthorizedError("User is blocked"));
        return;
      }
      req.user = data;

      userStorage.run(data, next);
    } catch (error) {
      logger.error({ err: error, message: "Auth middleware error" });
      next(error);
    }
  };
}
