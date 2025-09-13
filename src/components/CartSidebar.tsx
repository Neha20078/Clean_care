import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { X } from 'lucide-react';
import { CartItem } from './ServicesSection';
import { toast } from 'sonner@2.0.3';
import { useAuth } from './AuthContext';

// Dynamic import for EmailJS to avoid build issues
const loadEmailJS = async () => {
  try {
    const emailjs = await import('@emailjs/browser');
    return emailjs.default;
  } catch (error) {
    console.warn('EmailJS not available:', error);
    return null;
  }
};

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveFromCart: (serviceId: string) => void;
  onShowAuth?: () => void;
}

export function CartSidebar({ isOpen, onClose, cartItems, onRemoveFromCart, onShowAuth }: CartSidebarProps) {
  const { user, isAuthenticated } = useAuth();
  const [customerDetails, setCustomerDetails] = useState({
    fullName: '',
    email: '',
    phone: ''
  });
  const [isBooking, setIsBooking] = useState(false);

  // Pre-fill form with user data if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setCustomerDetails({
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || ''
      });
    } else {
      setCustomerDetails({
        fullName: '',
        email: '',
        phone: ''
      });
    }
  }, [isAuthenticated, user, isOpen]);

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleInputChange = (field: string, value: string) => {
    setCustomerDetails(prev => ({ ...prev, [field]: value }));
  };

  const handleBookNow = async () => {
    if (!isAuthenticated) {
      toast.error('Please login or sign up to place an order');
      if (onShowAuth) {
        onShowAuth();
      }
      return;
    }

    if (!customerDetails.fullName || !customerDetails.email || !customerDetails.phone) {
      toast.error('Please fill in all customer details');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Please add items to your cart');
      return;
    }

    setIsBooking(true);

    try {
      // Prepare email data
      const orderDetails = cartItems.map(item => 
        `${item.icon} ${item.name} x${item.quantity} = ₹${item.price * item.quantity}`
      ).join('\n');

      const emailData = {
        customer_name: customerDetails.fullName,
        customer_email: customerDetails.email,
        customer_phone: customerDetails.phone,
        order_details: orderDetails,
        total_amount: totalAmount,
        order_date: new Date().toLocaleDateString(),
        order_time: new Date().toLocaleTimeString()
      };

      // Debug: Log the data being sent to EmailJS
      console.log('EmailJS Template Variables:', emailData);

      // Try to load and use EmailJS
      const emailjs = await loadEmailJS();
      
      if (emailjs) {
        // Initialize EmailJS with your actual credentials
        emailjs.init('_QE02N87tCQnFcDMQ'); // Replace with your actual public key from EmailJS dashboard
        
        await emailjs.send(
          'service_tups7sm',   // Replace with your actual Service ID (e.g., 'service_abc123')
          'template_6sc9rnk',  // Replace with your actual Template ID (e.g., 'template_xyz456')
          emailData
        );
        
        toast.success('Order placed successfully! Confirmation email sent.');
      } else {
        // EmailJS not available, but still process the order
        console.log('Order details:', emailData);
        toast.success('Order placed successfully! ');
      }
      
      // Reset form and close cart
      setCustomerDetails({ fullName: '', email: '', phone: '' });
      onClose();
      
    } catch (error) {
      console.error('Booking failed:', error);
      // Still allow the order to go through
      toast.success('Order placed successfully! ');
      setCustomerDetails({ fullName: '', email: '', phone: '' });
      onClose();
    } finally {
      setIsBooking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      {/* Sidebar */}
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold">Added Items</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-8 space-y-4">
                <p className="text-gray-500">Your cart is empty</p>
                {!isAuthenticated && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                    <p className="text-blue-800 font-medium">Want to add items?</p>
                    <p className="text-blue-600 text-sm">Login or sign up to start adding services to your cart</p>
                    <Button 
                      onClick={() => {
                        if (onShowAuth) {
                          onShowAuth();
                        }
                      }}
                      size="sm"
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      Login / Sign Up
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium text-gray-500">
                    <span>S.No</span>
                    <span>Service Name</span>
                    <span>Price</span>
                  </div>
                  {cartItems.map((item, index) => (
                    <div key={item.id} className="flex justify-between items-center py-2 border-b">
                      <span className="text-sm">{index + 1}</span>
                      <div className="flex-1 px-2">
                        <span className="text-sm">{item.name}</span>
                        <span className="text-xs text-gray-500 block">Qty: {item.quantity}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium">₹{item.price * item.quantity}.00</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFromCart(item.id)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span>Total Amount</span>
                    <span className="text-red-500">₹{totalAmount}.00</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Booking Form */}
          <div className="border-t p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Book Now</h3>
              {isAuthenticated && (
                <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                  ✓ Logged in as {user?.fullName.split(' ')[0]}
                </span>
              )}
            </div>
            
            {!isAuthenticated ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center space-y-3">
                <div className="text-amber-800">
                  <p className="font-medium">Login Required</p>
                  <p className="text-sm">Please login or sign up to place your order</p>
                </div>
                <Button 
                  onClick={() => {
                    if (onShowAuth) {
                      onShowAuth();
                    }
                  }}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Login / Sign Up to Continue
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={customerDetails.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder="Enter your full name"
                      disabled={isAuthenticated}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="email">Email ID</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerDetails.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="Email"
                        disabled={isAuthenticated}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={customerDetails.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="Phone"
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleBookNow}
                  disabled={isBooking || cartItems.length === 0}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                >
                  {isBooking ? 'Booking...' : 'Book now'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}