import client from "prom-client";

client.collectDefaultMetrics();

export const httpREsponeDuration = new client.Histogram({
  name: "http_response_duration_seconds",
  help: "Duration of HTTP requests in ms",
  labelNames: ["method", "route", "code"],
  buckets: [50, 100, 200, 300, 500, 1000],
});

export const register = client.register;
