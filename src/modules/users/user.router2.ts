import { NextFunction, Request, Response, Router } from "express";
import { AuthService } from "./auth.service";
import { UserController } from "./user.controller";
import {
  authRateLimiter,
  generalRateLimiter,
} from "../../middlware/rate-limit.middleware";
import { AuthMiddleWare } from "../../middlware/auth.middleware";
import { requeredAdmin } from "../../middlware/role.middleware";

export class UserRouter {
  private _router: Router;
  constructor(
    private readonly _authServie: AuthService,
    private readonly _userController: UserController,
    private readonly _authMiddleware: AuthMiddleWare,
  ) {
    this._router = Router();
    this._authMiddleware = new AuthMiddleWare(this._authServie);
  }

  public async buildRouter() {
    this._register();
    this._login();
    this._getUserById();
    this._getUserList();
    this._blockUser();
    this._refreshToken();
    return this._router;
  }

  private _register() {
    this._router.post(
      "/register",
      (req: Request, res: Response, next: NextFunction) => {
        authRateLimiter(req, res, next);
        this._userController.register(req, res, next);
      },
    );
  }

  private _login() {
    this._router.post(
      "/login",
      (req: Request, res: Response, next: NextFunction) => {
        authRateLimiter(req, res, next);
        this._userController.login(req, res, next);
      },
    );
  }

  private _getUserById() {
    this._router.get(
      "/:id",
      (req: Request, res: Response, next: NextFunction) => {
        generalRateLimiter(req, res, next);
        this._authMiddleware.authenticate(req, res, next);
        this._userController.getUserById(req, res, next);
      },
    );
  }

  private _getUserList() {
    this._router.get("/", (req: Request, res: Response, next: NextFunction) => {
      this._authMiddleware.authenticate(req, res, next);
      requeredAdmin(req, res, next);
      this._userController.getUserList(req, res, next);
    });
  }

  private _blockUser() {
    this._router.put(
      "/:id/block",
      (req: Request, res: Response, next: NextFunction) => {
        this._authMiddleware.authenticate(req, res, next);
        this._userController.blockUser(req, res, next);
      },
    );
  }

  private _refreshToken() {
    this._router.get(
      "/refresh-token",
      (req: Request, res: Response, next: NextFunction) => {
        authRateLimiter(req, res, next);
        this._userController.refreshToken(req, res, next);
      },
    );
  }
}
