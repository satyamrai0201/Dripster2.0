import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowRight, Package, ShoppingBag } from 'lucide-react';
import { loadOrders, type SavedOrder } from '@/lib/customerStorage';

export default function OrdersPage() {
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<SavedOrder[]>(loadOrders);

  useEffect(() => {
    const refresh = () => setOrders(loadOrders());
    window.addEventListener('dripster:orders-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('dripster:orders-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-white md:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-9 flex items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Your account</p><h1 className="text-3xl font-semibold md:text-4xl">Orders</h1><p className="mt-2 text-sm text-zinc-400">Order history saved in this browser.</p></div>
          <button onClick={() => navigate('/category/all')} className="hidden items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white sm:inline-flex">Shop new styles <ArrowRight size={15} /></button>
        </div>

        {!orders.length ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
            <ShoppingBag className="mx-auto mb-4 text-primary" size={31} />
            <h2 className="text-xl font-semibold">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">When you place an order, its items, address, and payment choice will appear here.</p>
            <button onClick={() => navigate('/category/all')} className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-red-600">Explore the collection</button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map(order => (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/70">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 md:px-6">
                  <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-primary"><Package size={19} /></span><div><p className="font-semibold">Order {order.id}</p><p className="mt-0.5 text-xs text-zinc-500">{new Date(order.createdAt).toLocaleString()}</p></div></div>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-200">{order.status}</span>
                </header>
                <div className="grid gap-6 p-5 md:grid-cols-[1fr_250px] md:p-6">
                  <div className="space-y-4">
                    {order.items.map((item, index) => <div key={`${item.product.id}-${item.size}-${index}`} className="flex gap-4"><img src={item.product.images?.[0]} alt={item.product.name} className="h-20 w-16 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="font-medium">{item.product.name}</p><p className="mt-1 text-sm text-zinc-500">Size {item.size} · Qty {item.quantity}</p></div><p className="text-sm font-medium">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</p></div>)}
                  </div>
                  <aside className="rounded-xl border border-white/10 bg-black/15 p-4 text-sm">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Delivery</p>
                    <p className="font-medium">{order.address.fullName}</p><p className="mt-1 leading-6 text-zinc-400">{order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}<br />{order.address.city}, {order.address.state} — {order.address.pincode}<br />+91 {order.address.phoneNumber}</p>
                    <div className="mt-4 border-t border-white/10 pt-3"><div className="flex justify-between gap-2 text-zinc-400"><span>Payment</span><span className="text-right text-zinc-200">{order.paymentMethod}</span></div><p className="mt-1 text-right text-xs text-zinc-500">{order.paymentStatus}</p></div>
                    <div className="mt-3 flex justify-between border-t border-white/10 pt-3 font-semibold"><span>Total</span><span>₹{order.total.toLocaleString('en-IN')}</span></div>
                  </aside>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
