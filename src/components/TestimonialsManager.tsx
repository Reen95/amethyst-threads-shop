import { useState } from 'react';
import { X, Plus, Trash2, Star, Edit2, Save, Image, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useSite } from '@/context/SiteContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface TestimonialsManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const TestimonialsManager = ({ isOpen, onClose }: TestimonialsManagerProps) => {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial, mpesaNumber, setMpesaNumber } = useSite();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', text: '', rating: 5, image: '' });
  const [tempMpesa, setTempMpesa] = useState(mpesaNumber);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `testimonials/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('testimonials')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('testimonials')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, image: publicUrl }));
      toast.success('Image uploaded!');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.text.trim()) {
      toast.error('Please fill in name and testimonial text');
      return;
    }
    if (editingId) {
      updateTestimonial(editingId, formData);
      toast.success('Testimonial updated!');
    } else {
      addTestimonial(formData);
      toast.success('Testimonial added!');
    }
    setFormData({ name: '', text: '', rating: 5, image: '' });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (testimonial: typeof testimonials[0]) => {
    setFormData({ name: testimonial.name, text: testimonial.text, rating: testimonial.rating, image: testimonial.image || '' });
    setEditingId(testimonial.id);
    setShowForm(true);
  };

  const handleSaveMpesa = () => {
    setMpesaNumber(tempMpesa);
    toast.success('M-Pesa number updated!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Site Manager
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* M-Pesa Settings */}
          <div>
            <h3 className="font-semibold text-lg text-foreground mb-4">M-Pesa Number</h3>
            <div className="flex gap-2">
              <Input
                value={tempMpesa}
                onChange={(e) => setTempMpesa(e.target.value)}
                placeholder="Enter M-Pesa number"
                className="rounded-xl"
              />
              <Button onClick={handleSaveMpesa} size="sm" className="rounded-xl">
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg text-foreground">Testimonials</h3>
              <Button
                onClick={() => {
                  setShowForm(!showForm);
                  setEditingId(null);
                  setFormData({ name: '', text: '', rating: 5, image: '' });
                }}
                size="sm"
                variant="outline"
                className="rounded-xl gap-1"
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>

            {showForm && (
              <div className="bg-muted/50 rounded-xl p-4 mb-4 space-y-4">
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Customer name"
                  className="rounded-xl"
                />
                <Textarea
                  value={formData.text}
                  onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
                  placeholder="Their testimonial..."
                  className="rounded-xl"
                />
                <div>
                  <label className="block text-sm font-medium mb-2">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= formData.rating
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-muted-foreground/30'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Photo (optional)</label>
                  <div className="flex gap-2 items-center">
                    {formData.image && (
                      <img src={formData.image} alt="Preview" className="w-12 h-12 rounded-full object-cover" />
                    )}
                    <label className="cursor-pointer">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-xl text-sm hover:bg-muted/80 transition-colors">
                        {uploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Image className="w-4 h-4" />
                            Upload
                          </>
                        )}
                      </span>
                    </label>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSubmit} className="rounded-xl">
                    {editingId ? 'Update' : 'Add'} Testimonial
                  </Button>
                  <Button variant="outline" onClick={() => { setShowForm(false); setEditingId(null); }} className="rounded-xl">
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {testimonials.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No testimonials yet</p>
              ) : (
                testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="bg-muted/30 rounded-xl p-4 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{testimonial.name}</span>
                        <div className="flex">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm line-clamp-2">{testimonial.text}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => handleEdit(testimonial)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          deleteTestimonial(testimonial.id);
                          toast.success('Testimonial deleted');
                        }}
                        className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialsManager;