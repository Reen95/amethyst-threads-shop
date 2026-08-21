import { useEffect, useMemo, useState } from 'react';
import { X, Image as ImageIcon, Loader2, RefreshCw, CheckCircle2, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type CustomUploadStatus = 'new' | 'reviewed' | 'done';

interface CustomUploadRow {
  id: string;
  created_at: string;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  image_urls: string[];
  status: string;
}

interface CustomUploadsManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CustomUploadsManager = ({ isOpen, onClose }: CustomUploadsManagerProps) => {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<CustomUploadRow[]>([]);
  const [selected, setSelected] = useState<CustomUploadRow | null>(null);
  const [updating, setUpdating] = useState(false);
  const [viewUrls, setViewUrls] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    const resolve = async () => {
      if (!selected) {
        setViewUrls([]);
        return;
      }
      const entries = selected.image_urls || [];
      const paths = entries.filter((e) => !e.startsWith('http'));
      let signedMap: Record<string, string> = {};
      if (paths.length > 0) {
        const { data } = await supabase.storage
          .from('custom_uploads')
          .createSignedUrls(paths, 60 * 60);
        (data || []).forEach((d) => {
          if (d.path && d.signedUrl) signedMap[d.path] = d.signedUrl;
        });
      }
      if (!cancelled) {
        setViewUrls(entries.map((e) => (e.startsWith('http') ? e : signedMap[e] || '')));
      }
    };
    resolve();
    return () => {
      cancelled = true;
    };
  }, [selected]);


  const fetchRows = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('custom_uploads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setRows((data || []) as unknown as CustomUploadRow[]);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load customer uploads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchRows();
  }, [isOpen]);

  const counts = useMemo(() => {
    const next = { all: rows.length, new: 0, reviewed: 0, done: 0 };
    rows.forEach((r) => {
      if (r.status === 'new') next.new++;
      if (r.status === 'reviewed') next.reviewed++;
      if (r.status === 'done') next.done++;
    });
    return next;
  }, [rows]);

  const updateStatus = async (id: string, status: CustomUploadStatus) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('custom_uploads')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      setSelected((prev) => (prev?.id === id ? { ...prev, status } : prev));
      toast.success('Updated');
    } catch (e) {
      console.error(e);
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50" onClick={onClose} />

      <div className="fixed inset-4 md:inset-10 bg-card rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-2xl font-bold text-foreground">Customer Uploads</h2>
            <Button variant="ghost" size="sm" onClick={fetchRows} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <div className="hidden md:flex items-center gap-3 text-sm text-muted-foreground">
              <span>New: {counts.new}</span>
              <span>Reviewed: {counts.reviewed}</span>
              <span>Done: {counts.done}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className={`${selected ? 'hidden md:block md:w-1/2' : 'w-full'} overflow-y-auto p-4 border-r border-border`}>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : rows.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <ImageIcon className="w-16 h-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No uploads yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rows.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className={`w-full text-left p-4 rounded-xl border transition-all hover:shadow-md ${
                      selected?.id === r.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-secondary/30 hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">
                          {r.customer_name || 'Customer'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleString()} • {r.image_urls?.length || 0} image(s)
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                        {r.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {selected && (
            <div className="flex-1 overflow-y-auto p-6">
              <button
                onClick={() => setSelected(null)}
                className="md:hidden mb-4 text-primary hover:underline"
              >
                ← Back
              </button>

              <div className="space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-xl font-bold text-foreground">
                      {selected.customer_name || 'Customer upload'}
                    </p>
                    <p className="text-muted-foreground text-sm">{new Date(selected.created_at).toLocaleString()}</p>
                    {selected.customer_phone && (
                      <p className="text-muted-foreground text-sm">{selected.customer_phone}</p>
                    )}
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                    {selected.status}
                  </span>
                </div>

                {selected.note && (
                  <div className="bg-secondary/30 rounded-xl p-4">
                    <h3 className="font-semibold text-foreground mb-2">Note</h3>
                    <p className="text-muted-foreground">{selected.note}</p>
                  </div>
                )}

                <div className="bg-secondary/30 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Images</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(selected.image_urls || []).map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <img
                          src={url}
                          alt={`Customer upload ${idx + 1}`}
                          className="w-full aspect-square object-cover rounded-xl shadow-card"
                          loading="lazy"
                        />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="bg-secondary/30 rounded-xl p-4">
                  <h3 className="font-semibold text-foreground mb-3">Status</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(['new', 'reviewed', 'done'] as const).map((s) => (
                      <Button
                        key={s}
                        variant={selected.status === s ? 'default' : 'outline'}
                        size="sm"
                        disabled={updating || selected.status === s}
                        onClick={() => updateStatus(selected.id, s)}
                      >
                        {selected.status === s ? (
                          <span className="inline-flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" /> {s}
                          </span>
                        ) : (
                          s
                        )}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Delete Upload */}
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={async () => {
                    if (!confirm('Delete this upload? This cannot be undone.')) return;
                    try {
                      const { error } = await supabase.from('custom_uploads').delete().eq('id', selected.id);
                      if (error) throw error;
                      setRows(prev => prev.filter(r => r.id !== selected.id));
                      setSelected(null);
                      toast.success('Upload deleted');
                    } catch (e: any) {
                      console.error(e);
                      toast.error('Failed to delete upload');
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Upload
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CustomUploadsManager;
