import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const statusMessages: Record<string, { subject: string; heading: string; message: string }> = {
  pending: {
    subject: "Order Received",
    heading: "We've received your order!",
    message: "Thank you for your order. We're reviewing it and will begin processing soon.",
  },
  confirmed: {
    subject: "Order Confirmed",
    heading: "Your order is confirmed!",
    message: "Great news! Your order has been confirmed and is being prepared.",
  },
  processing: {
    subject: "Order Being Processed",
    heading: "We're working on your order!",
    message: "Your order is currently being processed. We'll update you when it's ready for delivery.",
  },
  shipped: {
    subject: "Order Shipped",
    heading: "Your order is on the way!",
    message: "Your order has been shipped and is on its way to you!",
  },
  delivered: {
    subject: "Order Delivered",
    heading: "Your order has been delivered!",
    message: "Your order has been successfully delivered. We hope you love it! Thank you for choosing us.",
  },
  cancelled: {
    subject: "Order Cancelled",
    heading: "Your order has been cancelled",
    message: "Your order has been cancelled. If you have any questions, please contact us.",
  },
};

interface OrderStatusPayload {
  order_number: string;
  customer_name: string;
  customer_email: string;
  status: string;
  total: number;
}

// HTML escape function to prevent XSS/HTML injection
function escapeHtml(text: string | number): string {
  const str = String(text);
  const htmlEscapeMap: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return str.replace(/[&<>"']/g, (char) => htmlEscapeMap[char]);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 1. Get and verify authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized - No authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Create Supabase client with user's token
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // 3. Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized - Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. Verify user is admin using is_admin RPC
    const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin', {
      _user_id: user.id
    });
    
    if (adminError || !isAdmin) {
      console.error('Admin check failed:', adminError);
      return new Response(
        JSON.stringify({ error: 'Forbidden - Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Parse and validate payload
    const payload: OrderStatusPayload = await req.json();
    let { order_number, customer_name, customer_email, status, total } = payload;

    // Validate order number format
    if (!order_number || !/^[A-Za-z0-9-]+$/.test(order_number)) {
      return new Response(
        JSON.stringify({ error: 'Invalid order number format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate total amount
    if (typeof total !== 'number' || total < 0 || total > 10000000) {
      return new Response(
        JSON.stringify({ error: 'Invalid total amount' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate and sanitize customer name
    if (customer_name && customer_name.length > 100) {
      customer_name = customer_name.substring(0, 100);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!customer_email || !emailRegex.test(customer_email)) {
      console.log("Invalid or no customer email provided, skipping notification");
      return new Response(JSON.stringify({ message: "Invalid or no email provided" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY is not configured");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const statusConfig = statusMessages[status] || {
      subject: "Order Update",
      heading: "Your order has been updated",
      message: `Your order status is now: ${escapeHtml(status)}`,
    };

    // Escape all user-provided content before embedding in HTML
    const safeCustomerName = escapeHtml(customer_name || 'Customer');
    const safeOrderNumber = escapeHtml(order_number);
    const safeStatus = escapeHtml(status);
    const safeTotal = total.toLocaleString();

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${escapeHtml(statusConfig.subject)}</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f5f5f5;">
            <tr>
              <td style="padding: 40px 20px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                  <tr>
                    <td style="background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); padding: 30px 40px; text-align: center;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Rimsy Collections</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px;">
                      <h2 style="margin: 0 0 20px; color: #333333; font-size: 24px; font-weight: 600;">${escapeHtml(statusConfig.heading)}</h2>
                      <p style="margin: 0 0 20px; color: #666666; font-size: 16px; line-height: 1.6;">Hi ${safeCustomerName},</p>
                      <p style="margin: 0 0 30px; color: #666666; font-size: 16px; line-height: 1.6;">${escapeHtml(statusConfig.message)}</p>
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #faf7f5; border-radius: 8px;">
                        <tr>
                          <td style="padding: 20px;">
                            <p style="margin: 0 0 10px; color: #333333; font-size: 14px;"><strong>Order Number:</strong> ${safeOrderNumber}</p>
                            <p style="margin: 0 0 10px; color: #333333; font-size: 14px;"><strong>Status:</strong> <span style="color: #8B4513; font-weight: 600; text-transform: capitalize;">${safeStatus}</span></p>
                            <p style="margin: 0; color: #333333; font-size: 14px;"><strong>Total:</strong> KSh ${safeTotal}</p>
                          </td>
                        </tr>
                      </table>
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 30px;">
                        <tr>
                          <td style="text-align: center;">
                            <p style="margin: 0; color: #666666; font-size: 14px;">Track your order using order number: <strong>${safeOrderNumber}</strong></p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="background-color: #faf7f5; padding: 30px 40px; text-align: center; border-top: 1px solid #eee;">
                      <p style="margin: 0 0 10px; color: #999999; font-size: 14px;">Thank you for shopping with Rimsy Collections!</p>
                      <p style="margin: 0; color: #999999; font-size: 12px;">If you have any questions, please contact us via WhatsApp.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Rimsy Collections <onboarding@resend.dev>",
        to: [customer_email],
        subject: `${statusConfig.subject} - Order ${safeOrderNumber}`,
        html: emailHtml,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Resend API error:", data);
      return new Response(JSON.stringify({ error: data }), {
        status: res.status,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Email sent successfully:", data);

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending order status email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
