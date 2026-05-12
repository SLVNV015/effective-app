import { USER_ROLE, USER_STATUS } from "../../common/const/user-data";

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  birthdate: Date;
  role: USER_ROLE;
  status: USER_STATUS;
  createdAt: Date;
  updatedAt: Date;
}

export type SafeUser = Omit<User, "password">;
