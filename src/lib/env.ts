import { z } from "zod";

export const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().url().startsWith("mysql://"),
    SESSION_SECRET: z.string().min(32),
    SMS_PROVIDER: z.enum(["mock", "twilio", "custom"]),
    MOCK_OTP_ENABLED: z.enum(["true", "false"]).transform((value) => value === "true"),
  })
  .superRefine((env, context) => {
    if (env.NODE_ENV === "production" && (env.SMS_PROVIDER === "mock" || env.MOCK_OTP_ENABLED)) {
      context.addIssue({
        code: "custom",
        path: ["MOCK_OTP_ENABLED"],
        message: "Mock OTP must never be enabled in production.",
      });
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;
