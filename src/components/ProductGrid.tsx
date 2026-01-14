import { useState, useMemo, useCallback } from 'react';
import ProductCard from './ProductCard';
import ProductSearch from './ProductSearch';
import { useProducts } from '@/context/ProductContext';
import { Product } from '@/context/CartContext';
import { Loader2 } from 'lucide-react';

const categories = ['All', 'Tops', 'Dresses', 'Sweaters', 'Shorts', 'Shirts', 'Hats', 'Accessories', 'Bags'];

const ProductGrid = () => {
  const { products, loading } = useProducts();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchFilteredProducts, setSearchFilteredProducts] = useState<Product[]>([]);
  
  // Calculate max price for the price filter
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 10000;
    return Math.ceil(Math.max(...products.map(p => p.price)) / 1000) * 1000;
  }, [products]);

  // Memoized callback for search filter
  const handleFilteredProducts = useCallback((filtered: Product[]) => {
    setSearchFilteredProducts(filtered);
  }, []);
  
  // Apply category filter on top of search filter
  const displayedProducts = useMemo(() => {
    const baseProducts = searchFilteredProducts.length > 0 || products.length === 0 
      ? searchFilteredProducts 
      : products;
    
    return activeCategory === 'All' 
      ? baseProducts 
      : baseProducts.filter(p => p.category === activeCategory);
  }, [searchFilteredProducts, products, activeCategory]);

  return (
    <section id="shop" className="py-16 md:py-24 bg-lavender-dark">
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

        {/* Search and Filters */}
        <ProductSearch 
          products={products}
          onFilteredProducts={handleFilteredProducts}
          maxPrice={maxPrice}
        />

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

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading products...</p>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              {products.length === 0 
                ? "No products available yet. Check back soon!" 
                : "No products match your search or filters."}
            </p>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {displayedProducts.map((product, index) => (
              <div
                key={product.id}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
