import { Response } from "express";
import { AppError } from "../error/app-error";

export type SuccessResponse<T> = {
  data: T;
  success: true;
};

export function sendSuccessResponse<T>(
  res: Response,
  data: T,
  statusCode = 200,
) {
  const body: SuccessResponse<T> = {
    data,
    success: true,
  };
  return res.status(statusCode).json(body);
}

export type FailureResponse = {
  error: AppError;
  success: false;
};

export function sendFailureResponse(res: Response, error: AppError) {
  const body: FailureResponse = {
    error,
    success: false,
  };
  return res.status(error.statusCode).json(body);
}

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};
