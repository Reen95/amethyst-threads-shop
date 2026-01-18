import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

type CreateOrderPayload = {
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  delivery_address: string;
  delivery_area?: string | null;
  notes?: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  items: OrderItem[];
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizePhone(input: string) {
  const raw = (input ?? "").trim();
  // Keep digits + optional leading +, remove spaces/dashes/etc.
  return raw.replace(/(?!^)\+|[^\d+]/g, "");
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Missing backend env vars");
      return json(500, { error: "Backend not configured" });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const payload = (await req.json()) as CreateOrderPayload;

    const name = (payload.customer_name ?? "").trim();
    const phone = normalizePhone(payload.customer_phone ?? "");
    const email = (payload.customer_email ?? "").trim();
    const address = (payload.delivery_address ?? "").trim();
    const area = (payload.delivery_area ?? null) as string | null;
    const notes = (payload.notes ?? "").trim();

    const subtotal = Number(payload.subtotal);
    const deliveryFee = Number(payload.delivery_fee);
    const total = Number(payload.total);

    const items = Array.isArray(payload.items) ? payload.items : [];

    const fieldErrors: Record<string, string> = {};

    if (!name) fieldErrors.name = "Full name is required";
    else if (name.length > 100) fieldErrors.name = "Name is too long (max 100 characters)";

    if (!phone) fieldErrors.phone = "Phone number is required";
    else if (phone.length > 20) fieldErrors.phone = "Phone number is too long (max 20 characters)";
    else if (!/^\+?\d{7,}$/.test(phone)) fieldErrors.phone = "Enter a valid phone number";

    if (!address) fieldErrors.address = "Delivery address is required";
    else if (address.length > 500) fieldErrors.address = "Address is too long (max 500 characters)";

    if (!Number.isFinite(subtotal) || subtotal < 0) fieldErrors.subtotal = "Invalid subtotal";
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) fieldErrors.delivery_fee = "Invalid delivery fee";
    if (!Number.isFinite(total) || total <= 0 || total > 10000000) fieldErrors.total = "Invalid order total";

    if (items.length === 0) fieldErrors.items = "Cart is empty";

    if (Object.keys(fieldErrors).length > 0) {
      return json(400, { error: "Validation failed", fieldErrors });
    }

    const { data, error } = await supabase
      .from("orders")
      .insert([
        {
          order_number: "TEMP",
          customer_name: name,
          customer_phone: phone,
          customer_email: email || null,
          delivery_address: address,
          delivery_area: area,
          items,
          subtotal,
          delivery_fee: deliveryFee,
          total,
          notes: notes || null,
        },
      ])
      .select("id, order_number")
      .single();

    if (error) {
      console.error("create-order insert error", error);
      return json(500, { error: "Failed to create order" });
    }

    return json(200, { id: data.id, order_number: data.order_number });
  } catch (e: any) {
    console.error("create-order error", e);
    return json(500, { error: e?.message ?? "Unexpected error" });
  }
};

serve(handler);
