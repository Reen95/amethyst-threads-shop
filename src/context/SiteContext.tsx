import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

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
  setAboutPhoto: (photo: string) => void;
  heroPhotos: { main: string; secondary: string };
  setHeroPhotos: (photos: { main: string; secondary: string }) => void;
  testimonials: Testimonial[];
  addTestimonial: (testimonial: Omit<Testimonial, 'id'>) => void;
  updateTestimonial: (id: string, testimonial: Partial<Testimonial>) => void;
  deleteTestimonial: (id: string) => void;
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  mpesaNumber: string;
  setMpesaNumber: (number: string) => void;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [aboutPhoto, setAboutPhotoState] = useState<string>(() => {
    return localStorage.getItem('crochet-about-photo') || '';
  });

  const [heroPhotos, setHeroPhotosState] = useState<{ main: string; secondary: string }>(() => {
    const saved = localStorage.getItem('crochet-hero-photos');
    return saved ? JSON.parse(saved) : { main: '', secondary: '' };
  });

  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => {
    const saved = localStorage.getItem('crochet-testimonials');
    return saved ? JSON.parse(saved) : [];
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('crochet-reviews');
    return saved ? JSON.parse(saved) : [];
  });

  const [mpesaNumber, setMpesaNumberState] = useState<string>(() => {
    return localStorage.getItem('crochet-mpesa') || '0705818258';
  });

  useEffect(() => {
    localStorage.setItem('crochet-about-photo', aboutPhoto);
  }, [aboutPhoto]);

  useEffect(() => {
    localStorage.setItem('crochet-hero-photos', JSON.stringify(heroPhotos));
  }, [heroPhotos]);

  useEffect(() => {
    localStorage.setItem('crochet-testimonials', JSON.stringify(testimonials));
  }, [testimonials]);

  useEffect(() => {
    localStorage.setItem('crochet-reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('crochet-mpesa', mpesaNumber);
  }, [mpesaNumber]);

  const setAboutPhoto = (photo: string) => setAboutPhotoState(photo);
  const setHeroPhotos = (photos: { main: string; secondary: string }) => setHeroPhotosState(photos);
  const setMpesaNumber = (number: string) => setMpesaNumberState(number);

  const addTestimonial = (testimonial: Omit<Testimonial, 'id'>) => {
    setTestimonials(prev => [...prev, { ...testimonial, id: Date.now().toString() }]);
  };

  const updateTestimonial = (id: string, updates: Partial<Testimonial>) => {
    setTestimonials(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTestimonial = (id: string) => {
    setTestimonials(prev => prev.filter(t => t.id !== id));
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
