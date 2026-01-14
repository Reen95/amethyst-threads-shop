import { useState, useMemo } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Product } from '@/context/CartContext';

interface ProductSearchProps {
  products: Product[];
  onFilteredProducts: (products: Product[]) => void;
  maxPrice: number;
}

const ProductSearch = ({ products, onFilteredProducts, maxPrice }: ProductSearchProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice]);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Update price range when maxPrice changes
  useMemo(() => {
    if (priceRange[1] === 0 || priceRange[1] > maxPrice) {
      setPriceRange([0, maxPrice]);
    }
  }, [maxPrice]);

  // Filter products based on search and price
  useMemo(() => {
    const filtered = products.filter(product => {
      const matchesSearch = searchQuery.trim() === '' || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      
      return matchesSearch && matchesPrice;
    });
    
    onFilteredProducts(filtered);
  }, [searchQuery, priceRange, products, onFilteredProducts]);

  const clearSearch = () => {
    setSearchQuery('');
  };

  const resetFilters = () => {
    setPriceRange([0, maxPrice]);
    setSearchQuery('');
  };

  const hasActiveFilters = searchQuery.trim() !== '' || priceRange[0] > 0 || priceRange[1] < maxPrice;

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-8">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Price Filter Popover */}
      <Popover open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            className={`gap-2 ${hasActiveFilters ? 'border-primary text-primary' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-primary" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Price Range</h4>
              {hasActiveFilters && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={resetFilters}
                  className="text-xs h-7"
                >
                  Reset All
                </Button>
              )}
            </div>
            
            <div className="space-y-3">
              <Slider
                value={priceRange}
                onValueChange={(value) => setPriceRange(value as [number, number])}
                min={0}
                max={maxPrice}
                step={100}
                className="w-full"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>KSH {priceRange[0].toLocaleString()}</span>
                <span>KSH {priceRange[1].toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Showing products between KSH {priceRange[0].toLocaleString()} and KSH {priceRange[1].toLocaleString()}
              </p>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default ProductSearch;