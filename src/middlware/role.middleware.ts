import { Request, Response, NextFunction } from "express";
import { USER_ROLE } from "../common/const/user-data";
import { ForbiddenError, UnauthorizedError } from "../common/error/app-error";

export const roleMiddleware = (roles: USER_ROLE[]) => {
  return (req: Request, _: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) {
      next(new UnauthorizedError());
      return;
    }
    if (roles.includes(user.role as USER_ROLE)) {
      next();
    } else {
      next(new ForbiddenError("Access denied"));
    }
  };
};

export const requeredAdmin = roleMiddleware(["ADMIN" as USER_ROLE]);
