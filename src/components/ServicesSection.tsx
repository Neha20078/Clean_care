import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Plus, Minus, Lock } from 'lucide-react';
import { useAuth } from './AuthContext';
import { toast } from 'sonner@2.0.3';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  icon: string;
}

interface ServicesSectionProps {
  cartItems: CartItem[];
  onAddToCart: (service: Omit<CartItem, 'quantity'>) => void;
  onRemoveFromCart: (serviceId: string) => void;
  onShowCart: () => void;
  onShowAuth?: () => void;
}

export function ServicesSection({ cartItems, onAddToCart, onRemoveFromCart, onShowCart, onShowAuth }: ServicesSectionProps) {
  const { isAuthenticated, user } = useAuth();
  
  const services = [
    { id: 'dry-cleaning', name: 'Dry Cleaning', price: 200, icon: '🧥' },
    { id: 'wash-fold', name: 'Wash & Fold', price: 100, icon: '👕' },
    { id: 'ironing', name: 'Ironing', price: 30, icon: '👔' },
    { id: 'stain-removal', name: 'Stain Removal', price: 500, icon: '🧴' },
    { id: 'leather-suede', name: 'Leather & Suede Cleaning', price: 1999, icon: '🧥' },
    { id: 'wedding-dress', name: 'Wedding Dress Cleaning', price: 2800, icon: '👰' },
  ];

  const getItemQuantity = (serviceId: string) => {
    const item = cartItems.find(item => item.id === serviceId);
    return item ? item.quantity : 0;
  };

  const handleAddItem = (service: typeof services[0]) => {
    if (!isAuthenticated) {
      toast.error('Please login or sign up to add items to cart');
      if (onShowAuth) {
        onShowAuth();
      }
      return;
    }

    onAddToCart({
      id: service.id,
      name: service.name,
      price: service.price,
      icon: service.icon
    });
    toast.success(`${service.name} added to cart!`);
  };

  const handleRemoveItem = (serviceId: string) => {
    onRemoveFromCart(serviceId);
  };

  return (
    <section id="services" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Services</h2>
          
          {!isAuthenticated ? (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg inline-block">
              <div className="flex items-center gap-2 text-amber-800 mb-2">
                <Lock className="w-5 h-5" />
                <span className="font-medium">Login Required to Order</span>
              </div>
              <p className="text-amber-700 text-sm mb-3">
                Sign up or login to add services to your cart and place orders
              </p>
              <Button 
                onClick={() => onShowAuth && onShowAuth()}
                size="sm"
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                Login / Sign Up
              </Button>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg inline-block">
              <div className="flex items-center gap-2 text-green-800 mb-2">
                <span className="font-medium">✓ Welcome, {user?.fullName.split(' ')[0]}!</span>
              </div>
              <p className="text-green-700 text-sm">
                You can now add services to your cart and place orders
              </p>
            </div>
          )}
          
          <div className="mb-4">
            <Button 
              onClick={onShowCart}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              💡 {cartItems.length > 0 ? `View Cart (${cartItems.length} items)` : 'View Cart'}
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const quantity = getItemQuantity(service.id);
            
            return (
              <Card key={service.id} className="p-6 hover:shadow-lg transition-shadow">
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{service.icon}</span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{service.name}</h3>
                        <p className="text-blue-600 font-bold">₹{service.price}.00</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    {!isAuthenticated ? (
                      <Button
                        onClick={() => handleAddItem(service)}
                        variant="outline"
                        className="text-gray-500 border-gray-300 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Lock className="w-4 h-4" />
                        Login to Add
                      </Button>
                    ) : quantity > 0 ? (
                      <div className="flex items-center space-x-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveItem(service.id)}
                          className="text-red-500 border-red-500 hover:bg-red-50"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="font-semibold">{quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddItem(service)}
                          className="text-green-600 border-green-600 hover:bg-green-50"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleAddItem(service)}
                        variant="outline"
                        className="text-blue-600 border-blue-600 hover:bg-blue-50"
                      >
                        Add Item ⊕
                      </Button>
                    )}
                    
                    {isAuthenticated && quantity > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveItem(service.id)}
                        className="text-red-500 border-red-500 hover:bg-red-50"
                      >
                        Remove Item
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}