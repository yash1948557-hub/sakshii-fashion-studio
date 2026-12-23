import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { UPLOADS_DIR } from "@/lib/store";
import { getSupabaseAdmin, SUPABASE_BUCKET } from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB per image

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  const single = formData.get("file");
  if (files.length === 0 && single instanceof File) {
    files.push(single);
  }

  if (files.length === 0) {
    return NextResponse.json(
      { error: "Please select at least one JPG, JPEG, PNG, or WEBP image." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase && !fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const urls: string[] = [];

  for (const file of files) {
    const ext = ALLOWED_TYPES[file.type.toLowerCase()];
    if (!ext) {
      return NextResponse.json(
        { error: `Unsupported file type (${file.type || file.name}). Only JPG, JPEG, PNG, and WEBP are allowed.` },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: `${file.name} exceeds the 8MB size limit.` },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const filename = `sfs-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    if (supabase) {
      const { error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(filename, bytes, {
          contentType: file.type,
          upsert: false,
        });
      if (error) {
        return NextResponse.json(
          { error: `Cloud upload failed: ${error.message}` },
          { status: 500 }
        );
      }
      const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filename);
      urls.push(data.publicUrl);
    } else {
      const targetPath = path.join(UPLOADS_DIR, filename);
      fs.writeFileSync(targetPath, bytes);
      urls.push(`/api/uploads/${filename}`);
    }
  }

  return NextResponse.json({
    urls,
    storage: supabase ? "supabase" : "local-persistent",
  });
}
