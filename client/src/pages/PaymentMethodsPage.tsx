import { useLocation } from 'wouter';
import { Banknote, CreditCard, ShieldCheck } from 'lucide-react';

export default function PaymentMethodsPage() {
  const [, navigate] = useLocation();

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-white md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Checkout options</p>
        <h1 className="text-3xl font-semibold md:text-4xl">Payment methods</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">A clear overview of the payment choices currently available in this demo store.</p>
        <div className="mt-8 space-y-4">
          <section className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-5 md:p-6"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 text-zinc-200"><Banknote size={21} /></span><div><h2 className="font-semibold">Cash on Delivery</h2><p className="mt-1 text-sm leading-6 text-zinc-400">Pay the delivery partner when your order arrives.</p><span className="mt-3 inline-block rounded-md bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-200">Available</span></div></section>
          <section className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-5 md:p-6"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 text-zinc-200"><CreditCard size={21} /></span><div><h2 className="font-semibold">Test payment</h2><p className="mt-1 text-sm leading-6 text-zinc-400">Checkout can simulate a successful test payment for demonstration. It does not connect to a payment provider and does not charge you.</p><span className="mt-3 inline-block rounded-md bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-200">Demo only</span></div></section>
        </div>
        <div className="mt-5 flex gap-3 rounded-2xl border border-sky-300/15 bg-sky-300/5 p-4 text-sm leading-6 text-sky-100/80"><ShieldCheck className="mt-0.5 shrink-0 text-sky-200" size={18} /><p>Dripster does not ask for or save card numbers, UPI credentials, or bank details. A real payment gateway needs merchant test credentials and a server-side verification step.</p></div>
        <button onClick={() => navigate('/cart')} className="mt-7 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-red-600">Go to checkout</button>
      </div>
    </main>
  );
}
