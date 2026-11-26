import { motion } from 'framer-motion';
import { Check, MapPin, PackageCheck, ArrowRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { loadOrders, type SavedOrder } from '@/lib/customerStorage';

export default function OrderSuccess({ order: providedOrder }: { order?: SavedOrder }) {
  const [, navigate] = useLocation();
  const order = providedOrder || loadOrders().find(item => item.id === localStorage.getItem('dripster-last-order-id')) || loadOrders()[0];

  if (!order) {
    return <div className="min-h-screen bg-zinc-950 p-8 text-center text-white"><h1 className="text-2xl font-semibold">No recent order found</h1><button onClick={() => navigate('/orders')} className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold">View orders</button></div>;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md">
      <motion.section initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35 }} className="my-6 w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 text-white shadow-2xl">
        <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-red-500/15 via-zinc-900 to-zinc-950 px-6 pb-6 pt-8 text-center sm:px-9">
          <motion.div initial={{ scale: 0.5, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 230, damping: 16 }} className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary text-white shadow-[0_12px_45px_rgba(239,68,68,0.25)]"><Check size={31} strokeWidth={2.5} /></motion.div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.23em] text-primary">Order confirmed</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Your next fit is on its way.</h2>
          <p className="mt-2 text-sm text-zinc-400">Confirmation saved in this browser.</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs text-zinc-300"><PackageCheck size={14} className="text-emerald-300" /> Order {order.id}</div>
        </div>

        <div className="max-h-[52vh] space-y-5 overflow-y-auto px-6 py-5 sm:px-9">
          <div className="flex items-center justify-between text-sm"><span className="text-zinc-400">Placed</span><span>{new Date(order.createdAt).toLocaleString()}</span></div>
          <div className="flex items-center justify-between text-sm"><span className="text-zinc-400">Payment</span><span>{order.paymentMethod}</span></div>
          <div className="flex items-center justify-between text-sm"><span className="text-zinc-400">Payment status</span><span className={order.paymentStatus === 'Test payment approved' ? 'text-emerald-300' : 'text-zinc-200'}>{order.paymentStatus}</span></div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.17em] text-zinc-400"><MapPin size={14} className="text-primary" /> Delivery address</div>
            <p className="text-sm font-semibold">{order.address.fullName} · +91 {order.address.phoneNumber}</p>
            <p className="mt-1 text-sm leading-6 text-zinc-400">{order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}<br />{order.address.city}, {order.address.state} — {order.address.pincode}</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-zinc-400">Items</p>
            {order.items.map((item, index) => <div key={`${item.product.id}-${item.size}-${index}`} className="flex items-center gap-3"><img src={item.product.images?.[0]} alt={item.product.name} className="h-14 w-12 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.product.name}</p><p className="mt-1 text-xs text-zinc-500">Size {item.size} · Qty {item.quantity}</p></div><span className="text-sm">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span></div>)}
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-4 font-semibold"><span>Total</span><span>₹{order.total.toLocaleString('en-IN')}</span></div>
        </div>
        <div className="grid gap-3 border-t border-white/10 p-5 sm:grid-cols-2 sm:px-9">
          <button onClick={() => navigate('/orders')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-red-600">View my orders <ArrowRight size={15} /></button>
          <button onClick={() => navigate('/category/all')} className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/5">Continue shopping</button>
        </div>
      </motion.section>
    </div>
  );
}
