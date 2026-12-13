import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileSize = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "سجّل الدخول أولًا" }, { status: 401 });

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: "خدمة رفع الصور غير مضبوطة بعد" }, { status: 503 });
  }

  const input = await request.formData();
  const file = input.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "اختر صورة أولًا" }, { status: 400 });
  if (!allowedTypes.has(file.type)) return NextResponse.json({ error: "الصورة يجب أن تكون JPG أو PNG أو WebP" }, { status: 400 });
  if (file.size > maxFileSize) return NextResponse.json({ error: "حجم الصورة يجب ألا يتجاوز 5 ميجابايت" }, { status: 400 });

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "lifa/players";
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
  const upload = new FormData();
  upload.set("file", file);
  upload.set("api_key", apiKey);
  upload.set("timestamp", timestamp);
  upload.set("folder", folder);
  upload.set("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: upload });
  const result = await response.json() as { secure_url?: string; error?: { message?: string } };
  if (!response.ok || !result.secure_url) {
    return NextResponse.json({ error: result.error?.message ?? "تعذر رفع الصورة" }, { status: 502 });
  }

  return NextResponse.json({ imageUrl: result.secure_url });
}
