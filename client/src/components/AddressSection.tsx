import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BriefcaseBusiness, Check, Home, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createLocalId, loadAddresses, saveAddresses, type AddressType, type SavedAddress } from '@/lib/customerStorage';

const addressTypes: { id: AddressType; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'office', label: 'Work', icon: BriefcaseBusiness },
  { id: 'other', label: 'Other', icon: MapPin },
];

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

type AddressForm = Omit<SavedAddress, 'id' | 'isDefault'>;
const emptyForm = (type: AddressType = 'home'): AddressForm => ({
  type, fullName: '', phoneNumber: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '',
});

interface AddressSectionProps {
  onAddressSelect?: (addressId: string) => void;
  selectedAddress?: string | null;
  showProceedButton?: boolean;
  onProceed?: () => void;
}

export default function AddressSection({ onAddressSelect, selectedAddress: externalSelectedAddress, showProceedButton = false, onProceed }: AddressSectionProps) {
  const { toast } = useToast();
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() => loadAddresses());
  const [selectedAddress, setSelectedAddress] = useState<string | null>(externalSelectedAddress || null);
  const [form, setForm] = useState<AddressForm>(emptyForm());
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const selected = useMemo(() => savedAddresses.find(address => address.id === selectedAddress), [savedAddresses, selectedAddress]);

  useEffect(() => {
    const refresh = () => setSavedAddresses(loadAddresses());
    window.addEventListener('dripster:addresses-updated', refresh);
    return () => window.removeEventListener('dripster:addresses-updated', refresh);
  }, []);

  useEffect(() => {
    if (externalSelectedAddress !== undefined && externalSelectedAddress !== null) {
      setSelectedAddress(externalSelectedAddress || null);
      return;
    }
    const initial = savedAddresses.find(address => address.isDefault) || savedAddresses[0];
    if (initial && !selectedAddress) {
      setSelectedAddress(initial.id);
      onAddressSelect?.(initial.id);
    }
  }, [externalSelectedAddress, savedAddresses, selectedAddress, onAddressSelect]);

  const selectAddress = (id: string) => {
    setSelectedAddress(id);
    onAddressSelect?.(id);
  };

  const openForm = (type: AddressType = 'home', address?: SavedAddress) => {
    setEditingId(address?.id || null);
    setForm(address ? {
      type: address.type,
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    } : emptyForm(type));
    setShowForm(true);
  };

  const saveAddress = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const phone = form.phoneNumber.replace(/\D/g, '').slice(-10);
    const pincode = form.pincode.replace(/\D/g, '');
    if (phone.length !== 10 || pincode.length !== 6) {
      toast({ title: 'Check your details', description: 'Enter a 10-digit phone number and 6-digit PIN code.', variant: 'destructive' });
      return;
    }

    const updated = [...savedAddresses];
    const existingIndex = editingId ? updated.findIndex(address => address.id === editingId) : -1;
    const address: SavedAddress = {
      ...form,
      phoneNumber: phone,
      pincode,
      id: editingId || createLocalId(),
      isDefault: existingIndex >= 0 ? updated[existingIndex].isDefault : updated.length === 0,
    };
    if (existingIndex >= 0) updated[existingIndex] = address;
    else updated.unshift(address);
    saveAddresses(updated);
    setSavedAddresses(updated);
    selectAddress(address.id);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm());
    toast({ title: editingId ? 'Address updated' : 'Address saved', description: 'Your address is saved on this device.' });
  };

  const setDefault = (id: string) => {
    const updated = savedAddresses.map(address => ({ ...address, isDefault: address.id === id }));
    saveAddresses(updated);
    setSavedAddresses(updated);
    toast({ title: 'Default address updated' });
  };

  const removeAddress = (id: string) => {
    const updated = savedAddresses.filter(address => address.id !== id);
    if (updated.length && !updated.some(address => address.isDefault)) updated[0].isDefault = true;
    saveAddresses(updated);
    setSavedAddresses(updated);
    if (selectedAddress === id) {
      const next = updated.find(address => address.isDefault) || updated[0];
      selectAddress(next?.id || '');
    }
    toast({ title: 'Address removed' });
  };

  return (
    <section className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Delivery details</p>
          <h2 className="text-2xl font-semibold text-white md:text-3xl">Choose where we’ll send it</h2>
          <p className="mt-2 text-sm text-zinc-400">Saved in this browser for your next order.</p>
        </div>
        <button type="button" onClick={() => openForm()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600">
          <Plus size={17} /> Add new address
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {savedAddresses.map(address => {
          const Icon = addressTypes.find(type => type.id === address.type)?.icon || MapPin;
          const isSelected = selectedAddress === address.id;
          return (
            <motion.article key={address.id} layout onClick={() => selectAddress(address.id)} className={`cursor-pointer rounded-2xl border p-5 transition ${isSelected ? 'border-primary bg-primary/5 shadow-[0_0_0_1px_rgba(239,68,68,0.3)]' : 'border-white/10 bg-zinc-900/70 hover:border-white/25'}`}>
              <div className="flex items-start gap-4">
                <span className={`mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl ${isSelected ? 'bg-primary text-white' : 'bg-white/5 text-zinc-300'}`}><Icon size={20} /></span>
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{address.fullName}</h3>
                    <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">{address.type}</span>
                    {address.isDefault && <span className="rounded-md bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">Default</span>}
                  </div>
                  <p className="text-sm leading-6 text-zinc-300">{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</p>
                  <p className="text-sm leading-6 text-zinc-300">{address.city}, {address.state} — {address.pincode}</p>
                  <p className="mt-2 text-sm text-zinc-400">+91 {address.phoneNumber}</p>
                </div>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${isSelected ? 'border-primary bg-primary text-white' : 'border-zinc-600 text-transparent'}`}><Check size={13} /></span>
              </div>
              <div className="mt-5 flex items-center gap-4 border-t border-white/10 pt-4 text-xs font-semibold uppercase tracking-wider">
                <button type="button" onClick={event => { event.stopPropagation(); openForm(address.type, address); }} className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white"><Pencil size={13} /> Edit</button>
                {!address.isDefault && <button type="button" onClick={event => { event.stopPropagation(); setDefault(address.id); }} className="text-zinc-300 hover:text-white">Set default</button>}
                <button type="button" onClick={event => { event.stopPropagation(); removeAddress(address.id); }} className="ml-auto inline-flex items-center gap-1.5 text-zinc-400 hover:text-red-300"><Trash2 size={13} /> Remove</button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {!savedAddresses.length && !showForm && (
        <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
          <MapPin className="mx-auto mb-3 text-primary" size={25} />
          <h3 className="font-semibold text-white">No saved addresses yet</h3>
          <p className="mt-1 text-sm text-zinc-400">Add a delivery address to continue.</p>
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="mt-5 rounded-2xl border border-white/10 bg-zinc-900 p-5 md:p-7">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{editingId ? 'Update details' : 'New delivery address'}</p><h3 className="mt-1 text-xl font-semibold text-white">{editingId ? 'Edit address' : 'Add an address'}</h3></div>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close address form" className="rounded-full p-2 text-zinc-400 hover:bg-white/5 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={saveAddress} className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {addressTypes.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setForm({ ...form, type: id })} className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm ${form.type === id ? 'border-primary bg-primary/10 text-white' : 'border-white/10 text-zinc-400 hover:text-white'}`}><Icon size={16} />{label}</button>)}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm text-zinc-300">Full name<input required autoComplete="name" value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-primary" placeholder="Name for delivery" /></label>
                <label className="space-y-2 text-sm text-zinc-300">Mobile number<input required inputMode="numeric" autoComplete="tel-national" value={form.phoneNumber} onChange={event => setForm({ ...form, phoneNumber: event.target.value.replace(/\D/g, '').slice(0, 10) })} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-primary" placeholder="10-digit mobile number" /></label>
                <label className="space-y-2 text-sm text-zinc-300 sm:col-span-2">Address line 1<input required autoComplete="address-line1" value={form.addressLine1} onChange={event => setForm({ ...form, addressLine1: event.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-primary" placeholder="House / flat, street, area" /></label>
                <label className="space-y-2 text-sm text-zinc-300 sm:col-span-2">Landmark <span className="text-zinc-500">(optional)</span><input autoComplete="address-line2" value={form.addressLine2} onChange={event => setForm({ ...form, addressLine2: event.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-primary" placeholder="Nearby landmark" /></label>
                <label className="space-y-2 text-sm text-zinc-300">City<input required autoComplete="address-level2" value={form.city} onChange={event => setForm({ ...form, city: event.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-primary" placeholder="City" /></label>
                <label className="space-y-2 text-sm text-zinc-300">State<select required autoComplete="address-level1" value={form.state} onChange={event => setForm({ ...form, state: event.target.value })} className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-primary"><option value="">Select state</option>{indianStates.map(state => <option key={state} value={state}>{state}</option>)}</select></label>
                <label className="space-y-2 text-sm text-zinc-300">PIN code<input required inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={event => setForm({ ...form, pincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-primary" placeholder="6-digit PIN code" /></label>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/5">Cancel</button>
                <button type="submit" className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-red-600">{editingId ? 'Save changes' : 'Save address'}</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {showProceedButton && (
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-zinc-400">{selected ? <>Delivering to <span className="font-semibold text-white">{selected.fullName}</span> · {selected.city}</> : 'Select or add an address to continue.'}</div>
          <button type="button" onClick={onProceed} disabled={!selected} className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40">Continue to payment</button>
        </div>
      )}
    </section>
  );
}
