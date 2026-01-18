import { useState } from 'react';
import { X, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useCart, CartItem } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
}

interface FieldErrors {
  name?: string;
  phone?: string;
  address?: string;
  general?: string;
}

const Checkout = ({ isOpen, onClose, onBack }: CheckoutProps) => {
  const { items, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(200);
  const [errors, setErrors] = useState<FieldErrors>({});
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    area: 'Nairobi',
    notes: '',
  });

  const areas = [
    { name: 'Nairobi', fee: 200 },
    { name: 'Mombasa', fee: 400 },
    { name: 'Kisumu', fee: 400 },
    { name: 'Nakuru', fee: 350 },
    { name: 'Eldoret', fee: 400 },
    { name: 'Other', fee: 500 },
  ];

  const handleAreaChange = (area: string) => {
    const selectedArea = areas.find(a => a.name === area);
    setFormData(prev => ({ ...prev, area }));
    setDeliveryFee(selectedArea?.fee || 500);
  };

  const grandTotal = totalPrice + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    const name = formData.name.trim();
    const phoneRaw = formData.phone.trim();
    // Normalize phone to avoid backend validation failures caused by spaces/dashes/etc.
    // Keeps digits and an optional leading "+".
    const phone = phoneRaw.replace(/(?!^)\+|[^\d+]/g, '');
    const email = formData.email.trim();
    const address = formData.address.trim();
    const notes = formData.notes.trim();

    const newErrors: FieldErrors = {};

    // Required field checks
    if (!name) {
      newErrors.name = 'Full name is required';
    } else if (name.length > 100) {
      newErrors.name = 'Name is too long (max 100 characters)';
    }

    if (!phone) {
      newErrors.phone = 'Phone number is required';
    } else if (phone.length > 20) {
      newErrors.phone = 'Phone number is too long (max 20 characters)';
    } else if (!/^\+?\d{7,}$/.test(phone)) {
      newErrors.phone = 'Enter a valid phone number';
    }

    if (!address) {
      newErrors.address = 'Delivery address is required';
    } else if (address.length > 500) {
      newErrors.address = 'Address is too long (max 500 characters)';
    }

    // Validate numeric values
    if (totalPrice <= 0 || !Number.isFinite(totalPrice)) {
      newErrors.general = 'Your cart appears empty or invalid';
    }

    if (deliveryFee < 0 || !Number.isFinite(deliveryFee)) {
      newErrors.general = 'Invalid delivery fee';
    }

    if (grandTotal <= 0 || grandTotal > 10000000) {
      newErrors.general = 'Invalid order total';
    }

    if (items.length === 0) {
      newErrors.general = 'Your cart is empty';
    } else if (items.length > 100) {
      newErrors.general = 'Too many items in cart (max 100)';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      // Create order in backend (avoids client RLS/returning issues)
      const orderItems = items.map((item: CartItem) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      }));

      const { data, error } = await supabase.functions.invoke('create-order', {
        body: {
          customer_name: name,
          customer_phone: phone,
          customer_email: email || null,
          delivery_address: address,
          delivery_area: formData.area,
          notes: notes || null,
          items: orderItems,
          subtotal: totalPrice,
          delivery_fee: deliveryFee,
          total: grandTotal,
        },
      });

      if (error) throw error;

      setOrderNumber(String((data as any)?.order_number || ''));
      setOrderPlaced(true);

      setOrderNumber(data.order_number);
      setOrderPlaced(true);
      
      // Send WhatsApp message with order details
      const itemsList = items
        .map(item => {
          const line = `• ${item.name} x${item.quantity} - KSH ${(item.price * item.quantity).toLocaleString()}`;
          const imageLine = item.image ? `\nImage: ${item.image}` : '';
          return line + imageLine;
        })
        .join('\n\n');

      // Putting an image URL in the message makes WhatsApp show a link preview (small photo)
      const firstImageUrl = items.find(i => !!i.image)?.image;

      const whatsappMessage = encodeURIComponent(
        `New Order: ${data.order_number}\n\n` +
        `Customer: ${name}\n` +
        `Phone: ${phone}\n` +
        `Delivery to: ${address}, ${formData.area}\n\n` +
        `Items:\n${itemsList}\n\n` +
        `Subtotal: KSH ${totalPrice.toLocaleString()}\n` +
        `Delivery: KSH ${deliveryFee.toLocaleString()}\n` +
        `Total: KSH ${grandTotal.toLocaleString()}\n\n` +
        (firstImageUrl ? `Preview: ${firstImageUrl}\n\n` : '') +
        (notes ? `Notes: ${notes}` : '')
      );

      window.open(`https://wa.me/254705818258?text=${whatsappMessage}`, '_blank');
      
      clearCart();
      toast.success('Order placed successfully!');
    } catch (error: any) {
      console.error('Order error:', error);

      // Edge function errors may come back in different shapes
      const message =
        String(error?.message || error?.error_description || '') ||
        String((error as any)?.error || '');

      const serverFieldErrors = (error as any)?.context?.fieldErrors || (error as any)?.fieldErrors;
      if (serverFieldErrors && typeof serverFieldErrors === 'object') {
        setErrors({
          name: serverFieldErrors.name,
          phone: serverFieldErrors.phone,
          address: serverFieldErrors.address,
          general: serverFieldErrors.total || serverFieldErrors.items || serverFieldErrors.subtotal || serverFieldErrors.delivery_fee,
        });
        return;
      }

      setErrors({ general: message || 'Failed to place order. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOrderPlaced(false);
    setOrderNumber('');
    setErrors({});
    setFormData({ name: '', phone: '', email: '', address: '', area: 'Nairobi', notes: '' });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50" onClick={handleClose} />

      {/* Checkout Panel */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-card z-50 shadow-2xl overflow-y-auto">
        <div className="flex flex-col min-h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card z-10">
            {!orderPlaced && (
              <button onClick={onBack} className="p-2 hover:bg-secondary rounded-full transition-colors">
                <ArrowLeft className="w-5 h-5 text-foreground" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-foreground">
              {orderPlaced ? 'Order Confirmed!' : 'Checkout'}
            </h2>
            <button onClick={handleClose} className="p-2 hover:bg-secondary rounded-full transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </div>

          {orderPlaced ? (
            /* Success State */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <CheckCircle className="w-20 h-20 text-green-500 mb-6" />
              <h3 className="font-display text-2xl font-bold text-foreground mb-2">Thank You!</h3>
              <p className="text-muted-foreground mb-4">Your order has been placed successfully.</p>
              <div className="bg-secondary/50 rounded-xl p-4 mb-6">
                <p className="text-sm text-muted-foreground">Order Number</p>
                <p className="font-mono text-xl font-bold text-primary">{orderNumber}</p>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                We've opened WhatsApp for you to confirm your order. We'll get in touch soon!
              </p>
              <Button onClick={handleClose} className="w-full">
                Continue Shopping
              </Button>
            </div>
          ) : (
            /* Checkout Form */
            <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-6">
              {/* Order Summary */}
              <div className="bg-secondary/30 rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-3">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between">
                      <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
                      <span className="text-foreground">KSH {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-border pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">KSH {totalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivery ({formData.area})</span>
                      <span className="text-foreground">KSH {deliveryFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg mt-2">
                      <span className="text-foreground">Total</span>
                      <span className="text-primary">KSH {grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error Panel */}
              {Object.keys(errors).length > 0 && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex gap-3">
                  <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-destructive">Please fix the following:</p>
                    <ul className="list-disc list-inside text-destructive/90 space-y-0.5">
                      {errors.name && <li>{errors.name}</li>}
                      {errors.phone && <li>{errors.phone}</li>}
                      {errors.address && <li>{errors.address}</li>}
                      {errors.general && <li>{errors.general}</li>}
                    </ul>
                  </div>
                </div>
              )}

              {/* Customer Details */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Your Details</h3>
                <div>
                  <Input
                    placeholder="Full Name *"
                    value={formData.name}
                    onChange={e => { setFormData(prev => ({ ...prev, name: e.target.value })); setErrors(prev => ({ ...prev, name: undefined })); }}
                    className={errors.name ? 'border-destructive focus-visible:ring-destructive' : ''}
                    required
                  />
                </div>
                <div>
                  <Input
                    placeholder="Phone Number *"
                    type="tel"
                    value={formData.phone}
                    onChange={e => { setFormData(prev => ({ ...prev, phone: e.target.value })); setErrors(prev => ({ ...prev, phone: undefined })); }}
                    className={errors.phone ? 'border-destructive focus-visible:ring-destructive' : ''}
                    required
                  />
                </div>
                <Input
                  placeholder="Email (optional)"
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>

              {/* Delivery Details */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Delivery</h3>
                <select
                  value={formData.area}
                  onChange={e => handleAreaChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-background border border-input text-foreground"
                >
                  {areas.map(area => (
                    <option key={area.name} value={area.name}>
                      {area.name} - KSH {area.fee}
                    </option>
                  ))}
                </select>
                <Textarea
                  placeholder="Delivery Address *"
                  value={formData.address}
                  onChange={e => { setFormData(prev => ({ ...prev, address: e.target.value })); setErrors(prev => ({ ...prev, address: undefined })); }}
                  className={errors.address ? 'border-destructive focus-visible:ring-destructive' : ''}
                  required
                  rows={3}
                />
                <Textarea
                  placeholder="Order Notes (optional)"
                  value={formData.notes}
                  onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                />
              </div>

              {/* Submit */}
              <Button type="submit" className="w-full py-6 text-lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Placing Order...
                  </>
                ) : (
                  `Place Order - KSH ${grandTotal.toLocaleString()}`
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default Checkout;
