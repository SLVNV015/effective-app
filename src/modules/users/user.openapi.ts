import { z } from "../../lib/zod-openapi";
import {
  createUserSchema,
  loginSchema,
  userIdParam,
  paginateUsersParams,
} from "./user.schema";

// Расширяем существующие схемы с OpenAPI метаданными
export const registerRequestSchema = createUserSchema.openapi({
  ref: "RegisterRequest",
  description: "Данные для регистрации нового пользователя",
});

export const loginRequestSchema = loginSchema.openapi({
  ref: "LoginRequest",
  description: "Данные для входа в систему",
});

export const userIdParamSchema = userIdParam.openapi({
  ref: "UserIdParam",
  description: "Параметр ID пользователя",
});

export const paginateUsersParamsSchema = paginateUsersParams.openapi({
  ref: "PaginateUsersParams",
  description: "Параметры пагинации списка пользователей",
});

// Response схемы
export const userResponseSchema = z
  .object({
    id: z.string(),
    email: z.string().email(),
    fullName: z.string(),
    birthdate: z.string(),
    role: z.enum(["USER", "ADMIN"]),
    status: z.enum(["ACTIVE", "INACTIVE"]),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi({
    ref: "User",
    description: "Данные пользователя",
  });

export const authResponseSchema = z
  .object({
    success: z.boolean(),
    data: z.object({
      accessToken: z.string(),
      userId: z.string(),
    }),
  })
  .openapi({
    ref: "AuthResponse",
    description: "Ответ с токеном доступа",
  });

export const userDataResponseSchema = z
  .object({
    success: z.boolean(),
    data: userResponseSchema,
  })
  .openapi({
    ref: "UserDataResponse",
    description: "Ответ с данными пользователя",
  });

export const usersListResponseSchema = z
  .object({
    success: z.boolean(),
    data: z.object({
      items: z.array(userResponseSchema),
      total: z.number(),
      page: z.number(),
      limit: z.number(),
      hasMore: z.boolean(),
    }),
  })
  .openapi({
    ref: "UsersListResponse",
    description: "Ответ со списком пользователей",
  });

export const errorResponseSchema = z
  .object({
    success: z.boolean(),
    error: z.object({
      message: z.string(),
      statusCode: z.number(),
    }),
  })
  .openapi({
    ref: "ErrorResponse",
    description: "Ответ с ошибкой",
  });

export const blockUserResponseSchema = z
  .object({
    success: z.boolean(),
    data: z.object({
      message: z.string(),
    }),
  })
  .openapi({
    ref: "BlockUserResponse",
    description: "Ответ при блокировке пользователя",
  });
