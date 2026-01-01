import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Product } from './CartContext';

const defaultProducts: Product[] = [];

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
