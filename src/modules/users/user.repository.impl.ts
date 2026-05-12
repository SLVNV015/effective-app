import { USER_STATUS } from "../../common/const/user-data";
import { PaginatedResponse } from "../../common/types/response";
import { PrismaClient } from "../../generated/prisma/client";
import { Prisma } from "../../generated/prisma/client";
import { DBError } from "../../common/error/db-error";
import { UserRepisitoty } from "./user.repository";
import { CreateUserDto, PaginateUsersParams } from "./user.schema";
import { SafeUser, User } from "./user.types";

const PrismaUserSelect = {
  id: true,
  fullName: true,
  email: true,
  birthdate: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
};

export class UserRepositoryImpl implements UserRepisitoty {
  constructor(private readonly _prisma: PrismaClient) {}

  async findById(id: string): Promise<SafeUser | null> {
    return await this._prisma.user.findUnique({
      where: {
        id,
      },
      select: PrismaUserSelect,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this._prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async create(data: CreateUserDto): Promise<SafeUser> {
    try {
      const user = await this._prisma.user.create({
        data,
        select: PrismaUserSelect,
      });

      return user;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new DBError(error.code);
      }
      throw error;
    }
  }

  async findAll(
    params: PaginateUsersParams,
  ): Promise<PaginatedResponse<SafeUser>> {
    const isActiveWhere = params.onlyActive
      ? { status: "ACTIVE" as USER_STATUS }
      : undefined;

    const [data, total] = await this._prisma.$transaction([
      this._prisma.user.findMany({
        select: PrismaUserSelect,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        where: isActiveWhere,
        orderBy: {
          createdAt: "desc",
        },
      }),
      this._prisma.user.count({
        where: isActiveWhere,
      }),
    ]);

    return {
      items: data,
      total,
      page: params.page,
      limit: params.limit,
      hasMore: total > params.page * params.limit,
    } as PaginatedResponse<SafeUser>;
  }

  async setStatus(id: string, status: USER_STATUS): Promise<SafeUser> {
    return await this._prisma.user.update({
      where: {
        id,
      },
      data: {
        status,
      },
      select: PrismaUserSelect,
    });
  }
}
