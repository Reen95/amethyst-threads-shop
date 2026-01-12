import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import DeliveryInfo from '@/components/DeliveryInfo';
import About from '@/components/About';
import MpesaPayment from '@/components/MpesaPayment';
import Testimonials from '@/components/Testimonials';
import CustomerReviews from '@/components/CustomerReviews';
import ImageUpload from '@/components/ImageUpload';
import { OrderTracking } from '@/components/OrderTracking';
import FAQ from '@/components/FAQ';
import Newsletter from '@/components/Newsletter';
import Footer from '@/components/Footer';
import AdminControls from '@/components/AdminControls';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <ProductGrid />
        <ImageUpload />
        <OrderTracking />
        <MpesaPayment />
        <DeliveryInfo />
        <Testimonials />
        <CustomerReviews />
        <FAQ />
        <Newsletter />
        <About />
      </main>
      <Footer />
      
      {/* Admin controls - only visible to authenticated admins */}
      <AdminControls />
    </div>
  );
};

export default Index;
