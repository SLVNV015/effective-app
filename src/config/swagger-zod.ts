import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from "@asteasolutions/zod-to-openapi";
import {
  registerRequestSchema,
  loginRequestSchema,
  authResponseSchema,
  userDataResponseSchema,
  usersListResponseSchema,
  errorResponseSchema,
  blockUserResponseSchema,
  userIdParamSchema,
  paginateUsersParamsSchema,
} from "../modules/users/user.openapi";

const registry = new OpenAPIRegistry();

// Регистрируем все схемы
registry.register("RegisterRequest", registerRequestSchema);
registry.register("LoginRequest", loginRequestSchema);
registry.register("AuthResponse", authResponseSchema);
registry.register("UserDataResponse", userDataResponseSchema);
registry.register("UsersListResponse", usersListResponseSchema);
registry.register("ErrorResponse", errorResponseSchema);
registry.register("BlockUserResponse", blockUserResponseSchema);

// Регистрируем пути (routes)
registry.registerPath({
  method: "post",
  path: "/api/users/register",
  tags: ["Auth"],
  summary: "Регистрация нового пользователя",
  request: {
    body: {
      content: {
        "application/json": {
          schema: registerRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Пользователь успешно зарегистрирован",
      content: {
        "application/json": {
          schema: authResponseSchema,
        },
      },
    },
    409: {
      description: "Пользователь с таким email уже существует",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    422: {
      description: "Ошибка валидации",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/users/login",
  tags: ["Auth"],
  summary: "Вход в систему",
  request: {
    body: {
      content: {
        "application/json": {
          schema: loginRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Успешный вход",
      content: {
        "application/json": {
          schema: authResponseSchema,
        },
      },
      headers: {
        "Set-Cookie": {
          description: "Refresh token в HttpOnly cookie",
          schema: {
            type: "string",
            example: "refreshToken=abc123; HttpOnly; Secure",
          },
        },
      },
    },
    401: {
      description: "Неверные учетные данные",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    403: {
      description: "Пользователь заблокирован",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    404: {
      description: "Пользователь не найден",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/users/auth-refresh",
  tags: ["Auth"],
  summary: "Обновление access токена",
  security: [{ cookieAuth: [] }],
  responses: {
    200: {
      description: "Токен успешно обновлен",
      content: {
        "application/json": {
          schema: authResponseSchema,
        },
      },
    },
    401: {
      description: "Невалидный refresh токен",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/users/{id}",
  tags: ["Users"],
  summary: "Получить пользователя по ID",
  security: [{ bearerAuth: [] }],
  request: {
    params: userIdParamSchema,
  },
  responses: {
    200: {
      description: "Данные пользователя",
      content: {
        "application/json": {
          schema: userDataResponseSchema,
        },
      },
    },
    401: {
      description: "Не авторизован",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    403: {
      description: "Недостаточно прав",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    404: {
      description: "Пользователь не найден",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/users",
  tags: ["Users"],
  summary: "Получить список всех пользователей",
  description: "Доступно только администраторам",
  security: [{ bearerAuth: [] }],
  request: {
    query: paginateUsersParamsSchema,
  },
  responses: {
    200: {
      description: "Список пользователей",
      content: {
        "application/json": {
          schema: usersListResponseSchema,
        },
      },
    },
    401: {
      description: "Не авторизован",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    403: {
      description: "Недостаточно прав (требуется роль ADMIN)",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "put",
  path: "/api/users/{id}/block",
  tags: ["Users"],
  summary: "Заблокировать пользователя",
  description: "Доступно только администраторам",
  security: [{ bearerAuth: [] }],
  request: {
    params: userIdParamSchema,
  },
  responses: {
    200: {
      description: "Пользователь успешно заблокирован",
      content: {
        "application/json": {
          schema: blockUserResponseSchema,
        },
      },
    },
    401: {
      description: "Не авторизован",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    403: {
      description: "Недостаточно прав (требуется роль ADMIN)",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    404: {
      description: "Пользователь не найден",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

// Генерируем OpenAPI документ
const generator = new OpenApiGeneratorV3(registry.definitions);

export const swaggerDocument = generator.generateDocument({
  openapi: "3.0.0",
  info: {
    title: "Effective App API",
    version: "1.0.0",
    description: "API документация для Effective App",
  },
  servers: [
    {
      url: "http://localhost:3500",
      description: "Development server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT токен в заголовке Authorization",
      },
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "refreshToken",
        description: "Refresh token в HttpOnly cookie",
      },
    },
  },
  tags: [
    {
      name: "Auth",
      description: "Endpoints для аутентификации",
    },
    {
      name: "Users",
      description: "Endpoints для работы с пользователями",
    },
  ],
});
