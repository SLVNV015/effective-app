import { AsyncLocalStorage } from "async_hooks";
import { UserContext } from "../../types/user-context.type";

export const userStorage = new AsyncLocalStorage<UserContext>();
