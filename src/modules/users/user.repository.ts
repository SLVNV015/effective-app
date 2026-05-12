import { USER_STATUS } from "../../common/const/user-data";
import { PaginatedResponse } from "../../common/types/response";
import { CreateUserDto, PaginateUsersParams } from "./user.schema";
import { SafeUser, User } from "./user.types";

export interface UserRepisitoty {
  findById: (id: string) => Promise<SafeUser | null>;
  findByEmail: (email: string) => Promise<User | null>;
  create: (data: CreateUserDto) => Promise<SafeUser>;
  findAll: (
    params: PaginateUsersParams,
  ) => Promise<PaginatedResponse<SafeUser>>;
  setStatus: (id: string, status: USER_STATUS) => Promise<SafeUser>;
}
