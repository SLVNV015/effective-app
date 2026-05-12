import express, { Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import { register } from "./infra/metrics/metric";
import { userContainerBuild } from "./modules/users/user.container";
import { errorHandlerMiddleWare } from "./middlware/error.middleware";
import { asyncLocalStorageMiddleware } from "./middlware/als.middleware";
import cookieParser from "cookie-parser";
import { httpLogger } from "./infra/logger/http-logger";
import { metricsMiddleware } from "./middlware/metrics.middleware";
import { swaggerDocument } from "./config/swagger-zod";
import swaggerUi from "swagger-ui-express";

const app = express();

/** Middlewares chain: Security -> Parsers -> ALS -> Logger -> Metrics -> Routes -> Error handler */
/** Security */
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }),
);

/** Body parser */
app.use(express.json());
/** Urlencoded */
app.use(express.urlencoded({ extended: true }));
/** Cookie */
app.use(cookieParser());

/** Async local storage */
app.use(asyncLocalStorageMiddleware);

/** Logger */
app.use(httpLogger);

/** Metrics */
app.use(metricsMiddleware);

/** Health */
app.get("/healthz", (_, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

/** Metrics prometheus */
app.get("/metrics", async (_, res) => {
  res.set("Content-Type", register.contentType);
  res.send(await register.metrics());
});

/** Routes */
const { userRouter } = userContainerBuild();
app.use("/api/users", userRouter.getRouter());

/** Swagger */
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

/** 404 on not found */
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: { message: "Route not found", code: "NOT_FOUND" },
  });
});

/** Error intercept */
app.use(errorHandlerMiddleWare);

export { app };
