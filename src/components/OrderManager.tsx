import { useState, useEffect } from 'react';
import { X, Package, Clock, CheckCircle, Truck, MapPin, Phone, Mail, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  delivery_address: string;
  delivery_area: string | null;
  items: Array<{ id: string; name: string; price: number; quantity: number; image?: string }>;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  notes: string | null;
  created_at: string;
}

interface OrderManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-500', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-500', icon: CheckCircle },
  processing: { label: 'Processing', color: 'bg-purple-500', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-indigo-500', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-500', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-500', icon: X },
};

const OrderManager = ({ isOpen, onClose }: OrderManagerProps) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to match our Order type
      const transformedOrders: Order[] = (data || []).map(order => ({
        ...order,
        items: (order.items as unknown as Order['items']) || [],
      }));
      setOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen]);

  const updateStatus = async (orderId: string, newStatus: Order['status']) => {
    setUpdating(true);
    try {
      const order = orders.find(o => o.id === orderId);
      
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
      toast.success(`Order status updated to ${statusConfig[newStatus].label}`);

      // Send email notification if customer has email
      if (order?.customer_email) {
        try {
          const { error: emailError } = await supabase.functions.invoke('send-order-status-email', {
            body: {
              order_number: order.order_number,
              customer_name: order.customer_name,
              customer_email: order.customer_email,
              status: newStatus,
              total: order.total,
            },
          });
          
          if (emailError) {
            console.error('Failed to send email notification:', emailError);
          } else {
            toast.success('Customer notified via email');
          }
        } catch (emailErr) {
          console.error('Email notification error:', emailErr);
        }
      }
    } catch (error: any) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter);

  const orderCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50" onClick={onClose} />

      {/* Panel */}
      <div className="fixed inset-4 md:inset-10 bg-card rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-2xl font-bold text-foreground">Order Management</h2>
            <Button variant="ghost" size="sm" onClick={fetchOrders} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 p-4 border-b border-border overflow-x-auto">
          {(['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === status 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {status === 'all' ? 'All' : statusConfig[status].label} ({orderCounts[status]})
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Order List */}
          <div className={`${selectedOrder ? 'hidden md:block md:w-1/2' : 'w-full'} overflow-y-auto p-4 border-r border-border`}>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <Package className="w-16 h-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No orders found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map(order => {
                  const StatusIcon = statusConfig[order.status].icon;
                  return (
                    <button
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`w-full text-left p-4 rounded-xl border transition-all hover:shadow-md ${
                        selectedOrder?.id === order.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border bg-secondary/30 hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-mono font-bold text-primary">{order.order_number}</p>
                          <p className="font-medium text-foreground">{order.customer_name}</p>
                        </div>
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs text-white ${statusConfig[order.status].color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig[order.status].label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()}
                        </span>
                        <span className="font-semibold text-foreground">
                          KSH {order.total.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Details */}
          {selectedOrder && (
            <div className="flex-1 overflow-y-auto p-6">
              <button
                onClick={() => setSelectedOrder(null)}
                className="md:hidden mb-4 text-primary hover:underline"
              >
                ← Back to orders
              </button>

              <div className="space-y-6">
                {/* Order Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-2xl font-bold text-primary">{selectedOrder.order_number}</p>
                    <p className="text-muted-foreground">
                      {new Date(selectedOrder.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`flex items-center gap-2 px-3 py-2 rounded-full text-white ${statusConfig[selectedOrder.status].color}`}>
                    {(() => { const Icon = statusConfig[selectedOrder.status].icon; return <Icon className="w-4 h-4" />; })()}
                    {statusConfig[selectedOrder.status].label}
                  </span>
                </div>

                {/* Customer Info */}
                <div className="bg-secondary/30 rounded-xl p-4 space-y-3">
                  <h3 className="font-semibold text-foreground">Customer</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{selectedOrder.customer_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <a href={`tel:${selectedOrder.customer_phone}`} className="hover:text-primary">
                        {selectedOrder.customer_phone}
                      </a>
                    </div>
                    {selectedOrder.customer_email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <a href={`mailto:${selectedOrder.customer_email}`} className="hover:text-primary">
                          {selectedOrder.customer_email}
                        </a>
                      </div>
                    )}
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 mt-0.5" />
                      <span>{selectedOrder.delivery_address}, {selectedOrder.delivery_area}</span>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-secondary/30 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Items</h3>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{item.name}</p>
                          <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold text-foreground">
                          KSH {(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border mt-4 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">KSH {selectedOrder.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="text-foreground">KSH {selectedOrder.delivery_fee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg">
                      <span className="text-foreground">Total</span>
                      <span className="text-primary">KSH {selectedOrder.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div className="bg-secondary/30 rounded-xl p-4">
                    <h3 className="font-semibold text-foreground mb-2">Notes</h3>
                    <p className="text-muted-foreground">{selectedOrder.notes}</p>
                  </div>
                )}

                {/* Status Actions */}
                <div className="bg-secondary/30 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Update Status</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map(status => (
                      <Button
                        key={status}
                        variant={selectedOrder.status === status ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => updateStatus(selectedOrder.id, status)}
                        disabled={updating || selectedOrder.status === status}
                        className="text-xs"
                      >
                        {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : statusConfig[status].label}
                      </Button>
                    ))}
                  </div>
                </div>

              {/* WhatsApp Contact */}
                <Button
                  onClick={() => {
                    const message = encodeURIComponent(
                      `Hi ${selectedOrder.customer_name}! This is regarding your order ${selectedOrder.order_number}.`
                    );
                    window.open(`https://wa.me/${selectedOrder.customer_phone.replace(/\D/g, '')}?text=${message}`, '_blank');
                  }}
                  className="w-full"
                  variant="outline"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Contact via WhatsApp
                </Button>

                {/* Delete Order */}
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={async () => {
                    if (!confirm(`Delete order ${selectedOrder.order_number}? This cannot be undone.`)) return;
                    try {
                      const { error } = await supabase.from('orders').delete().eq('id', selectedOrder.id);
                      if (error) throw error;
                      setOrders(prev => prev.filter(o => o.id !== selectedOrder.id));
                      setSelectedOrder(null);
                      toast.success('Order deleted');
                    } catch (e: any) {
                      console.error(e);
                      toast.error('Failed to delete order');
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Order
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OrderManager;
