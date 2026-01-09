import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Settings, LogOut, LogIn } from 'lucide-react';
import ProductManager from './ProductManager';
import TestimonialsManager from './TestimonialsManager';
import { toast } from 'sonner';

const AdminControls = () => {
  const { user, isAdmin, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [showTestimonialsManager, setShowTestimonialsManager] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
  };

  // Show loading state
  if (loading) {
    return null;
  }

  // If not logged in, show login button
  if (!user) {
    return (
      <Button
        onClick={() => navigate('/admin')}
        className="fixed bottom-6 left-6 z-40 rounded-full w-14 h-14 p-0 shadow-lg"
        variant="outline"
        aria-label="Admin Login"
      >
        <LogIn className="w-5 h-5" />
      </Button>
    );
  }

  // If logged in but not admin, show nothing or message
  if (!isAdmin) {
    return (
      <Button
        onClick={handleSignOut}
        className="fixed bottom-6 left-6 z-40 rounded-full w-14 h-14 p-0 shadow-lg"
        variant="outline"
        title="Sign out (Not an admin)"
        aria-label="Sign Out"
      >
        <LogOut className="w-5 h-5" />
      </Button>
    );
  }

  // Admin user - show all controls
  return (
    <>
      {/* Product Manager - has its own floating button */}
      <ProductManager />
      
      {/* Testimonials Manager */}
      <TestimonialsManager 
        isOpen={showTestimonialsManager} 
        onClose={() => setShowTestimonialsManager(false)} 
      />
      
      {/* Site Settings Button */}
      <Button
        onClick={() => setShowTestimonialsManager(true)}
        className="fixed bottom-20 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        aria-label="Site Settings"
      >
        <Settings className="w-5 h-5" />
      </Button>

      {/* Sign Out Button */}
      <Button
        onClick={handleSignOut}
        className="fixed bottom-6 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        aria-label="Sign Out"
      >
        <LogOut className="w-5 h-5" />
      </Button>
    </>
  );
};

export default AdminControls;
