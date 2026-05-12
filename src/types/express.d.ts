import { UserContext } from "./user-context.type";

declare global {
  namespace Express {
    interface Request {
      user?: UserContext;
    }
  }
}

export {};
