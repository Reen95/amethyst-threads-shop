import { Truck, MapPin, Clock, Info } from 'lucide-react';
import { useProducts } from '@/context/ProductContext';

const DeliveryInfo = () => {
  const { deliveryInfo } = useProducts();

  return (
    <section id="delivery" className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Delivery Information
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            We deliver across Kenya. Here's everything you need to know about our delivery services.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {/* Delivery Areas */}
          <div className="bg-card p-6 rounded-2xl shadow-soft text-center animate-fade-in hover-scale" style={{ animationDelay: '0.1s' }}>
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Delivery Areas</h3>
            <p className="text-muted-foreground text-sm">{deliveryInfo.areas}</p>
          </div>

          {/* Delivery Fees */}
          <div className="bg-card p-6 rounded-2xl shadow-soft text-center animate-fade-in hover-scale" style={{ animationDelay: '0.2s' }}>
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Delivery Fees</h3>
            <p className="text-muted-foreground text-sm">{deliveryInfo.fees}</p>
          </div>

          {/* Timeframe */}
          <div className="bg-card p-6 rounded-2xl shadow-soft text-center animate-fade-in hover-scale" style={{ animationDelay: '0.3s' }}>
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Timeframe</h3>
            <p className="text-muted-foreground text-sm">{deliveryInfo.timeframe}</p>
          </div>

          {/* Notes */}
          <div className="bg-card p-6 rounded-2xl shadow-soft text-center animate-fade-in hover-scale" style={{ animationDelay: '0.4s' }}>
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Info className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Special Offers</h3>
            <p className="text-muted-foreground text-sm">{deliveryInfo.notes}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DeliveryInfo;
