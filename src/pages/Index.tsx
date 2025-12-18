import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import About from '@/components/About';
import ImageUpload from '@/components/ImageUpload';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <ProductGrid />
        <About />
        <ImageUpload />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
