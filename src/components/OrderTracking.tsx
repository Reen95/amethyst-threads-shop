import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Package, Truck, CheckCircle, Clock, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  created_at: string;
  total: number;
  items: any[];
  delivery_area: string | null;
}

const statusConfig: Record<OrderStatus, { label: string; icon: React.ElementType; color: string; step: number }> = {
  pending: { label: "Pending", icon: Clock, color: "bg-yellow-500", step: 1 },
  confirmed: { label: "Confirmed", icon: CheckCircle, color: "bg-blue-500", step: 2 },
  processing: { label: "Processing", icon: Package, color: "bg-purple-500", step: 3 },
  shipped: { label: "Shipped", icon: Truck, color: "bg-orange-500", step: 4 },
  delivered: { label: "Delivered", icon: CheckCircle, color: "bg-green-500", step: 5 },
  cancelled: { label: "Cancelled", icon: XCircle, color: "bg-red-500", step: 0 },
};

const statusSteps: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

export const OrderTracking = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      toast.error("Please enter an order number");
      return;
    }
    if (!phoneNumber.trim()) {
      toast.error("Please enter your phone number");
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      // Use RPC to securely verify and fetch order
      const { data, error } = await supabase.rpc("get_order_by_number_and_phone", {
        order_num: orderNumber.trim().toUpperCase(),
        phone: phoneNumber.trim()
      }) as { data: Order[] | null; error: any };

      if (error) throw error;

      if (data && Array.isArray(data) && data.length > 0) {
        setOrder(data[0]);
      } else {
        setOrder(null);
        toast.error("Order not found. Please check your order number and phone number.");
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      toast.error("Failed to find order");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const currentStep = order ? statusConfig[order.status].step : 0;
  const isCancelled = order?.status === "cancelled";

  return (
    <section id="track-order" className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Track Your Order
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Enter your order number to check the current status of your order
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSearch} className="space-y-3 mb-8">
            <div className="flex gap-3">
              <Input
                placeholder="Order number (e.g., RC-20260112-1234)"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="flex-1"
              />
            </div>
            <div className="flex gap-3">
              <Input
                placeholder="Phone number used for order"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="flex-1"
                type="tel"
              />
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span className="ml-2 hidden sm:inline">Track</span>
              </Button>
            </div>
          </form>

          {searched && !loading && !order && (
            <Card className="border-destructive/50 bg-destructive/5">
              <CardContent className="pt-6 text-center">
                <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <p className="text-destructive font-medium">Order not found</p>
                <p className="text-muted-foreground text-sm mt-2">
                  Please check your order number and try again
                </p>
              </CardContent>
            </Card>
          )}

          {order && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <CardTitle className="text-xl">{order.order_number}</CardTitle>
                    <CardDescription>
                      Placed on {new Date(order.created_at).toLocaleDateString("en-KE", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </CardDescription>
                  </div>
                  <Badge className={`${statusConfig[order.status].color} text-white`}>
                    {statusConfig[order.status].label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Progress tracker */}
                {!isCancelled && (
                  <div className="relative">
                    <div className="flex justify-between mb-2">
                      {statusSteps.map((step, index) => {
                        const config = statusConfig[step];
                        const Icon = config.icon;
                        const isCompleted = currentStep > index + 1;
                        const isCurrent = currentStep === index + 1;
                        
                        return (
                          <div key={step} className="flex flex-col items-center flex-1">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                                isCompleted || isCurrent
                                  ? `${config.color} border-transparent text-white`
                                  : "border-muted-foreground/30 text-muted-foreground/50"
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <span className={`text-xs mt-2 text-center ${
                              isCompleted || isCurrent ? "text-foreground font-medium" : "text-muted-foreground"
                            }`}>
                              {config.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {/* Progress line */}
                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted-foreground/20 -z-10 mx-8">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${Math.max(0, (currentStep - 1) / (statusSteps.length - 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {isCancelled && (
                  <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 text-center">
                    <XCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
                    <p className="text-destructive font-medium">This order has been cancelled</p>
                  </div>
                )}

                {/* Order summary */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Order Summary</h4>
                  <div className="space-y-2 text-sm">
                    {Array.isArray(order.items) && order.items.map((item: any, index: number) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-muted-foreground">
                          {item.name} × {item.quantity}
                        </span>
                        <span>KSH {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-semibold border-t pt-2 mt-2">
                      <span>Total</span>
                      <span>KSH {order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {order.delivery_area && (
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Delivery Area:</span> {order.delivery_area}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
};
