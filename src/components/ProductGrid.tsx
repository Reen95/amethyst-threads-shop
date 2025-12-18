import { useState } from 'react';
import ProductCard from './ProductCard';
import { Product } from '@/context/CartContext';

const categories = ['All', 'Tops', 'Dresses', 'Accessories', 'Bags'];

const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Lavender Dream Top',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&h=500&fit=crop',
    description: 'A beautiful handmade lavender crochet top perfect for summer vibes.',
    category: 'Tops',
  },
  {
    id: '2',
    name: 'Bohemian Maxi Dress',
    price: 4500,
    image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&h=500&fit=crop',
    description: 'Elegant crochet maxi dress with intricate patterns.',
    category: 'Dresses',
  },
  {
    id: '3',
    name: 'Crochet Bucket Hat',
    price: 800,
    image: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=500&h=500&fit=crop',
    description: 'Trendy handmade bucket hat for any occasion.',
    category: 'Accessories',
  },
  {
    id: '4',
    name: 'Boho Shoulder Bag',
    price: 1500,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500&h=500&fit=crop',
    description: 'Stylish crochet shoulder bag with beautiful patterns.',
    category: 'Bags',
  },
  {
    id: '5',
    name: 'Summer Crop Top',
    price: 1800,
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=500&h=500&fit=crop',
    description: 'Cute and comfy crochet crop top for beach days.',
    category: 'Tops',
  },
  {
    id: '6',
    name: 'Festival Mini Dress',
    price: 3500,
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500&h=500&fit=crop',
    description: 'Perfect crochet mini dress for festivals and parties.',
    category: 'Dresses',
  },
];

const ProductGrid = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredProducts =
    activeCategory === 'All'
      ? sampleProducts
      : sampleProducts.filter(p => p.category === activeCategory);

  return (
    <section id="shop" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Our Collection
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Each piece is handmade with love and care. Browse our unique crochet creations.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                activeCategory === category
                  ? 'bg-primary text-primary-foreground shadow-soft'
                  : 'bg-secondary text-secondary-foreground hover:bg-primary/20'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProducts.map((product, index) => (
            <div
              key={product.id}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;
