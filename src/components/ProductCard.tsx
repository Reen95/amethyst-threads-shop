import { ShoppingCart, Heart } from 'lucide-react';
import { Product, useCart } from '@/context/CartContext';
import { useState } from 'react';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const [isLiked, setIsLiked] = useState(false);

  const handleAddToCart = () => {
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="group card-product p-4 animate-scale-in">
      {/* Image Container */}
      <div className="relative overflow-hidden rounded-xl mb-4">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full aspect-square bg-muted flex items-center justify-center text-sm text-muted-foreground">
            No photo yet
          </div>
        )}
        
        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors duration-300 flex items-end justify-center pb-4">
          <button
            onClick={handleAddToCart}
            className="translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 bg-primary text-primary-foreground px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:bg-primary/90"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
        </div>

        {/* Like Button */}
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-3 right-3 p-2 bg-card/80 backdrop-blur-sm rounded-full transition-colors hover:bg-card"
          aria-label={isLiked ? 'Unlike' : 'Like'}
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isLiked ? 'fill-accent text-accent' : 'text-foreground'
            }`}
          />
        </button>

        {/* Category Badge */}
        <span className="absolute top-3 left-3 px-3 py-1 bg-card/80 backdrop-blur-sm rounded-full text-xs font-medium text-foreground">
          {product.category}
        </span>
      </div>

      {/* Product Info */}
      <div className="space-y-2">
        <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-2">
          {product.description}
        </p>
        <p className="text-primary text-xl font-bold">
          KSH {product.price.toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default ProductCard;
