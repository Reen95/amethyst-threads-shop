import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductManager from '@/components/ProductManager';
import TestimonialsManager from '@/components/TestimonialsManager';
import { LogOut, Package, MessageSquare, ArrowLeft, Shield } from 'lucide-react';
import { toast } from 'sonner';

const Admin = () => {
  const { user, isAdmin, isLoading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/auth');
    }
  }, [user, isLoading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Shop
              </button>
              <div className="h-6 w-px bg-border" />
              <h1 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Admin Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {user.email}
              </span>
              {isAdmin && (
                <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full font-medium">
                  Admin
                </span>
              )}
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!isAdmin ? (
          <div className="bg-card rounded-xl p-8 text-center max-w-md mx-auto">
            <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Access Restricted
            </h2>
            <p className="text-muted-foreground mb-6">
              You need admin privileges to access this dashboard. Contact the site owner to get access.
            </p>
            <Button onClick={() => navigate('/')}>
              Return to Shop
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="bg-card">
              <TabsTrigger value="products" className="gap-2">
                <Package className="w-4 h-4" />
                Products
              </TabsTrigger>
              <TabsTrigger value="testimonials" className="gap-2">
                <MessageSquare className="w-4 h-4" />
                Testimonials
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products">
              <div className="bg-card rounded-xl p-6">
                <ProductManager />
              </div>
            </TabsContent>

            <TabsContent value="testimonials">
              <div className="bg-card rounded-xl p-6">
                <TestimonialsManager />
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
};

export default Admin;
