import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface CartItem {
  key: string; // `${pid}:${variantId || 'default'}`
  pid: string;
  variantId?: string;
  name: string;
  slug: string;
  shopName: string;
  variantLabel?: string;
  sku?: string;
  image?: string;
  price: number;
  salePrice?: number;
  quantity: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponDiscount: number;
  couponType: 'percent' | 'fixed' | null;
  addItem: (item: Omit<CartItem, 'key'>) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string, discount: number, type: 'percent' | 'fixed') => void;
  clearCoupon: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponDiscount: 0,
      couponType: null,

      addItem: (incoming) => {
        if (incoming.stock <= 0 || incoming.quantity <= 0) return;
        const key = `${incoming.pid}:${incoming.variantId || 'default'}`;
        const existing = get().items.find((i) => i.key === key);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.key === key
                ? {
                    ...incoming,
                    key,
                    quantity: Math.min(i.quantity + incoming.quantity, incoming.stock),
                  }
                : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...incoming, key, quantity: Math.min(incoming.quantity, incoming.stock) }] });
        }
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.key !== key) });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(quantity, Math.max(1, i.stock)) } : i
          ),
        });
      },

      removeItem: (key) => {
        set({ items: get().items.filter((i) => i.key !== key) });
      },

      clearCart: () => set({ items: [], couponCode: null, couponDiscount: 0, couponType: null }),

      applyCoupon: (code, discount, type) =>
        set({ couponCode: code, couponDiscount: discount, couponType: type }),

      clearCoupon: () => set({ couponCode: null, couponDiscount: 0, couponType: null }),
    }),
    {
      name: 'bazaro-cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function getCartTotals(items: CartItem[], couponDiscount: number, couponType: 'percent' | 'fixed' | null) {
  const subtotal = items.reduce((sum, item) => {
    const unit = item.salePrice && item.salePrice < item.price ? item.salePrice : item.price;
    return sum + unit * item.quantity;
  }, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  let discountAmount = 0;
  if (couponDiscount > 0 && subtotal > 0) {
    discountAmount =
      couponType === 'percent' ? (subtotal * couponDiscount) / 100 : Math.min(couponDiscount, subtotal);
  }

  const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 2.5;
  const total = Math.max(0, subtotal - discountAmount + shipping);

  return { subtotal, itemCount, discountAmount, shipping, total };
}
