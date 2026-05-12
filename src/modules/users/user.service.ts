import pino from "pino";
import {
  AppError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../common/error/app-error";
import { DBError } from "../../common/error/db-error";
import { logger } from "../../infra/logger/logger";
import { UserRepisitoty } from "./user.repository";
import { CreateUserDto, LoginDto, PaginateUsersParams } from "./user.schema";
import bcrypt from "bcrypt";
import { AuthService } from "./auth.service";
import { UserStatus } from "../../generated/prisma/enums";
import { userStorage } from "../../common/als/context.als";

export class UserService {
  private readonly _logger: pino.Logger;
  constructor(
    private readonly _userRepo: UserRepisitoty,
    private readonly _authService: AuthService,
  ) {
    this._logger = logger.child({ service: "UserService" });
  }

  async register(dto: CreateUserDto) {
    const pwdHash = await bcrypt.hash(dto.password, 10);
    try {
      const user = await this._userRepo.create({
        ...dto,
        password: pwdHash,
      });

      this._logger.info({ message: "User created", user });

      return user;
    } catch (error) {
      if (error instanceof DBError) {
        if (error.code === "P2002") {
          throw new AppError("User with this email already exists", 409);
        }
      }
      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this._userRepo.findByEmail(loginDto.email);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid password");
    }

    if (user.status === "INACTIVE") {
      throw new ForbiddenError("User is inactive");
    }

    const tokenPair = await this._authService.getTokenPair({
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    this._logger.info({
      message: "User logged in",
      userId: user.id,
      userEmail: user.email,
    });

    return { ...tokenPair, userId: user.id };
  }

  async getById(id: string) {
    const user = await this._userRepo.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    const currentUser = userStorage.getStore();
    if (!currentUser) {
      throw new UnauthorizedError("User not found");
    }

    if (currentUser?.role !== "ADMIN" && currentUser?.id !== id) {
      throw new ForbiddenError();
    }
    return user;
  }

  async getAll(params: PaginateUsersParams) {
    return await this._userRepo.findAll(params);
  }

  async block(id: string) {
    const user = await this.getById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    const currentUser = userStorage.getStore();
    if (!currentUser) {
      throw new UnauthorizedError("User not found");
    }
    if (id !== currentUser.id && currentUser.role !== "ADMIN") {
      throw new ForbiddenError();
    }

    await this._userRepo.setStatus(id, UserStatus.INACTIVE);
    this._authService.addToBlockedUsers(id);
  }

  async getAccessTokenFromRefresh(refreshToken: string) {
    const data = await this._authService.verifyRefreshToken(refreshToken);
    const user = await this._userRepo.findById(data.id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (user.status === "INACTIVE") {
      throw new ForbiddenError("User is inactive");
    }

    const userContext = {
      id: data.id,
      email: data.email,
      role: data.role,
      status: data.status,
    };

    return await this._authService.getTokenPair(userContext);
  }
}
