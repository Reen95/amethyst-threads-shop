import { Phone, Copy, CheckCircle, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { toast } from 'sonner';

const MpesaPayment = () => {
  const { mpesaNumber } = useSite();
  const [copied, setCopied] = useState(false);

  const copyNumber = () => {
    navigator.clipboard.writeText(mpesaNumber);
    setCopied(true);
    toast.success('M-Pesa number copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  // Format number for WhatsApp: remove leading 0 and add country code
  const formatWhatsAppNumber = (num: string) => {
    const cleaned = num.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      return '254' + cleaned.slice(1);
    }
    if (cleaned.startsWith('254')) {
      return cleaned;
    }
    return '254' + cleaned;
  };

  const whatsappNumber = formatWhatsAppNumber(mpesaNumber);
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi! I just made an M-Pesa payment for my order.')}`;

  return (
    <section id="payment" className="py-16 md:py-24 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            Payment
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Pay via M-Pesa
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Make your payment easily using M-Pesa. After placing your order, send payment to the number below.
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <div className="bg-card rounded-3xl shadow-card p-8 text-center animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-float">
              <Phone className="w-10 h-10 text-green-600" />
            </div>
            
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              M-Pesa Paybill/Till
            </h3>
            
            <div className="bg-muted/50 rounded-2xl p-6 mb-6">
              <p className="text-muted-foreground text-sm mb-2">Send payment to:</p>
              <div className="flex items-center justify-center gap-3">
                <span className="font-display text-3xl font-bold text-primary">
                  {mpesaNumber}
                </span>
                <button
                  onClick={copyNumber}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors hover-scale"
                  aria-label="Copy number"
                >
                  {copied ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-3 text-left">
              <h4 className="font-semibold text-foreground">How to pay:</h4>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground text-sm">
                <li>Go to M-Pesa on your phone</li>
                <li>Select "Send Money"</li>
                <li>Enter the number: <strong>{mpesaNumber}</strong></li>
                <li>Enter the amount from your order</li>
                <li>Enter your M-Pesa PIN</li>
                <li>Send us a screenshot on WhatsApp</li>
              </ol>
            </div>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full font-medium transition-all hover-scale"
            >
              <MessageCircle className="w-4 h-4" />
              Confirm on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MpesaPayment;
