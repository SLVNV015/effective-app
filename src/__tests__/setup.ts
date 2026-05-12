import { afterAll } from "@jest/globals";
import prismaCLient from "../infra/db/prisma-client";

export const testEmails: string[] = [];

afterAll(async () => {
  if (testEmails.length > 0) {
    await prismaCLient.user.deleteMany({
      where: {
        email: {
          in: testEmails,
        },
      },
    });
  }
  await prismaCLient.$disconnect();
});
