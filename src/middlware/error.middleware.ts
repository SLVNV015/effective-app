import { NextFunction, Request, Response } from "express";
import { sendFailureResponse } from "../common/types/response";
import { AppError } from "../common/error/app-error";
import { ZodError } from "zod";
import { logger } from "../infra/logger/logger";

export const errorHandlerMiddleWare = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    sendFailureResponse(res, err);
    return;
  }

  if (err instanceof ZodError) {
    sendFailureResponse(res, new AppError(err.message, 422));
    return;
  }

  logger.error({ err, message: "Unhandled error" });
  sendFailureResponse(res, new AppError(err.message, 500));
};
