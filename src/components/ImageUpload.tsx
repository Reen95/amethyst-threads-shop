import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

const ImageUpload = () => {
  const [images, setImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select only image files');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setImages(prev => [...prev, reader.result as string]);
        toast.success('Image uploaded successfully!');
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    toast.info('Image removed');
  };

  return (
    <section id="upload" className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4 animate-fade-in">
            ✨ Custom Orders Welcome
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Share Your Dream Design
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-2">
            Want something unique? Upload photos of crochet designs you love, Pinterest inspiration, or your own sketches. We'll handcraft your vision into reality!
          </p>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            💡 <strong>How it works:</strong> Upload your inspiration images → We'll review them → Chat on WhatsApp to discuss details → Get a custom quote → Your unique piece is crafted!
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Upload Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-primary/40 rounded-2xl p-8 md:p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-lg">
                  Click to upload images
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                  or drag and drop your files here
                </p>
              </div>
              <p className="text-muted-foreground text-xs">
                Supports: JPG, PNG, GIF, WEBP
              </p>
            </div>
          </div>

          {/* Uploaded Images Preview */}
          {images.length > 0 && (
            <div className="mt-8">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Uploaded Images ({images.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image}
                      alt={`Uploaded ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-xl shadow-card"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage(index);
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Remove image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Send to WhatsApp */}
              <div className="mt-6 text-center">
                <a
                  href={`https://wa.me/254705818258?text=${encodeURIComponent(
                    `Hi! I have uploaded ${images.length} inspiration image(s) for a custom crochet order. Can we discuss the design?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 shadow-soft"
                >
                  Discuss Custom Order on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ImageUpload;
