import { useEffect, useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type StagedImage = {
  file: File;
  previewUrl: string;
};

const MAX_FILES = 10;
const MAX_FILE_MB = 8;

const ImageUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploaded, setUploaded] = useState<StagedImage[]>([]);
  const [form, setForm] = useState({ name: '', phone: '', note: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      uploaded.forEach((u) => URL.revokeObjectURL(u.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stageFiles = (files: FileList) => {
    const incoming: StagedImage[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select only image files');
        continue;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error(`"${file.name}" is larger than ${MAX_FILE_MB} MB`);
        continue;
      }
      incoming.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    if (incoming.length === 0) return;

    setUploaded((prev) => {
      const combined = [...prev, ...incoming];
      if (combined.length > MAX_FILES) {
        toast.error(`You can upload at most ${MAX_FILES} images`);
        const allowed = combined.slice(0, MAX_FILES);
        combined.slice(MAX_FILES).forEach((u) => URL.revokeObjectURL(u.previewUrl));
        return allowed;
      }
      return combined;
    });
  };

  const removeImage = (index: number) => {
    setUploaded((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
    toast.info('Image removed');
  };

  const handleSend = async () => {
    if (uploaded.length === 0) {
      toast.error('Upload at least one image first');
      return;
    }

    setSending(true);
    try {
      const formData = new FormData();
      uploaded.forEach((u) => formData.append('images', u.file, u.file.name));
      if (form.name.trim()) formData.append('customer_name', form.name.trim());
      if (form.phone.trim()) formData.append('customer_phone', form.phone.trim());
      if (form.note.trim()) formData.append('note', form.note.trim());

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
      const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

      const res = await fetch(`${supabaseUrl}/functions/v1/custom-upload-links`, {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${publishableKey}`,
        },
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to send');
      }

      const links: string[] = data?.urls || [];

      const msg = encodeURIComponent(
        `Hi! I want a custom crochet order.\n\n` +
          (form.name ? `Name: ${form.name}\n` : '') +
          (form.phone ? `Phone: ${form.phone}\n` : '') +
          (form.note ? `Note: ${form.note}\n\n` : '\n') +
          `Inspiration images (tap to preview):\n` +
          links.join('\n')
      );

      window.open(`https://wa.me/254705818258?text=${msg}`, '_blank');
      toast.success('Opening WhatsApp…');

      setForm({ name: '', phone: '', note: '' });
      uploaded.forEach((u) => URL.revokeObjectURL(u.previewUrl));
      setUploaded([]);
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="upload" className="py-16 md:py-24 bg-lavender-dark">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4 animate-fade-in">
            ✨ Custom Orders Welcome
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Share Your Dream Design
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-2">
            Upload photos of designs you love, Pinterest inspiration, or your own sketches.
          </p>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Tip: when you click “Chat on WhatsApp”, your images are included as private secure links only you and the shop can open.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Details */}
          <div className="grid gap-3 md:grid-cols-2 mb-6">
            <Input
              placeholder="Your name (optional)"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              placeholder="Phone (optional)"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
            <div className="md:col-span-2">
              <Textarea
                rows={3}
                placeholder="Tell us what you want (colors, size, deadline, etc.)"
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
              />
            </div>
          </div>

          {/* Upload Area */}
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className="border-2 border-dashed border-primary/40 rounded-2xl p-8 md:p-12 text-center cursor-pointer hover:border-primary transition-all duration-300 bg-lavender"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files) stageFiles(e.target.files);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-4 bg-lavender">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                {uploading ? (
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-primary" />
                )}
              </div>
              <div>
                <p className="font-semibold text-foreground text-lg">
                  Click to upload images
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                  Supports: JPG, PNG, GIF, WEBP (up to {MAX_FILE_MB} MB each, max {MAX_FILES} images)
                </p>
              </div>
            </div>
          </div>

          {/* Uploaded Images Preview */}
          {uploaded.length > 0 && (
            <div className="mt-8">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Uploaded Images ({uploaded.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {uploaded.map((u, index) => (
                  <div key={u.previewUrl} className="relative group">
                    <img
                      src={u.previewUrl}
                      alt={`Uploaded ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-xl shadow-card"
                      loading="lazy"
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
              <div className="mt-6 text-center space-y-2">
                <Button
                  onClick={handleSend}
                  className="px-8 py-6 text-base"
                  disabled={sending}
                >
                  {sending ? 'Preparing…' : 'Chat on WhatsApp'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ImageUpload;
