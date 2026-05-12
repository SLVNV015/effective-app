import { config } from "dotenv";
import { resolve } from "path";

const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
config({ path: resolve(__dirname, "../../", envFile), override: true });
