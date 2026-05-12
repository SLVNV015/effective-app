import { NextFunction, Request, Response } from "express";
import { userStorage } from "../common/als/context.als";

export const asyncLocalStorageMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const userCtx = req.user;
  if (!userCtx) {
    next();
    return;
  }
  userStorage.run(userCtx, next);
};
