import { describe, expect, it } from "vitest";
import { serverEnvSchema } from "./env";

const validBase = {
  DATABASE_URL: "mysql://user:password@localhost:3306/lifa",
  SESSION_SECRET: "a-secure-session-secret-with-32-characters",
};

describe("server environment", () => {
  it("accepts mock OTP only for development", () => {
    expect(serverEnvSchema.safeParse({ ...validBase, NODE_ENV: "development", SMS_PROVIDER: "mock", MOCK_OTP_ENABLED: "true" }).success).toBe(true);
  });

  it("rejects mock OTP in production", () => {
    expect(serverEnvSchema.safeParse({ ...validBase, NODE_ENV: "production", SMS_PROVIDER: "mock", MOCK_OTP_ENABLED: "true" }).success).toBe(false);
  });

  it("requires a MySQL database URL", () => {
    expect(serverEnvSchema.safeParse({ ...validBase, DATABASE_URL: "postgresql://localhost/lifa", SMS_PROVIDER: "custom", MOCK_OTP_ENABLED: "false" }).success).toBe(false);
  });
});
