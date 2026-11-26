import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import OrderSuccess from '@/components/OrderSuccess';

interface SavedAddress {
  id: string;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
}

export default function CheckoutPayment() {
  const [, navigate] = useLocation();
  const { currentUser } = useAuth();
  const { cartItems, clearCart, getCartTotal } = useCart();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const placeOrder = async () => {
    const addressId = localStorage.getItem('last-selected-address');
    const addresses: SavedAddress[] = JSON.parse(localStorage.getItem('user-addresses') || '[]');
    const address = addresses.find(item => item.id === addressId);

    if (!currentUser) {
      navigate('/login?redirect=/checkout-payment');
      return;
    }
    if (!address) {
      toast({ title: 'Select an address', description: 'Choose a delivery address before placing your order.', variant: 'destructive' });
      navigate('/checkout/address');
      return;
    }
    if (!cartItems.length) {
      toast({ title: 'Your cart is empty', description: 'Add an item before placing your order.', variant: 'destructive' });
      navigate('/cart');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('POST', '/api/orders', {
        items: cartItems,
        paymentMethod: 'Cash on Delivery',
        address: {
          fullName: address.fullName,
          phone: address.phoneNumber,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2 || '',
          city: address.city,
          state: address.state,
          postalCode: address.pincode,
          country: 'India',
        },
      });

      localStorage.setItem('last-payment-method', 'cod');
      localStorage.removeItem('user-payment-methods');
      clearCart();
      setShowSuccess(true);
    } catch (error) {
      toast({
        title: 'Could not place the order',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-zinc-900 text-white flex items-center justify-center">
        <div className="max-w-md w-full p-8 bg-zinc-800 rounded-2xl border border-zinc-700 text-center">
          <h1 className="text-3xl font-bold mb-4">Checkout</h1>
          <p className="text-zinc-400 mb-6">Sign in to place your order.</p>
          <button onClick={() => navigate('/login?redirect=/checkout-payment')} className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-lg text-white font-medium">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">Payment</h1>
        <div className="rounded-2xl border border-zinc-700 bg-zinc-800 p-6">
          <div className="rounded-xl border-2 border-red-500 p-5 mb-6">
            <div className="flex items-center gap-4">
              <span className="text-3xl">💰</span>
              <div>
                <h2 className="text-xl font-semibold">Cash on Delivery</h2>
                <p className="text-zinc-400">Pay when your order arrives.</p>
              </div>
              <span className="ml-auto text-red-400">Selected</span>
            </div>
          </div>
          <p className="text-sm text-zinc-400 mb-6">
            Online payments are not connected yet. Card and bank details are not collected or stored.
          </p>
          <div className="flex items-center justify-between border-t border-zinc-700 pt-5 mb-6">
            <span className="text-zinc-300">Order total</span>
            <span className="text-xl font-bold">₹{getCartTotal()}</span>
          </div>
          <button
            onClick={placeOrder}
            disabled={isSubmitting || showSuccess}
            className="w-full px-8 py-4 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-lg text-white font-semibold text-lg transition"
          >
            {isSubmitting ? 'Placing order…' : 'Place Order'}
          </button>
        </div>
      </div>
      {showSuccess && <OrderSuccess />}
    </div>
  );
}
