import { z } from "../../lib/zod-openapi";

const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[0-9]/, "Must contain at least one number")
  .regex(/[!@#$%^&*]/, "Must contain at least one special character")
  .meta({
    example: "Password123!",
    description:
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  });

export const createUserSchema = z.object({
  fullName: z.string().min(2),
  email: z.email(),
  password: passwordSchema,
  role: z.enum(["USER", "ADMIN"]).default("USER"),
  birthdate: z.coerce.date().meta({
    example: "1990-01-01",
  }),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required").meta({
    example: "Password123!",
    description:
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  }),
});

export type LoginDto = z.infer<typeof loginSchema>;

export const userIdParam = z.object({
  id: z.string().min(1, "Invalid user id"),
});

export const paginateUsersParams = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  onlyActive: z.boolean().default(false),
});

export type PaginateUsersParams = z.infer<typeof paginateUsersParams>;
