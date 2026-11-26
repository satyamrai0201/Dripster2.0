import type { CartItem } from '@/types';

export type AddressType = 'home' | 'office' | 'other';

export interface SavedAddress {
  id: string;
  type: AddressType;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface SavedOrder {
  id: string;
  createdAt: string;
  status: 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: 'Cash on Delivery' | 'Test payment (demo)';
  paymentStatus: 'Pay on delivery' | 'Test payment approved';
  items: CartItem[];
  address: SavedAddress;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

const ADDRESS_KEY = 'user-addresses';
const ORDERS_KEY = 'dripster-orders';

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function makeId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `drp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadAddresses(): SavedAddress[] {
  const rows = readJson<Record<string, unknown>[]>(ADDRESS_KEY, []);
  return rows.map((row, index) => ({
    id: String(row.id ?? makeId()),
    type: row.type === 'office' || row.type === 'other' ? row.type : 'home',
    fullName: String(row.fullName ?? row.full_name ?? ''),
    phoneNumber: String(row.phoneNumber ?? row.phone ?? ''),
    addressLine1: String(row.addressLine1 ?? row.address_line1 ?? ''),
    addressLine2: String(row.addressLine2 ?? row.address_line2 ?? ''),
    city: String(row.city ?? ''),
    state: String(row.state ?? ''),
    pincode: String(row.pincode ?? row.postalCode ?? row.postal_code ?? ''),
    isDefault: Boolean(row.isDefault ?? row.is_default) || (index === 0 && rows.length > 0),
  }));
}

export function saveAddresses(addresses: SavedAddress[]): void {
  localStorage.setItem(ADDRESS_KEY, JSON.stringify(addresses));
  window.dispatchEvent(new CustomEvent('dripster:addresses-updated'));
}

export function createLocalId(): string {
  return makeId();
}

export function loadOrders(): SavedOrder[] {
  return readJson<SavedOrder[]>(ORDERS_KEY, []);
}

export function saveOrders(orders: SavedOrder[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  window.dispatchEvent(new CustomEvent('dripster:orders-updated'));
}

export function saveOrder(order: SavedOrder): void {
  const orders = loadOrders();
  saveOrders([order, ...orders]);
  localStorage.setItem('dripster-last-order-id', order.id);
}
