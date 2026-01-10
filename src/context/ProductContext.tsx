import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Product } from './CartContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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
  loading: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  deliveryInfo: DeliveryInfo;
  updateDeliveryInfo: (info: DeliveryInfo) => Promise<void>;
  refreshProducts: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>(defaultDeliveryInfo);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setProducts(data?.map(p => ({
        id: p.id,
        name: p.name,
        price: Number(p.price),
        image: p.image,
        description: p.description || '',
        category: p.category,
      })) || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveryInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('delivery_info')
        .select('*')
        .eq('id', 'main')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setDeliveryInfo({
          areas: data.areas || defaultDeliveryInfo.areas,
          fees: data.fees || defaultDeliveryInfo.fees,
          timeframe: data.timeframe || defaultDeliveryInfo.timeframe,
          notes: data.notes || defaultDeliveryInfo.notes,
        });
      }
    } catch (error) {
      console.error('Error fetching delivery info:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchDeliveryInfo();
  }, []);

  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      const { error } = await supabase
        .from('products')
        .insert({
          name: product.name,
          price: product.price,
          image: product.image,
          description: product.description,
          category: product.category,
        });

      if (error) throw error;
      
      await fetchProducts();
      toast.success('Product added successfully!');
    } catch (error: any) {
      console.error('Error adding product:', error);
      toast.error(error.message || 'Failed to add product');
      throw error;
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({
          name: updates.name,
          price: updates.price,
          image: updates.image,
          description: updates.description,
          category: updates.category,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      
      await fetchProducts();
      toast.success('Product updated successfully!');
    } catch (error: any) {
      console.error('Error updating product:', error);
      toast.error(error.message || 'Failed to update product');
      throw error;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      await fetchProducts();
      toast.success('Product deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting product:', error);
      toast.error(error.message || 'Failed to delete product');
      throw error;
    }
  };

  const updateDeliveryInfo = async (info: DeliveryInfo) => {
    try {
      const { error } = await supabase
        .from('delivery_info')
        .upsert({
          id: 'main',
          areas: info.areas,
          fees: info.fees,
          timeframe: info.timeframe,
          notes: info.notes,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      
      setDeliveryInfo(info);
      toast.success('Delivery info updated!');
    } catch (error: any) {
      console.error('Error updating delivery info:', error);
      toast.error(error.message || 'Failed to update delivery info');
      throw error;
    }
  };

  const refreshProducts = async () => {
    await fetchProducts();
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        addProduct,
        updateProduct,
        deleteProduct,
        deliveryInfo,
        updateDeliveryInfo,
        refreshProducts,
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
