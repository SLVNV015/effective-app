import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  ACCESS_JWT_SECRET: z.string(),
  REFRESH_JWT_SECRET: z.string(),
  ACCESS_JWT_EXPIRES_IN: z.string().default("15m"),
  REFRESH_JWT_EXPIRES_IN: z.string().default("30d"),
  DATABASE_URL: z.string(),
  PORT: z.coerce.number().default(3500),
});

export type EnvName = keyof z.infer<typeof envSchema>;
