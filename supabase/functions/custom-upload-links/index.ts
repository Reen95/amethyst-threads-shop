import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ONE_YEAR = 60 * 60 * 24 * 365;
const MAX_FILES = 10;
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB per image

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  try {
    // Files are received directly (multipart form data). Callers never supply
    // storage paths, so no one can mint signed links for files they did not upload.
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return json(400, { error: "Invalid request" });
    }
    const rawFiles = form.getAll("images").filter((f): f is File => f instanceof File);

    if (rawFiles.length === 0 || rawFiles.length > MAX_FILES) {
      return json(400, { error: "Please attach between 1 and 10 images" });
    }

    for (const f of rawFiles) {
      if (!ALLOWED_TYPES[f.type]) {
        return json(400, { error: "Only JPG, PNG, GIF or WEBP images are allowed" });
      }
      if (f.size <= 0 || f.size > MAX_FILE_BYTES) {
        return json(400, { error: "Each image must be smaller than 8 MB" });
      }
    }

    const clean = (v: FormDataEntryValue | null, max: number): string | null => {
      if (typeof v !== "string" || !v.trim()) return null;
      return v.trim().slice(0, max);
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const paths: string[] = [];
    for (const file of rawFiles) {
      const ext = ALLOWED_TYPES[file.type];
      const path = `custom/${Date.now()}-${crypto.randomUUID().slice(0, 12)}.${ext}`;
      const bytes = new Uint8Array(await file.arrayBuffer());

      const { error: uploadError } = await supabase.storage
        .from("custom_uploads")
        .upload(path, bytes, { contentType: file.type, upsert: false });

      if (uploadError) throw uploadError;
      paths.push(path);
    }

    const { data: signed, error: signError } = await supabase.storage
      .from("custom_uploads")
      .createSignedUrls(paths, ONE_YEAR);

    if (signError) throw signError;

    const urls = (signed || []).map((s) => s.signedUrl).filter(Boolean) as string[];

    const { error: insertError } = await supabase.from("custom_uploads").insert({
      customer_name: clean(form.get("customer_name"), 100),
      customer_phone: clean(form.get("customer_phone"), 20),
      note: clean(form.get("note"), 1000),
      image_urls: paths,
      status: "new",
    });

    if (insertError) throw insertError;

    return json(200, { urls });
  } catch (e) {
    console.error("custom-upload-links error:", e);
    return json(500, { error: "Could not process upload" });
  }
});
