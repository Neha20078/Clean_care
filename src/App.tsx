import { useState, useEffect, Suspense } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AchievementsSection } from './components/AchievementsSection';
import { ServicesSection, CartItem } from './components/ServicesSection';
import { CartSidebar } from './components/CartSidebar';
import { FeaturesSection } from './components/FeaturesSection';
import { NewsletterSection } from './components/NewsletterSection';
import { Footer } from './components/Footer';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './components/AuthContext';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading and ensure components are ready
    const loadApp = async () => {
      try {
        // Small delay to ensure all components load properly
        await new Promise(resolve => setTimeout(resolve, 500));
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading app:', error);
        setIsLoading(false);
      }
    };
    
    loadApp();
  }, []);

  const addToCart = (service: Omit<CartItem, 'quantity'>) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === service.id);
      if (existingItem) {
        return prev.map(item =>
          item.id === service.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...service, quantity: 1 }];
    });
  };

  const removeFromCart = (serviceId: string) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === serviceId);
      if (existingItem && existingItem.quantity > 1) {
        return prev.map(item =>
          item.id === serviceId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter(item => item.id !== serviceId);
    });
  };

  const showCart = () => {
    setIsCartOpen(true);
  };

  const closeCart = () => {
    setIsCartOpen(false);
  };

  const showAuth = () => {
    setIsAuthModalOpen(true);
  };

  const closeAuth = () => {
    setIsAuthModalOpen(false);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <AuthProvider>
      <Suspense fallback={<LoadingSpinner />}>
        <div className="min-h-screen bg-white">
          <Header />
          <HeroSection />
          <AchievementsSection />
          <ServicesSection 
            cartItems={cartItems}
            onAddToCart={addToCart}
            onRemoveFromCart={removeFromCart}
            onShowCart={showCart}
            onShowAuth={showAuth}
          />
          <FeaturesSection />
          <NewsletterSection />
          <Footer />
          
          <CartSidebar
            isOpen={isCartOpen}
            onClose={closeCart}
            cartItems={cartItems}
            onRemoveFromCart={removeFromCart}
            onShowAuth={showAuth}
          />
          
          <AuthModal 
            isOpen={isAuthModalOpen} 
            onClose={closeAuth} 
          />
          
          <Toaster />
        </div>
      </Suspense>
    </AuthProvider>
  );
}