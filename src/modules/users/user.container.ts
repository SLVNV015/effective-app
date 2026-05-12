import prismaCLient from "../../infra/db/prisma-client";
import { AuthService } from "./auth.service";
import { UserController } from "./user.controller";
import { UserRepositoryImpl } from "./user.repository.impl";
import { UserService } from "./user.service";
import { AuthMiddleWare } from "../../middlware/auth.middleware";
import { UserRouter } from "./user.router.class";

export const userContainerBuild = () => {
  const db = prismaCLient;
  const userRepo = new UserRepositoryImpl(db);
  const authService = new AuthService();
  const userService = new UserService(userRepo, authService);
  const userCtrl = new UserController(userService);
  const authMiddleware = new AuthMiddleWare(authService);
  const userRouter = new UserRouter(userCtrl, authMiddleware);

  return { userRouter };
};
