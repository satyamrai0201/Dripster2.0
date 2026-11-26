import { useLocation } from 'wouter';
import AddressSection from '@/components/AddressSection';
import { useToast } from '@/hooks/use-toast';

export default function CheckoutAddress() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const handleAddressSelect = (addressId: string) => {
    localStorage.setItem('last-selected-address', addressId);
  };

  const handleProceed = () => {
    const selectedAddress = localStorage.getItem('last-selected-address');
    if (!selectedAddress) {
      toast({
        title: "Selection Required",
        description: "Please select a delivery address to proceed.",
        variant: "destructive"
      });
      return;
    }

    navigate('/checkout-payment');
  };

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-10 text-white md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 sm:gap-6">
          <span className="text-primary">01&nbsp; Address</span><span className="h-px w-10 bg-white/15 sm:w-20" /><span>02&nbsp; Payment</span><span className="h-px w-10 bg-white/15 sm:w-20" /><span>03&nbsp; Confirmation</span>
        </div>
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Checkout · Step 1 of 2</p><h1 className="text-3xl font-semibold md:text-4xl">Delivery address</h1></div>
          <button onClick={() => navigate('/cart')} className="text-sm text-zinc-400 underline-offset-4 hover:text-white hover:underline">Back to bag</button>
        </div>
        
        <AddressSection 
          showProceedButton={true}
          onProceed={handleProceed}
          onAddressSelect={handleAddressSelect}
        />
      </div>
    </div>
  );
} 
