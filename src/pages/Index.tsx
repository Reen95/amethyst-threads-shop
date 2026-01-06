import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import DeliveryInfo from '@/components/DeliveryInfo';
import About from '@/components/About';
import MpesaPayment from '@/components/MpesaPayment';
import Testimonials from '@/components/Testimonials';
import CustomerReviews from '@/components/CustomerReviews';
import ImageUpload from '@/components/ImageUpload';
import FAQ from '@/components/FAQ';
import Newsletter from '@/components/Newsletter';
import Footer from '@/components/Footer';
import ProductManager from '@/components/ProductManager';
import TestimonialsManager from '@/components/TestimonialsManager';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

const Index = () => {
  const [showTestimonialsManager, setShowTestimonialsManager] = useState(false);

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <ProductGrid />
        <ImageUpload />
        <MpesaPayment />
        <DeliveryInfo />
        <Testimonials />
        <CustomerReviews />
        <FAQ />
        <Newsletter />
        <About />
      </main>
      <Footer />
      <ProductManager />
      <TestimonialsManager 
        isOpen={showTestimonialsManager} 
        onClose={() => setShowTestimonialsManager(false)} 
      />
      
      {/* Admin Button */}
      <Button
        onClick={() => setShowTestimonialsManager(true)}
        className="fixed bottom-20 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
      >
        <Settings className="w-5 h-5" />
      </Button>
    </div>
  );
};

export default Index;
