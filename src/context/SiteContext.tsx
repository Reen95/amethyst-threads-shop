import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Testimonial {
  id: string;
  name: string;
  text: string;
  rating: number;
  image?: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
}

interface SiteContextType {
  aboutPhoto: string;
  setAboutPhoto: (photo: string) => Promise<void>;
  heroPhotos: { main: string; secondary: string };
  setHeroPhotos: (photos: { main: string; secondary: string }) => Promise<void>;
  testimonials: Testimonial[];
  addTestimonial: (testimonial: Omit<Testimonial, 'id'>) => Promise<void>;
  updateTestimonial: (id: string, testimonial: Partial<Testimonial>) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  mpesaNumber: string;
  setMpesaNumber: (number: string) => Promise<void>;
  loading: boolean;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [aboutPhoto, setAboutPhotoState] = useState<string>('');
  const [heroPhotos, setHeroPhotosState] = useState<{ main: string; secondary: string }>({ main: '', secondary: '' });
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [mpesaNumber, setMpesaNumberState] = useState<string>('0705818258');
  const [loading, setLoading] = useState(true);
  
  // Reviews are stored locally as they're from visitors
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('crochet-reviews');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchSiteSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'main')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setAboutPhotoState(data.about_photo || '');
        setHeroPhotosState({
          main: data.hero_main_photo || '',
          secondary: data.hero_secondary_photo || '',
        });
        setMpesaNumberState(data.mpesa_number || '0705818258');
      }
    } catch (error) {
      console.error('Error fetching site settings:', error);
    }
  };

  const fetchTestimonials = async () => {
    try {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setTestimonials(data?.map(t => ({
        id: t.id,
        name: t.name,
        text: t.text,
        rating: t.rating,
        image: t.image || undefined,
      })) || []);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSiteSettings();
    fetchTestimonials();
  }, []);

  useEffect(() => {
    localStorage.setItem('crochet-reviews', JSON.stringify(reviews));
  }, [reviews]);

  const setAboutPhoto = async (photo: string) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          id: 'main',
          about_photo: photo,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      
      setAboutPhotoState(photo);
      toast.success('About photo updated!');
    } catch (error: any) {
      console.error('Error updating about photo:', error);
      toast.error(error.message || 'Failed to update photo');
      throw error;
    }
  };

  const setHeroPhotos = async (photos: { main: string; secondary: string }) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          id: 'main',
          hero_main_photo: photos.main,
          hero_secondary_photo: photos.secondary,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      
      setHeroPhotosState(photos);
      toast.success('Hero photos updated!');
    } catch (error: any) {
      console.error('Error updating hero photos:', error);
      toast.error(error.message || 'Failed to update photos');
      throw error;
    }
  };

  const setMpesaNumber = async (number: string) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          id: 'main',
          mpesa_number: number,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      
      setMpesaNumberState(number);
      toast.success('M-Pesa number updated!');
    } catch (error: any) {
      console.error('Error updating M-Pesa number:', error);
      toast.error(error.message || 'Failed to update M-Pesa number');
      throw error;
    }
  };

  const addTestimonial = async (testimonial: Omit<Testimonial, 'id'>) => {
    try {
      const { error } = await supabase
        .from('testimonials')
        .insert({
          name: testimonial.name,
          text: testimonial.text,
          rating: testimonial.rating,
          image: testimonial.image,
        });

      if (error) throw error;
      
      await fetchTestimonials();
      toast.success('Testimonial added!');
    } catch (error: any) {
      console.error('Error adding testimonial:', error);
      toast.error(error.message || 'Failed to add testimonial');
      throw error;
    }
  };

  const updateTestimonial = async (id: string, updates: Partial<Testimonial>) => {
    try {
      const { error } = await supabase
        .from('testimonials')
        .update({
          name: updates.name,
          text: updates.text,
          rating: updates.rating,
          image: updates.image,
        })
        .eq('id', id);

      if (error) throw error;
      
      await fetchTestimonials();
      toast.success('Testimonial updated!');
    } catch (error: any) {
      console.error('Error updating testimonial:', error);
      toast.error(error.message || 'Failed to update testimonial');
      throw error;
    }
  };

  const deleteTestimonial = async (id: string) => {
    try {
      const { error } = await supabase
        .from('testimonials')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      await fetchTestimonials();
      toast.success('Testimonial deleted!');
    } catch (error: any) {
      console.error('Error deleting testimonial:', error);
      toast.error(error.message || 'Failed to delete testimonial');
      throw error;
    }
  };

  const addReview = (review: Omit<Review, 'id' | 'date'>) => {
    setReviews(prev => [
      { ...review, id: Date.now().toString(), date: new Date().toLocaleDateString() },
      ...prev,
    ]);
  };

  return (
    <SiteContext.Provider
      value={{
        aboutPhoto,
        setAboutPhoto,
        heroPhotos,
        setHeroPhotos,
        testimonials,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        reviews,
        addReview,
        mpesaNumber,
        setMpesaNumber,
        loading,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};
