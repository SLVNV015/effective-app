import { NextFunction, Request, Response } from "express";
import { UserService } from "./user.service";
import {
  createUserSchema,
  loginSchema,
  paginateUsersParams,
  userIdParam,
} from "./user.schema";
import { sendSuccessResponse } from "../../common/types/response";
import { CookieOpt } from "../../config/cookie";
import { UnauthorizedError } from "../../common/error/app-error";

export class UserController {
  constructor(private readonly _userService: UserService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = createUserSchema.parse(req.body);
      const user = await this._userService.register(body);
      sendSuccessResponse(res, user, 201);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = loginSchema.parse(req.body);
      const { accessToken, refreshToken, userId } =
        await this._userService.login(body);
      res.cookie("refreshToken", refreshToken, CookieOpt);
      sendSuccessResponse(res, { accessToken, userId });
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const parcedId = userIdParam.parse({ id });
      const user = await this._userService.getById(parcedId.id);
      sendSuccessResponse(res, user);
    } catch (error) {
      next(error);
    }
  };

  getUserList = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit } = req.query;
      const params = paginateUsersParams.parse({ page, limit });
      const users = await this._userService.getAll(params);
      sendSuccessResponse(res, users);
    } catch (error) {
      next(error);
    }
  };

  blockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const parcedId = userIdParam.parse({ id });
      await this._userService.block(parcedId.id);
      sendSuccessResponse(res, { message: "User blocked successfully" });
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.cookies;
      if (!refreshToken) {
        throw new UnauthorizedError("Refresh token not found");
      }
      const pair =
        await this._userService.getAccessTokenFromRefresh(refreshToken);
      res.cookie("refreshToken", pair.refreshToken, CookieOpt);
      sendSuccessResponse(res, { accessToken: pair.accessToken });
    } catch (error) {
      next(error);
    }
  };
}
