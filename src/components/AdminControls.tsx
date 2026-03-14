import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Settings, LogOut, LogIn, Package, Image as ImageIcon } from 'lucide-react';
import ProductManager from './ProductManager';
import TestimonialsManager from './TestimonialsManager';
import OrderManager from './OrderManager';
import CustomUploadsManager from './CustomUploadsManager';
import { toast } from 'sonner';

const AdminControls = () => {
  const { user, isAdmin, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [showTestimonialsManager, setShowTestimonialsManager] = useState(false);
  const [showOrderManager, setShowOrderManager] = useState(false);
  const [showUploadsManager, setShowUploadsManager] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
  };

  if (loading) return null;

  // Show quick admin login access when signed out
  if (!user) {
    return (
      <Button
        onClick={() => navigate('/admin')}
        className="fixed bottom-6 left-6 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        title="Admin login"
      >
        <LogIn className="w-5 h-5" />
      </Button>
    );
  }

  if (!isAdmin) {
    return (
      <Button
        onClick={handleSignOut}
        className="fixed bottom-6 left-6 z-40 rounded-full w-14 h-14 p-0 shadow-lg"
        variant="outline"
        title="Sign out (Not an admin)"
      >
        <LogOut className="w-5 h-5" />
      </Button>
    );
  }

  return (
    <>
      <ProductManager />
      <TestimonialsManager isOpen={showTestimonialsManager} onClose={() => setShowTestimonialsManager(false)} />
      <OrderManager isOpen={showOrderManager} onClose={() => setShowOrderManager(false)} />
      <CustomUploadsManager isOpen={showUploadsManager} onClose={() => setShowUploadsManager(false)} />

      {/* Customer Uploads Button */}
      <Button
        onClick={() => setShowUploadsManager(true)}
        className="fixed bottom-44 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        title="Customer uploads"
      >
        <ImageIcon className="w-5 h-5" />
      </Button>

      {/* Orders Button */}
      <Button
        onClick={() => setShowOrderManager(true)}
        className="fixed bottom-32 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        title="Orders"
      >
        <Package className="w-5 h-5" />
      </Button>

      {/* Site Settings Button */}
      <Button
        onClick={() => setShowTestimonialsManager(true)}
        className="fixed bottom-20 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        title="Testimonials"
      >
        <Settings className="w-5 h-5" />
      </Button>

      {/* Sign Out Button */}
      <Button
        onClick={handleSignOut}
        className="fixed bottom-6 right-4 z-40 rounded-full w-12 h-12 p-0 shadow-lg"
        variant="outline"
        title="Sign out"
      >
        <LogOut className="w-5 h-5" />
      </Button>
    </>
  );
};

export default AdminControls;
