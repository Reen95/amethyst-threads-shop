import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Sparkles, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    
    try {
      // Check if already subscribed
      const { data: existing } = await supabase
        .from('newsletter_subscribers')
        .select('email')
        .eq('email', email.toLowerCase())
        .single();

      if (existing) {
        toast.info('You\'re already subscribed! We\'ll keep you updated.');
        setEmail('');
        setIsLoading(false);
        return;
      }

      // Save to database
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: email.toLowerCase() });

      if (error) throw error;

      setIsSubscribed(true);
      toast.success('Welcome! You\'re now subscribed to our newsletter.');
      setEmail('');
    } catch (error: any) {
      console.error('Subscription error:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-primary/10 via-accent/10 to-secondary/30">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-accent/20 text-accent-foreground rounded-full text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            Stay Updated
          </div>
          
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Get First Access to New Designs
          </h2>
          
          <p className="text-muted-foreground text-lg mb-3">
            Subscribe to our newsletter for exclusive previews of new crochet creations, special offers, and styling tips.
          </p>

          {/* What you'll get section */}
          <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm text-foreground/80">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-primary" /> New product alerts
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-primary" /> Exclusive discounts
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-primary" /> Styling tips
            </span>
          </div>

          {isSubscribed ? (
            <div className="bg-primary/10 rounded-xl p-6 max-w-md mx-auto">
              <CheckCircle className="w-12 h-12 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">You're on the list!</h3>
              <p className="text-muted-foreground text-sm">
                We'll email you when we launch new designs or have special offers.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 rounded-xl"
                />
              </div>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="h-12 px-6 rounded-xl font-semibold"
              >
                {isLoading ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </form>
          )}

          <p className="text-xs text-muted-foreground mt-4">
            No spam, unsubscribe anytime. We respect your privacy.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
