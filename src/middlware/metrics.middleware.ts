import { Request, Response, NextFunction } from "express";
import { httpREsponeDuration } from "../infra/metrics/metric";

export const metricsMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route?.path || req.path;
    const method = req.method;
    const statusCode = res.statusCode;

    httpREsponeDuration
      .labels(method, route, statusCode.toString())
      .observe(duration);
  });

  next();
};
