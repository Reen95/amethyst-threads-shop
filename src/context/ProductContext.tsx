import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Product } from './CartContext';

const defaultProducts: Product[] = [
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

interface DeliveryInfo {
  areas: string;
  fees: string;
  timeframe: string;
  notes: string;
}

const defaultDeliveryInfo: DeliveryInfo = {
  areas: 'Nairobi, Mombasa, Kisumu, Nakuru, Eldoret',
  fees: 'Nairobi: KSH 200 | Other towns: KSH 350-500',
  timeframe: '2-5 business days',
  notes: 'Free delivery for orders above KSH 5,000. Pick-up available in Nairobi CBD.',
};

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  deliveryInfo: DeliveryInfo;
  updateDeliveryInfo: (info: DeliveryInfo) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('crochet-products');
    return saved ? JSON.parse(saved) : defaultProducts;
  });

  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>(() => {
    const saved = localStorage.getItem('crochet-delivery');
    return saved ? JSON.parse(saved) : defaultDeliveryInfo;
  });

  useEffect(() => {
    localStorage.setItem('crochet-products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('crochet-delivery', JSON.stringify(deliveryInfo));
  }, [deliveryInfo]);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const updateDeliveryInfo = (info: DeliveryInfo) => {
    setDeliveryInfo(info);
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        deliveryInfo,
        updateDeliveryInfo,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
