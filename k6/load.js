import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 }, // ramp up
    { duration: "1m", target: 50 }, // stay at 50 users
    { duration: "30s", target: 0 }, // ramp down
  ],
};

export default function () {
  const loginRes = http.post(
    "http://localhost:3500/api/users/login",
    JSON.stringify({
      email: "test@example.com",
      password: "Test123!@#",
    }),
    { headers: { "Content-Type": "application/json" } },
  );

  check(loginRes, {
    "login status 200": (r) => r.status === 200,
    "login has token": (r) => r.json("data.accessToken") !== undefined,
    "login latency < 500ms": (r) => r.timings.duration < 500,
  });

  if (loginRes.status !== 200) {
    console.error("Login failed:", loginRes.body);
    return;
  }

  const token = loginRes.json("data.accessToken");

  if (!token) {
    console.error("No token in response");
    return;
  }

  const userId = loginRes.json("data.userId");

  if (!userId) {
    console.error("Cannot decode userId from token");
    return;
  }

  const getUserRes = http.get(`http://localhost:3500/api/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  check(getUserRes, {
    "get user status 200": (r) => r.status === 200,
    "get user latency < 200ms": (r) => r.timings.duration < 200,
  });

  sleep(1);
}
