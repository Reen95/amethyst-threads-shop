import { useState, useRef, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Settings, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useProducts } from '@/context/ProductContext';
import { Product } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const categories = ['Tops', 'Dresses', 'Accessories', 'Bags', 'Sweaters', 'Shorts', 'Shirts', 'Hats'];

const ProductManager = () => {
  const { products, addProduct, updateProduct, deleteProduct, deliveryInfo, updateDeliveryInfo } = useProducts();
  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showDelivery, setShowDelivery] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image: '',
    description: '',
    category: 'Tops',
  });
  const [deliveryForm, setDeliveryForm] = useState(deliveryInfo);

  // Sync deliveryForm when deliveryInfo changes
  useEffect(() => {
    setDeliveryForm(deliveryInfo);
  }, [deliveryInfo]);

  const resetForm = () => {
    setFormData({ name: '', price: '', image: '', description: '', category: 'Tops' });
    setEditingProduct(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `products/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products')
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      toast.error('Please fill in name and price');
      return;
    }

    const price = Number(formData.price);
    if (!Number.isFinite(price) || price <= 0) {
      toast.error('Please enter a valid positive price');
      return;
    }
    
    if (price > 1000000) {
      toast.error('Price seems too high. Please verify.');
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          ...formData,
          price: Number(formData.price),
        });
      } else {
        await addProduct({
          ...formData,
          price: Number(formData.price),
        });
      }
      resetForm();
    } catch (error) {
      // Error is handled in context
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      image: product.image,
      description: product.description,
      category: product.category,
    });
    setShowDelivery(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
    } catch (error) {
      // Error is handled in context
    }
  };

  const handleSaveDelivery = async () => {
    setSaving(true);
    try {
      await updateDeliveryInfo(deliveryForm);
    } catch (error) {
      // Error is handled in context
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Floating Admin Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:bg-primary/90 transition-all"
        aria-label="Manage Products"
      >
        <Settings className="w-6 h-6" />
      </button>

      {/* Admin Panel */}
      {isOpen && (
        <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="font-display text-2xl font-bold text-foreground">Product Manager</h2>
              <button onClick={() => { setIsOpen(false); resetForm(); }} className="p-2 hover:bg-secondary rounded-full">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border">
              <button
                onClick={() => setShowDelivery(false)}
                className={`flex-1 py-3 font-medium transition-colors ${!showDelivery ? 'bg-primary/10 text-primary border-b-2 border-primary' : 'text-muted-foreground'}`}
              >
                Products
              </button>
              <button
                onClick={() => { setShowDelivery(true); resetForm(); }}
                className={`flex-1 py-3 font-medium transition-colors ${showDelivery ? 'bg-primary/10 text-primary border-b-2 border-primary' : 'text-muted-foreground'}`}
              >
                Delivery Info
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {!showDelivery ? (
                <div className="space-y-6">
                  {/* Add/Edit Form */}
                  <form onSubmit={handleSubmit} className="bg-secondary/30 p-4 rounded-xl space-y-4">
                    <h3 className="font-semibold text-foreground">
                      {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input
                        placeholder="Product Name"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        className="bg-card"
                      />
                      <Input
                        type="number"
                        placeholder="Price (KSH)"
                        value={formData.price}
                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                        className="bg-card"
                      />
                      
                      {/* Image Upload */}
                      <div className="sm:col-span-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <div className="flex gap-3 items-center">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-2"
                            disabled={uploading}
                          >
                            {uploading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Upload className="w-4 h-4" />
                            )}
                            {uploading ? 'Uploading...' : 'Upload Image'}
                          </Button>
                          {formData.image && (
                            <div className="flex items-center gap-2">
                              <img 
                                src={formData.image} 
                                alt="Preview" 
                                className="w-12 h-12 object-cover rounded-lg border border-border"
                              />
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                                className="p-1 hover:bg-destructive/10 rounded text-destructive"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                          {!formData.image && (
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <ImageIcon className="w-4 h-4" />
                              No image selected
                            </span>
                          )}
                        </div>
                      </div>

                      <select
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                        className="px-3 py-2 rounded-md bg-card border border-input text-foreground"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <Textarea
                      placeholder="Description"
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="bg-card"
                    />
                    <div className="flex gap-2">
                      <Button type="submit" className="flex items-center gap-2" disabled={saving}>
                        {saving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : editingProduct ? (
                          <Save className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
                      </Button>
                      {editingProduct && (
                        <Button type="button" variant="outline" onClick={resetForm}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>

                  {/* Product List */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground">Current Products ({products.length})</h3>
                    {products.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No products yet. Add your first product above!</p>
                    ) : (
                      products.map(product => (
                        <div key={product.id} className="flex items-center gap-4 p-3 bg-secondary/30 rounded-xl">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded-lg" />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground">
                              No photo
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">{product.name}</h4>
                            <p className="text-primary font-semibold">KSH {product.price.toLocaleString()}</p>
                            <span className="text-xs text-muted-foreground">{product.category}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="p-2 hover:bg-primary/10 rounded-lg text-primary transition-colors"
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="p-2 hover:bg-destructive/10 rounded-lg text-destructive transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* Delivery Info Form */
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Delivery Areas</label>
                    <Input
                      value={deliveryForm.areas}
                      onChange={e => setDeliveryForm({ ...deliveryForm, areas: e.target.value })}
                      placeholder="e.g., Nairobi, Mombasa, Kisumu"
                      className="bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Delivery Fees</label>
                    <Input
                      value={deliveryForm.fees}
                      onChange={e => setDeliveryForm({ ...deliveryForm, fees: e.target.value })}
                      placeholder="e.g., Nairobi: KSH 200 | Other: KSH 350"
                      className="bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Delivery Timeframe</label>
                    <Input
                      value={deliveryForm.timeframe}
                      onChange={e => setDeliveryForm({ ...deliveryForm, timeframe: e.target.value })}
                      placeholder="e.g., 2-5 business days"
                      className="bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Additional Notes</label>
                    <Textarea
                      value={deliveryForm.notes}
                      onChange={e => setDeliveryForm({ ...deliveryForm, notes: e.target.value })}
                      placeholder="e.g., Free delivery for orders above KSH 5,000"
                      className="bg-card"
                    />
                  </div>
                  <Button onClick={handleSaveDelivery} className="flex items-center gap-2" disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? 'Saving...' : 'Save Delivery Info'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductManager;
