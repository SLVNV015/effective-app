import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

// Расширяем Zod с OpenAPI один раз при импорте
extendZodWithOpenApi(z);

export { z };
