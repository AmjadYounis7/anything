import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  // One or more addresses the site is opened from, separated by commas,
  // e.g. "http://localhost:5173,http://192.168.1.20:5173"
  CLIENT_URL: z
    .string()
    .default("http://localhost:5173")
    .transform((value) => value.split(",").map((url) => url.trim()))
    .pipe(z.array(z.url()).min(1)),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_ACCESS_SECRET: z.string().min(1, "JWT_ACCESS_SECRET is required"),
  JWT_REFRESH_SECRET: z.string().min(1, "JWT_REFRESH_SECRET is required"),
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  // Email is optional so the app still runs without it. Sending an
  // invitation fails with a clear message until these are filled in.
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error("Invalid environment variables");
}

const data = parsed.data;

export const env = {
  port: data.PORT,
  clientUrls: data.CLIENT_URL,
  // Used in email links.
  clientUrl: data.CLIENT_URL[0],
  databaseUrl: data.DATABASE_URL,
  jwtAccessSecret: data.JWT_ACCESS_SECRET,
  jwtRefreshSecret: data.JWT_REFRESH_SECRET,
  nodeEnv: data.NODE_ENV,
  isProduction: data.NODE_ENV === "production",
  smtp: {
    host: data.SMTP_HOST,
    port: data.SMTP_PORT,
    user: data.SMTP_USER,
    pass: data.SMTP_PASS,
    from: data.MAIL_FROM ?? data.SMTP_USER,
  },
};
