import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Product } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface WishlistContextType {
  wishlist: Product[];
  isLoading: boolean;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (product: Product) => void;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlist: [],
  isLoading: false,
  addToWishlist: () => {},
  removeFromWishlist: () => {},
  isInWishlist: () => false,
  toggleWishlist: () => {},
});

function readWishlist(): Product[] {
  try {
    const stored = localStorage.getItem('dripster-wishlist');
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWishlist(products: Product[]): void {
  localStorage.setItem('dripster-wishlist', JSON.stringify(products));
  window.dispatchEvent(new CustomEvent('dripster:wishlist-updated'));
}

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [wishlist, setWishlist] = useState<Product[]>(readWishlist);
  const { toast } = useToast();

  useEffect(() => {
    const refresh = () => setWishlist(readWishlist());
    window.addEventListener('dripster:wishlist-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('dripster:wishlist-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const addToWishlist = (product: Product) => {
    if (wishlist.some(item => item.id === product.id)) return;
    const updated = [...wishlist, product];
    writeWishlist(updated);
    setWishlist(updated);
    toast({ title: 'Added to wishlist', description: `${product.name} saved for later.` });
  };

  const removeFromWishlist = (productId: number) => {
    const product = wishlist.find(item => item.id === productId);
    const updated = wishlist.filter(item => item.id !== productId);
    writeWishlist(updated);
    setWishlist(updated);
    if (product) toast({ title: 'Removed from wishlist', description: `${product.name} was removed.` });
  };

  const isInWishlist = (productId: number) => wishlist.some(item => item.id === productId);
  const toggleWishlist = (product: Product) => isInWishlist(product.id)
    ? removeFromWishlist(product.id)
    : addToWishlist(product);

  return (
    <WishlistContext.Provider value={{ wishlist, isLoading: false, addToWishlist, removeFromWishlist, isInWishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => useContext(WishlistContext);
