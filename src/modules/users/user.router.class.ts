import { Router } from "express";
import { UserController } from "./user.controller";
import { AuthMiddleWare } from "../../middlware/auth.middleware";
import { requeredAdmin } from "../../middlware/role.middleware";
import { authRateLimiter } from "../../middlware/rate-limit.middleware";

export class UserRouter {
  private readonly _router: Router;

  constructor(
    private readonly _userController: UserController,
    private readonly _authMiddleware: AuthMiddleWare,
  ) {
    this._router = Router();
    this._setupRoutes();
  }

  private _setupRoutes(): void {
    // Public routes
    this._router.post("/register", authRateLimiter, this._userController.register);
    this._router.post("/login", authRateLimiter, this._userController.login);
    this._router.post("/auth-refresh", authRateLimiter, this._userController.refreshToken);

    // Protected routes
    this._router.get(
      "/:id",
      this._authMiddleware.authenticate,
      this._userController.getUserById,
    );

    this._router.get(
      "/",
      this._authMiddleware.authenticate,
      requeredAdmin,
      this._userController.getUserList,
    );

    this._router.put(
      "/:id/block",
      this._authMiddleware.authenticate,
      requeredAdmin,
      this._userController.blockUser,
    );
  }

  public getRouter(): Router {
    return this._router;
  }
}
