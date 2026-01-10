import { Camera, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import heroModel1 from '@/assets/hero-model-1.jpg';
import heroModel2 from '@/assets/hero-model-2.jpg';

const Hero = () => {
  const { heroPhotos, setHeroPhotos } = useSite();
  const { isAdmin } = useAuth();
  const [uploading, setUploading] = useState<'main' | 'secondary' | null>(null);
  const mainInputRef = useRef<HTMLInputElement>(null);
  const secondaryInputRef = useRef<HTMLInputElement>(null);

  const uploadToStorage = async (file: File, type: 'main' | 'secondary') => {
    const fileExt = file.name.split('.').pop();
    const fileName = `hero-${type}-${Date.now()}.${fileExt}`;
    const filePath = `site/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('products')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleMainPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;

    setUploading('main');
    try {
      const publicUrl = await uploadToStorage(file, 'main');
      await setHeroPhotos({ ...heroPhotos, main: publicUrl });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  const handleSecondaryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;

    setUploading('secondary');
    try {
      const publicUrl = await uploadToStorage(file, 'secondary');
      await setHeroPhotos({ ...heroPhotos, secondary: publicUrl });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  // Use uploaded photos or fallback to default crochet images
  const mainImage = heroPhotos.main || heroModel1;
  const secondaryImage = heroPhotos.secondary || heroModel2;

  return (
    <section className="pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-lavender-dark">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left animate-fade-in">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6 animate-pulse-soft">
              Handmade with Love 💜
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
              Beautiful <span className="text-primary">Crochet</span> Creations
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl mb-8 max-w-lg mx-auto lg:mx-0">
              Discover unique, handcrafted crochet pieces made with premium yarn and endless creativity. Each piece tells a story.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a 
                href="#shop" 
                className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 shadow-soft hover:shadow-hover hover:scale-105"
              >
                Shop Collection
              </a>
              <a 
                href={`https://wa.me/254705818258?text=${encodeURIComponent("Hi! I'm interested in a custom crochet order.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 bg-secondary text-secondary-foreground font-semibold rounded-xl hover:bg-secondary/80 transition-all duration-300 hover:scale-105"
              >
                Custom Orders
              </a>
            </div>
          </div>

          {/* Photo Section */}
          <div className="relative flex justify-center items-center">
            <div className="relative w-full max-w-lg">
              {/* Main Photo */}
              <div className="relative z-10 animate-fade-in group" style={{ animationDelay: '0.2s' }}>
                {isAdmin && (
                  <input 
                    ref={mainInputRef} 
                    type="file" 
                    accept="image/*" 
                    onChange={handleMainPhotoUpload} 
                    className="hidden" 
                  />
                )}
                <div 
                  className={`relative w-full rounded-3xl shadow-card aspect-[4/3] overflow-hidden ${isAdmin ? 'cursor-pointer' : ''}`}
                  onClick={() => isAdmin && mainInputRef.current?.click()}
                >
                  <img 
                    src={mainImage} 
                    alt="Beautiful crochet fashion" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  />
                  {isAdmin && (
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 rounded-full p-3">
                        {uploading === 'main' ? (
                          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Upload className="w-6 h-6 text-primary" />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Secondary Photo */}
              <div className="absolute -bottom-8 -right-4 md:-right-12 w-40 md:w-52 z-20 animate-fade-in animate-float group" style={{ animationDelay: '0.4s' }}>
                {isAdmin && (
                  <input 
                    ref={secondaryInputRef} 
                    type="file" 
                    accept="image/*" 
                    onChange={handleSecondaryPhotoUpload} 
                    className="hidden" 
                  />
                )}
                <div 
                  className={`relative w-full rounded-2xl shadow-hover aspect-[3/4] border-4 border-card overflow-hidden ${isAdmin ? 'cursor-pointer' : ''}`}
                  onClick={() => isAdmin && secondaryInputRef.current?.click()}
                >
                  <img 
                    src={secondaryImage} 
                    alt="Handcrafted crochet detail" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  />
                  {isAdmin && (
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 rounded-full p-2">
                        {uploading === 'secondary' ? (
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera className="w-4 h-4 text-primary" />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl animate-pulse-soft" />
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-accent/20 rounded-full blur-2xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
