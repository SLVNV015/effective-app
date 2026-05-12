import { app } from "./app";
import { envSchema } from "./config/config";
import { disconnectPrisma } from "./infra/db/prisma-client";
import { logger } from "./infra/logger/logger";
import { Server } from "http";

const env = envSchema.parse(process.env);

let server: Server | null = null;
let isShuttingDown = false;

const gracefulShutdown = async (signal: string) => {
  if (isShuttingDown) {
    logger.warn(`Received duplicate ${signal} signal, forcing shutdown`);
    process.exit(1);
  }

  isShuttingDown = true;
  logger.info(`Received ${signal} signal, starting graceful shutdown`);

  if (server) {
    server.close(async (err) => {
      if (err) {
        logger.error({ err }, "Error closing HTTP server");
        process.exit(1);
      }

      logger.info("HTTP server closed");

      try {
        await disconnectPrisma();
        logger.info("Prisma disconnected");
        process.exit(0);
      } catch (error) {
        logger.error({ error }, "Error disconnecting Prisma");
        process.exit(1);
      }
    });

    setTimeout(() => {
      logger.error("Forcing shutdown due to timeout");
      process.exit(1);
    }, 30000);
  } else {
    process.exit(0);
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("uncaughtException", (error) => {
  logger.error({ error }, "Uncaught exception");
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "Unhandled promise rejection");
  gracefulShutdown("unhandledRejection");
});

server = app.listen(env.PORT, () => {
  logger.info(`Server started on port ${env.PORT} in ${env.NODE_ENV} mode`);
});
