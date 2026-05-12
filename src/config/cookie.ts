import { CookieOptions } from "express";

export const CookieOpt: CookieOptions = {
  httpOnly: true,
  sameSite: "none",
  secure: process.env.NODE_ENV === "production",
  maxAge: 1000 * 60 * 60 * 24 * 30,
  domain: process.env.DOMAIN || undefined,
};
