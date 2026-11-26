import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'wouter';

export default function PaymentMethodsPage() {
  const { currentUser } = useAuth();
  const [, navigate] = useLocation();

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-zinc-900 text-white flex items-center justify-center">
        <div className="max-w-md w-full p-8 bg-zinc-800 rounded-2xl border border-zinc-700 text-center">
          <h1 className="text-3xl font-bold mb-4">Payment Methods</h1>
          <p className="text-zinc-400 mb-6">Please sign in to continue.</p>
          <button onClick={() => navigate('/login')} className="px-6 py-3 bg-red-500 rounded-lg text-white font-medium">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-white py-12 px-4">
      <div className="max-w-2xl mx-auto rounded-2xl border border-zinc-700 bg-zinc-800 p-8">
        <h1 className="text-3xl font-bold mb-4">Payment Methods</h1>
        <p className="text-zinc-300 mb-6">Online payments are not connected yet. Dripster currently accepts Cash on Delivery at checkout.</p>
        <p className="text-sm text-zinc-400 mb-6">Card numbers, bank account details, and UPI credentials are not saved by this app.</p>
        <button onClick={() => navigate('/cart')} className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-lg text-white font-medium">Continue shopping</button>
      </div>
    </div>
  );
}
