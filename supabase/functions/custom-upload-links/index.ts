import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ONE_YEAR = 60 * 60 * 24 * 365;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const paths: unknown = body?.paths;
    const customerName: unknown = body?.customer_name ?? null;
    const customerPhone: unknown = body?.customer_phone ?? null;
    const note: unknown = body?.note ?? null;

    if (!Array.isArray(paths) || paths.length === 0 || paths.length > 10) {
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const safePaths: string[] = [];
    for (const p of paths) {
      if (typeof p !== "string") continue;
      if (!/^custom\/[A-Za-z0-9._-]{5,120}\.(jpg|jpeg|png|gif|webp)$/i.test(p)) {
        return new Response(JSON.stringify({ error: "Invalid file path" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      safePaths.push(p);
    }

    const clean = (v: unknown, max: number) =>
      typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: signed, error: signError } = await supabase.storage
      .from("custom_uploads")
      .createSignedUrls(safePaths, ONE_YEAR);

    if (signError) throw signError;

    const urls = (signed || []).map((s) => s.signedUrl).filter(Boolean) as string[];

    const { error: insertError } = await supabase.from("custom_uploads").insert({
      customer_name: clean(customerName, 100),
      customer_phone: clean(customerPhone, 20),
      note: clean(note, 1000),
      image_urls: safePaths,
      status: "new",
    });

    if (insertError) throw insertError;

    return new Response(JSON.stringify({ urls }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("custom-upload-links error:", e);
    return new Response(JSON.stringify({ error: "Could not process upload" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
