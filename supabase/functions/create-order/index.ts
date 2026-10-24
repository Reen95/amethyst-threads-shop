import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Server-side source of truth: delivery fees are never taken from the client.
const DELIVERY_FEES: Record<string, number> = {
  "Nairobi": 200,
  "Mombasa": 400,
  "Kisumu": 400,
  "Nakuru": 350,
  "Eldoret": 400,
  "Other": 500,
};

const MAX_QTY_PER_ITEM = 1000;

type CartItemInput = {
  id?: unknown;
  quantity?: unknown;
};

type ValidatedItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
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

    const payload = await req.json();

    const name = String(payload.customer_name ?? "").trim();
    const phone = normalizePhone(String(payload.customer_phone ?? ""));
    const email = String(payload.customer_email ?? "").trim();
    const address = String(payload.delivery_address ?? "").trim();
    const notes = String(payload.notes ?? "").trim();

    // Delivery area must be one of the known areas; the fee is derived server-side.
    const area = String(payload.delivery_area ?? "").trim();
    if (!(area in DELIVERY_FEES) || area.length > 50) {
      return json(400, { error: "Validation failed", fieldErrors: { delivery_area: "Choose a valid delivery area" } });
    }

    const rawItems = Array.isArray(payload.items) ? payload.items : [];
    if (rawItems.length === 0 || rawItems.length > 100) {
      return json(400, { error: "Validation failed", fieldErrors: { items: "Your cart is empty or too large" } });
    }

    const fieldErrors: Record<string, string> = {};

    if (!name) fieldErrors.name = "Full name is required";
    else if (name.length > 100) fieldErrors.name = "Name is too long (max 100 characters)";

    if (!phone) fieldErrors.phone = "Phone number is required";
    else if (phone.length > 20) fieldErrors.phone = "Phone number is too long (max 20 characters)";
    else if (!/^\+?\d{7,}$/.test(phone)) fieldErrors.phone = "Enter a valid phone number";

    if (!address) fieldErrors.address = "Delivery address is required";
    else if (address.length > 500) fieldErrors.address = "Address is too long (max 500 characters)";

    if (Object.keys(fieldErrors).length > 0) {
      return json(400, { error: "Validation failed", fieldErrors });
    }

    // Re-price the order from the products table. Client-supplied prices,
    // subtotals and totals are ignored entirely.
    const ids = [...new Set(rawItems.map((i: CartItemInput) => String(i?.id ?? "")).filter(Boolean))];
    if (ids.length === 0) {
      return json(400, { error: "Validation failed", fieldErrors: { items: "Cart items are invalid" } });
    }

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, image")
      .in("id", ids);

    if (productsError) {
      console.error("create-order products lookup error", productsError);
      return json(500, { error: "Failed to create order" });
    }

    const byId = new Map<string, { name: string; price: number; image?: string }>();
    for (const p of products ?? []) {
      byId.set(p.id, { name: p.name, price: Number(p.price), image: p.image ?? undefined });
    }

    const validatedItems: ValidatedItem[] = [];
    for (const raw of rawItems) {
      const id = String(raw?.id ?? "");
      const product = byId.get(id);
      if (!product) {
        return json(400, { error: "Validation failed", fieldErrors: { items: "One of the items is no longer available. Please refresh your cart." } });
      }

      const qty = Number(raw?.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
        return json(400, { error: "Validation failed", fieldErrors: { items: "Invalid item quantity" } });
      }

      validatedItems.push({
        id,
        name: product.name,
        price: product.price,
        quantity: qty,
        image: product.image,
      });
    }

    const subtotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = DELIVERY_FEES[area];
    const total = subtotal + deliveryFee;

    if (!Number.isFinite(subtotal) || subtotal <= 0 || total > 10000000) {
      return json(400, { error: "Validation failed", fieldErrors: { total: "Invalid order total" } });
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
          items: validatedItems,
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
