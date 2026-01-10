import { Camera, Upload } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

const About = () => {
  const { aboutPhoto, setAboutPhoto } = useSite();
  const { isAdmin } = useAuth();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `about-${Date.now()}.${fileExt}`;
      const filePath = `site/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      await setAboutPhoto(publicUrl);
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <section id="about" className="py-16 md:py-24 bg-lavender-dark">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative order-2 lg:order-1">
            <div className="relative max-w-md mx-auto">
              {aboutPhoto ? (
                <div className="relative group">
                  <img 
                    src={aboutPhoto} 
                    alt="About Reen's Crochet" 
                    className="w-full rounded-3xl shadow-card aspect-square object-cover" 
                  />
                  {isAdmin && (
                    <button 
                      onClick={() => fileInputRef.current?.click()} 
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl flex items-center justify-center"
                      disabled={uploading}
                    >
                      <div className="text-white text-center">
                        {uploading ? (
                          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        ) : (
                          <Upload className="w-8 h-8 mx-auto mb-2" />
                        )}
                        <span>{uploading ? 'Uploading...' : 'Change Photo'}</span>
                      </div>
                    </button>
                  )}
                </div>
              ) : isAdmin ? (
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="w-full rounded-3xl shadow-card aspect-square bg-gradient-to-br from-primary/20 to-accent/20 flex flex-col items-center justify-center border-2 border-dashed border-primary/30 hover:border-primary/50 transition-colors cursor-pointer"
                  disabled={uploading}
                >
                  {uploading ? (
                    <div className="w-16 h-16 border-4 border-primary/50 border-t-transparent rounded-full animate-spin mb-4" />
                  ) : (
                    <Camera className="w-16 h-16 text-primary/50 mb-4" />
                  )}
                  <p className="text-primary/70 font-medium text-center px-4">
                    {uploading ? 'Uploading...' : 'Click to add your about photo'}
                  </p>
                </button>
              ) : (
                <div className="w-full rounded-3xl shadow-card aspect-square bg-gradient-to-br from-primary/20 to-accent/20 flex flex-col items-center justify-center">
                  <Camera className="w-16 h-16 text-primary/50 mb-4" />
                  <p className="text-primary/70 font-medium text-center px-4">About photo coming soon</p>
                </div>
              )}
              {isAdmin && (
                <input 
                  ref={fileInputRef} 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload} 
                  className="hidden" 
                />
              )}
              <div className="absolute -bottom-6 -right-6 bg-card p-6 rounded-2xl shadow-hover">
                <p className="font-display text-4xl font-bold text-primary">5+</p>
                <p className="text-muted-foreground text-sm">Years of Crafting</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2 text-center lg:text-left">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Our Story
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
              Crafted With Passion & Purpose
            </h2>
            <p className="text-muted-foreground text-lg mb-6">
              Welcome to Reen's Crochet! I'm Reen, and I've been creating beautiful handmade crochet pieces for over 5 years. What started as a hobby has grown into a passion for crafting unique, high-quality items.
            </p>
            <p className="text-muted-foreground text-lg mb-8">
              Each piece is made with love, attention to detail, and premium quality yarn. I specialize in creating trendy tops, dresses, bags, and accessories that make you stand out.
            </p>

            {/* Features */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">✨</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Handmade</h4>
                  <p className="text-muted-foreground text-sm">Each piece crafted by hand</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">🧶</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Quality Yarn</h4>
                  <p className="text-muted-foreground text-sm">Premium materials only</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">💜</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Custom Orders</h4>
                  <p className="text-muted-foreground text-sm">Made to your preferences</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">🚚</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Delivery</h4>
                  <p className="text-muted-foreground text-sm">Countrywide shipping</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
