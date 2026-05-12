import { describe, it, expect, beforeAll } from "@jest/globals";
import request from "supertest";
import { app } from "../app";
import { testEmails } from "./setup";

describe("E2E: User Flow", () => {
  let regularUserToken: string;
  let regularUserId: string;
  let adminToken: string;
  let _adminUserId: string;
  let victimUserId: string;

  // Регистрируем email'ы для очистки после тестов
  const emails = ["user@test.com", "admin@test.com", "victim@test.com"];

  beforeAll(() => {
    testEmails.push(...emails);
  });

  describe("1. Регистрация обычного пользователя", () => {
    it("должен успешно зарегистрировать пользователя", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "user@test.com",
          password: "Test123!@#",
          fullName: "Regular User",
          birthdate: "1990-01-01",
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("id");
      expect(res.body.data.email).toBe("user@test.com");
      regularUserId = res.body.data.id;
    });

    it("не должен зарегистрировать с тем же email", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "user@test.com",
          password: "Test123!@#",
          fullName: "Duplicate User",
          birthdate: "1990-01-01",
        })
        .expect(409);

      expect(res.body.success).toBe(false);
    });

    it("не должен зарегистрировать со слабым паролем", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "weak@test.com",
          password: "weak",
          fullName: "Weak Password",
          birthdate: "1990-01-01",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });

    it("не должен зарегистрировать с невалидным email", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "invalid-email",
          password: "Test123!@#",
          fullName: "Invalid Email",
          birthdate: "1990-01-01",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });
  });

  describe("2. Логин обычного пользователя", () => {
    it("должен успешно залогиниться", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "user@test.com",
          password: "Test123!@#",
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("accessToken");
      expect(res.body.data).toHaveProperty("userId");
      regularUserToken = res.body.data.accessToken;
    });

    it("не должен залогиниться с неверным паролем", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "user@test.com",
          password: "WrongPassword123!",
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it("не должен залогиниться с несуществующим email", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "nonexistent@test.com",
          password: "Test123!@#",
        })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe("3. Действия обычного пользователя", () => {
    it("должен получить свой профиль", async () => {
      const res = await request(app)
        .get(`/api/users/${regularUserId}`)
        .set("Authorization", `Bearer ${regularUserToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(regularUserId);
      expect(res.body.data.email).toBe("user@test.com");
    });

    it("не должен получить профиль без токена", async () => {
      const res = await request(app)
        .get(`/api/users/${regularUserId}`)
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it("не должен получить список всех пользователей (нет прав)", async () => {
      const res = await request(app)
        .get("/api/users")
        .set("Authorization", `Bearer ${regularUserToken}`)
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it("не должен заблокировать пользователя (нет прав)", async () => {
      const res = await request(app)
        .put(`/api/users/${regularUserId}/block`)
        .set("Authorization", `Bearer ${regularUserToken}`)
        .expect(403);

      expect(res.body.success).toBe(false);
    });
  });

  describe("4. Регистрация админа", () => {
    it("должен зарегистрировать админа", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "admin@test.com",
          password: "Admin123!@#",
          fullName: "Admin User",
          birthdate: "1985-01-01",
          role: "ADMIN",
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      _adminUserId = res.body.data.id;
    });

    it("должен залогиниться как админ", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "admin@test.com",
          password: "Admin123!@#",
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      adminToken = res.body.data.accessToken;
    });
  });

  describe("5. Действия админа", () => {
    it("должен получить список всех пользователей", async () => {
      const res = await request(app)
        .get("/api/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.items.length).toBeGreaterThanOrEqual(2);
    });

    it("должен получить профиль любого пользователя", async () => {
      const res = await request(app)
        .get(`/api/users/${regularUserId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(regularUserId);
    });
  });

  describe("6. Регистрация жертвы для блокировки", () => {
    it("должен зарегистрировать третьего пользователя", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "victim@test.com",
          password: "Victim123!@#",
          fullName: "Victim User",
          birthdate: "1995-01-01",
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      victimUserId = res.body.data.id;
    });

    it("жертва должна успешно залогиниться", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "victim@test.com",
          password: "Victim123!@#",
        })
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe("7. Админ блокирует пользователя", () => {
    let victimToken: string;

    it("жертва должна получить токен перед блокировкой", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "victim@test.com",
          password: "Victim123!@#",
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      victimToken = res.body.data.accessToken;
    });

    it("пользователь не должен заблокировать сам себя", async () => {
      const res = await request(app)
        .put(`/api/users/${regularUserId}/block`)
        .set("Authorization", `Bearer ${regularUserToken}`)
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it("обычный пользователь не должен заблокировать другого", async () => {
      const res = await request(app)
        .put(`/api/users/${victimUserId}/block`)
        .set("Authorization", `Bearer ${regularUserToken}`)
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it("должен заблокировать жертву", async () => {
      const res = await request(app)
        .put(`/api/users/${victimUserId}/block`)
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it("заблокированный пользователь не может использовать существующий токен", async () => {
      const res = await request(app)
        .get(`/api/users/${victimUserId}`)
        .set("Authorization", `Bearer ${victimToken}`)
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it("заблокированный пользователь не должен залогиниться", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "victim@test.com",
          password: "Victim123!@#",
        })
        .expect(403);

      expect(res.body.success).toBe(false);
    });
  });

  describe("8. Валидация всех полей", () => {
    it("регистрация: пустой email", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "",
          password: "Test123!@#",
          fullName: "Test",
          birthdate: "1990-01-01",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });

    it("регистрация: пустое имя", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "test@test.com",
          password: "Test123!@#",
          fullName: "",
          birthdate: "1990-01-01",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });

    it("регистрация: невалидная дата рождения", async () => {
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "test@test.com",
          password: "Test123!@#",
          fullName: "Test User",
          birthdate: "invalid-date",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });

    it("логин: пустой email", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "",
          password: "Test123!@#",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });

    it("логин: пустой пароль", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "user@test.com",
          password: "",
        })
        .expect(422);

      expect(res.body.success).toBe(false);
    });
  });

  describe("9. Refresh token", () => {
    it("должен обновить токен", async () => {
      // Сначала логинимся чтобы получить refresh token в cookie
      const loginRes = await request(app)
        .post("/api/users/login")
        .send({
          email: "user@test.com",
          password: "Test123!@#",
        })
        .expect(200);

      const cookies = loginRes.headers["set-cookie"];

      // Обновляем токен
      const res = await request(app)
        .post("/api/users/auth-refresh")
        .set("Cookie", cookies)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("accessToken");
    });

    it("не должен обновить токен без cookie", async () => {
      const res = await request(app)
        .post("/api/users/auth-refresh")
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });
});
