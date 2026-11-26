import { useNavigate } from 'react-router-dom';
import AddressSection from '@/components/AddressSection';

export default function AddressesPage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-white md:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9 flex items-end justify-between gap-4">
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Your account</p><h1 className="text-3xl font-semibold md:text-4xl">Addresses</h1><p className="mt-2 text-sm text-zinc-400">Manage delivery locations saved on this browser.</p></div>
          <button onClick={() => navigate(-1)} className="text-sm text-zinc-400 underline-offset-4 hover:text-white hover:underline">Go back</button>
        </div>
        <AddressSection />
      </div>
    </main>
  );
}
