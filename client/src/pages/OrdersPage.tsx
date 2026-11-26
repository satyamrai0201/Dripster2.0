import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'wouter';

interface StoredOrder {
  id: number;
  createdAt: string;
  status: string;
  total: number;
  paymentMethod: string;
  shippingAddress?: {
    fullName: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    postalCode: string;
  } | null;
  items: string | OrderLine[];
}

interface OrderLine {
    product: { id: number; name: string; images: string[]; price: number };
    quantity: number;
    size?: string;
}

export default function OrdersPage() {
  const { currentUser } = useAuth();
  const [, navigate] = useLocation();
  const { data: savedOrders = [], isLoading, error } = useQuery<StoredOrder[]>({
    queryKey: ['/api/orders'],
    enabled: Boolean(currentUser),
  });

  const orders = useMemo(() => savedOrders.map(order => {
    const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    const address = order.shippingAddress;
    return {
      id: String(order.id),
      date: new Date(order.createdAt).toLocaleDateString(),
      status: order.status,
      total: order.total,
      payment: order.paymentMethod,
      address: address
        ? [address.fullName, address.addressLine1, address.addressLine2, `${address.city}, ${address.state} ${address.postalCode}`].filter(Boolean).join(', ')
        : 'Address unavailable',
      items: items.map((item: OrderLine) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images?.[0] || '',
        price: item.product.price,
        qty: item.quantity,
        size: item.size || '—',
      })),
    };
  }), [savedOrders]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-zinc-900 text-white flex items-center justify-center">
        <div className="max-w-md w-full p-8 bg-zinc-800 rounded-2xl border border-zinc-700 text-center">
          <h1 className="text-3xl font-bold mb-4">Your Orders</h1>
          <p className="text-zinc-400 mb-6">Please sign in to view your orders.</p>
          <button onClick={() => navigate('/login?redirect=/orders')} className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-lg text-white font-medium">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-center">Your Orders</h1>
        {isLoading ? <p className="text-center text-zinc-400">Loading your orders…</p> : null}
        {error ? <p role="alert" className="text-center text-red-400">Could not load orders. Please try again.</p> : null}
        {!isLoading && !error && orders.length === 0 ? (
          <div className="text-center text-zinc-400">
            <p className="text-xl mb-4">You have no orders yet.</p>
            <button onClick={() => navigate('/category/all')} className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-lg text-white font-medium">Start Shopping</button>
          </div>
        ) : null}
        <div className="space-y-6">
          {orders.map(order => (
            <section key={order.id} className="bg-zinc-800 rounded-2xl p-6 border border-zinc-700">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div><span className="font-semibold text-xl">Order #{order.id}</span><span className="ml-4 text-zinc-400">{order.date}</span></div>
                <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-700 text-white mt-2 md:mt-0">{order.status}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <p><span className="text-zinc-400">Total: </span><span className="font-semibold">₹{order.total}</span></p>
                <p><span className="text-zinc-400">Payment: </span><span className="font-semibold">{order.payment}</span></p>
              </div>
              <p className="mb-4"><span className="text-zinc-400">Delivery address: </span>{order.address}</p>
              <h2 className="text-lg font-semibold mb-2">Items</h2>
              <div className="space-y-3">
                {order.items.map((item: any, index: number) => (
                  <div key={`${item.productId}-${index}`} className="flex items-center gap-4 bg-zinc-700/50 p-3 rounded-lg">
                    {item.image ? <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" /> : null}
                    <div className="flex-1"><div className="font-medium">{item.name}</div><div className="text-sm text-zinc-400">Size: {item.size} | Qty: {item.qty}</div><div className="text-sm">₹{item.price * item.qty}</div></div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
