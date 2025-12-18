import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import DeliveryInfo from '@/components/DeliveryInfo';
import About from '@/components/About';
import ImageUpload from '@/components/ImageUpload';
import Footer from '@/components/Footer';
import ProductManager from '@/components/ProductManager';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <ProductGrid />
        <DeliveryInfo />
        <About />
        <ImageUpload />
      </main>
      <Footer />
      <ProductManager />
    </div>
  );
};

export default Index;
