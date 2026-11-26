import { useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Banknote, CreditCard, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { loadAddresses, saveOrder, type SavedAddress, type SavedOrder } from '@/lib/customerStorage';
import OrderSuccess from '@/components/OrderSuccess';

type PaymentChoice = 'cod' | 'test';
interface PriceSummary { subtotal: number; discount: number; shipping: number; tax: number; total: number; couponCode?: string }

function readSummary(): PriceSummary | null {
  try { return JSON.parse(localStorage.getItem('dripster-checkout-summary') || 'null'); }
  catch { return null; }
}

export default function CheckoutPayment() {
  const [, navigate] = useLocation();
  const { cartItems, clearCart } = useCart();
  const { toast } = useToast();
  const [choice, setChoice] = useState<PaymentChoice>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<SavedOrder | null>(null);
  const addressId = localStorage.getItem('last-selected-address');
  const address: SavedAddress | undefined = loadAddresses().find(item => item.id === addressId);
  const prices = useMemo(() => {
    const saved = readSummary();
    if (saved && saved.subtotal === cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)) return saved;
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = subtotal > 5000 ? 0 : 299;
    const tax = Math.round(subtotal * 0.05);
    return { subtotal, discount: 0, shipping, tax, total: subtotal + shipping + tax };
  }, [cartItems]);

  const placeOrder = async () => {
    if (!address) {
      toast({ title: 'Choose a delivery address', description: 'Select or add an address before continuing.', variant: 'destructive' });
      navigate('/checkout/address');
      return;
    }
    if (!cartItems.length) {
      toast({ title: 'Your bag is empty', description: 'Add something before placing an order.', variant: 'destructive' });
      navigate('/cart');
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 650));
    const order: SavedOrder = {
      id: `DRP-${Date.now().toString().slice(-8)}`,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      paymentMethod: choice === 'test' ? 'Test payment (demo)' : 'Cash on Delivery',
      paymentStatus: choice === 'test' ? 'Test payment approved' : 'Pay on delivery',
      items: cartItems.map(item => ({ ...item, product: { ...item.product }, quantity: item.quantity })),
      address: { ...address },
      ...prices,
    };
    try {
      saveOrder(order);
      localStorage.setItem('last-payment-method', choice === 'test' ? 'test' : 'cod');
      localStorage.removeItem('dripster-checkout-summary');
      localStorage.removeItem('dripster-coupon');
      clearCart(false);
      setCompletedOrder(order);
    } catch {
      toast({ title: 'Could not save your order', description: 'Check that browser storage is available, then try again.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-10 text-white md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 sm:gap-6">
          <button onClick={() => navigate('/checkout/address')} className="hover:text-white">01&nbsp; Address</button><span className="h-px w-10 bg-white/15 sm:w-20" /><span className="text-primary">02&nbsp; Payment</span><span className="h-px w-10 bg-white/15 sm:w-20" /><span>03&nbsp; Confirmation</span>
        </div>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Checkout · Step 2 of 2</p><h1 className="text-3xl font-semibold md:text-4xl">Payment & review</h1></div>
          <button onClick={() => navigate('/checkout/address')} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> Address</button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <section className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5 md:p-6">
              <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><CreditCard size={19} /></span><div><h2 className="font-semibold">Choose a payment method</h2><p className="text-sm text-zinc-400">Select how you’d like to complete this demo order.</p></div></div>
              <div className="space-y-3">
                <button type="button" onClick={() => setChoice('cod')} className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${choice === 'cod' ? 'border-primary bg-primary/5' : 'border-white/10 hover:border-white/25'}`}>
                  <span className={`grid h-10 w-10 place-items-center rounded-lg ${choice === 'cod' ? 'bg-primary/15 text-primary' : 'bg-white/5 text-zinc-300'}`}><Banknote size={20} /></span><span className="flex-1"><span className="block font-semibold">Cash on Delivery</span><span className="mt-1 block text-sm text-zinc-400">Pay in cash when your order arrives.</span></span><span className={`h-4 w-4 rounded-full border ${choice === 'cod' ? 'border-[5px] border-primary' : 'border-zinc-600'}`} />
                </button>
                <button type="button" onClick={() => setChoice('test')} className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${choice === 'test' ? 'border-primary bg-primary/5' : 'border-white/10 hover:border-white/25'}`}>
                  <span className={`grid h-10 w-10 place-items-center rounded-lg ${choice === 'test' ? 'bg-primary/15 text-primary' : 'bg-white/5 text-zinc-300'}`}><CreditCard size={20} /></span><span className="flex-1"><span className="block font-semibold">Test payment</span><span className="mt-1 block text-sm text-zinc-400">Demo simulation · no charge or card details.</span></span><span className={`h-4 w-4 rounded-full border ${choice === 'test' ? 'border-[5px] border-primary' : 'border-zinc-600'}`} />
                </button>
              </div>
              <div className="mt-4 flex gap-3 rounded-xl border border-sky-300/15 bg-sky-300/5 p-4 text-sm leading-6 text-sky-100/80"><ShieldCheck className="mt-0.5 shrink-0 text-sky-200" size={18} /><p>{choice === 'test' ? 'This is a local test simulation, not a real payment gateway. No payment information is requested, processed, or saved.' : 'Your order is saved on this device. Payment is due to the delivery partner.'}</p></div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5 md:p-6">
              <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Delivering to</p><h2 className="mt-1 font-semibold">{address?.fullName || 'No address selected'}</h2></div><button onClick={() => navigate('/checkout/address')} className="text-sm font-semibold text-primary hover:text-red-300">Change</button></div>
              {address && <p className="text-sm leading-6 text-zinc-400">{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}<br />{address.city}, {address.state} — {address.pincode}<br />+91 {address.phoneNumber}</p>}
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-zinc-900/70 p-5 md:p-6">
            <h2 className="mb-5 text-lg font-semibold">Order summary <span className="ml-1 text-sm font-normal text-zinc-500">({cartItems.length} items)</span></h2>
            <div className="mb-5 max-h-64 space-y-4 overflow-y-auto pr-1">
              {cartItems.map(item => <div key={`${item.product.id}-${item.size}`} className="flex gap-3"><img src={item.product.images?.[0]} alt={item.product.name} className="h-16 w-14 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.product.name}</p><p className="mt-1 text-xs text-zinc-500">Size {item.size} · Qty {item.quantity}</p></div><span className="text-sm">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span></div>)}
            </div>
            <div className="space-y-3 border-t border-white/10 pt-4 text-sm"><div className="flex justify-between text-zinc-400"><span>Subtotal</span><span>₹{prices.subtotal.toLocaleString('en-IN')}</span></div>{prices.discount > 0 && <div className="flex justify-between text-emerald-300"><span>Discount</span><span>−₹{prices.discount.toLocaleString('en-IN')}</span></div>}<div className="flex justify-between text-zinc-400"><span>Delivery</span><span>{prices.shipping === 0 ? 'Free' : `₹${prices.shipping.toLocaleString('en-IN')}`}</span></div><div className="flex justify-between text-zinc-400"><span>GST</span><span>₹{prices.tax.toLocaleString('en-IN')}</span></div><div className="flex justify-between border-t border-white/10 pt-4 text-base font-semibold"><span>Total</span><span>₹{prices.total.toLocaleString('en-IN')}</span></div></div>
            <button onClick={placeOrder} disabled={isSubmitting || !address || !cartItems.length} className="mt-6 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-45">{isSubmitting ? 'Confirming order…' : choice === 'test' ? 'Run test payment' : 'Place order'}</button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-zinc-500"><LockKeyhole size={12} /> Demo checkout · no sensitive payment data</p>
          </aside>
        </div>
      </div>
      {completedOrder && <OrderSuccess order={completedOrder} />}
    </main>
  );
}
