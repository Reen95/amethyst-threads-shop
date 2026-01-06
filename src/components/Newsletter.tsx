import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    
    // Simulate API call - in production this would save to database
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success('Thank you for subscribing! You\'ll receive updates about new designs and offers.');
    setEmail('');
    setIsLoading(false);
  };

  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/20">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            Stay Updated
          </div>
          
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Get First Access to New Designs
          </h2>
          
          <p className="text-muted-foreground text-lg mb-8">
            Subscribe to our newsletter for exclusive previews of new crochet creations, special offers, and styling tips.
          </p>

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

          <p className="text-xs text-muted-foreground mt-4">
            No spam, unsubscribe anytime. We respect your privacy.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
