import { z } from "zod";

export const egyptianPhoneSchema = z.string().transform((input, context) => {
  const digits = input.replace(/[^\d+]/g, "");
  let normalized = digits;
  if (/^01[0125]\d{8}$/.test(digits)) normalized = `+2${digits}`;
  else if (/^201[0125]\d{8}$/.test(digits)) normalized = `+${digits}`;
  if (!/^\+201[0125]\d{8}$/.test(normalized)) {
    context.addIssue({ code: "custom", message: "رقم الهاتف المصري غير صحيح" });
    return z.NEVER;
  }
  return normalized;
});
