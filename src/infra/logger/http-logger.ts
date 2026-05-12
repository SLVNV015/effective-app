import pinoHttp from "pino-http";
import { logger } from "./logger";
import { stdSerializers } from "pino";
import { randomUUID } from "node:crypto";

export const httpLogger = pinoHttp({
  logger: logger,
  autoLogging: {
    ignore: (req) => {
      const url = req.url || "";
      return url === "/healthz" || url === "/metrics";
    },
  },
  customSuccessMessage(req, res, responseTime) {
    return `${req.method} ${req.url} ${res.statusCode} ${responseTime}ms success`;
  },
  customErrorMessage(req, res, error) {
    return `${req.method} ${req.url} ${res.statusCode} message:${error.message} `;
  },
  genReqId: (req) => req.headers["x-request-id"] || randomUUID(),
  customProps: (req) => ({
    requestId: req.id,
  }),
  serializers: {
    req(req) {
      return {
        method: req.method,
        url: req.url,
      };
    },
    err: stdSerializers.err,
  },
});
