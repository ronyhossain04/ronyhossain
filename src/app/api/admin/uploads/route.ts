import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

async function ensurePublicBucket(storageBaseUrl: string, bucket: string, serviceRoleKey: string) {
  const bucketUrl = `${storageBaseUrl}/storage/v1/bucket/${encodeURIComponent(bucket)}`;
  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json",
  };

  let bucketResponse: Response;
  try {
    bucketResponse = await fetch(bucketUrl, { headers });
  } catch (error) {
    console.error("Could not check the Supabase Storage bucket:", error);
    return "Could not connect to Supabase Storage.";
  }

  if (bucketResponse.status === 404) {
    try {
      bucketResponse = await fetch(`${storageBaseUrl}/storage/v1/bucket`, {
        method: "POST",
        headers,
        body: JSON.stringify({ id: bucket, name: bucket, public: true }),
      });
    } catch (error) {
      console.error("Could not create the Supabase Storage bucket:", error);
      return "Could not create the public image storage bucket.";
    }

    if (bucketResponse.ok) return null;
    if (bucketResponse.status !== 409) {
      const details = (await bucketResponse.text()).slice(0, 500);
      console.error("Supabase Storage bucket creation failed:", bucketResponse.status, details);
      return "Could not create the public image storage bucket.";
    }
  } else if (!bucketResponse.ok) {
    const details = (await bucketResponse.text()).slice(0, 500);
    console.error("Supabase Storage bucket check failed:", bucketResponse.status, details);
    return "Could not check the Supabase Storage bucket.";
  } else {
    const existingBucket = (await bucketResponse.json()) as { public?: boolean };
    if (existingBucket.public === true) return null;
  }

  try {
    bucketResponse = await fetch(bucketUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({ public: true }),
    });
  } catch (error) {
    console.error("Could not make the Supabase Storage bucket public:", error);
    return "Could not update the public image storage bucket.";
  }

  if (!bucketResponse.ok) {
    const details = (await bucketResponse.text()).slice(0, 500);
    console.error("Supabase Storage bucket update failed:", bucketResponse.status, details);
    return "Could not update the public image storage bucket.";
  }

  return null;
}

export async function POST(request: NextRequest) {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "article-images";
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Image storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected a multipart image upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Select an image file to upload." }, { status: 400 });
  }

  const extension = ALLOWED_IMAGE_TYPES.get(file.type);
  if (!extension) {
    return NextResponse.json(
      { error: "Unsupported image type. Upload a JPEG, PNG, WebP, or GIF image." },
      { status: 415 }
    );
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Image must be smaller than 10 MB." }, { status: 413 });
  }

  let storageBaseUrl: string;
  let storageUrlOrigin: URL;
  try {
    storageUrlOrigin = new URL(supabaseUrl);
  } catch {
    return NextResponse.json({ error: "SUPABASE_URL is not a valid URL." }, { status: 500 });
  }
  if (storageUrlOrigin.protocol !== "https:" && storageUrlOrigin.hostname !== "localhost") {
    return NextResponse.json({ error: "SUPABASE_URL must use HTTPS." }, { status: 500 });
  }
  storageBaseUrl = storageUrlOrigin.origin;

  const bucketError = await ensurePublicBucket(storageBaseUrl, bucket, serviceRoleKey);
  if (bucketError) {
    return NextResponse.json({ error: bucketError }, { status: 502 });
  }

  const objectPath = `${randomUUID()}.${extension}`;
  const encodedBucket = encodeURIComponent(bucket);
  const storageUrl = `${storageBaseUrl}/storage/v1/object/${encodedBucket}/${objectPath}`;
  const fileContents = await file.arrayBuffer();
  const uploadHeaders = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": file.type,
    "x-upsert": "false",
  };
  let response: Response;
  try {
    response = await fetch(storageUrl, {
      method: "POST",
      headers: uploadHeaders,
      body: fileContents,
    });
  } catch (error) {
    console.error("Could not connect to Supabase Storage:", error);
    return NextResponse.json({ error: "Could not connect to Supabase Storage." }, { status: 502 });
  }

  if (!response.ok) {
    const details = (await response.text()).slice(0, 500);
    console.error("Supabase Storage upload failed:", response.status, details);
    return NextResponse.json({ error: "Supabase Storage rejected the image upload." }, { status: 502 });
  }

  const url = `${storageBaseUrl}/storage/v1/object/public/${encodedBucket}/${objectPath}`;
  return NextResponse.json({ url });
}
