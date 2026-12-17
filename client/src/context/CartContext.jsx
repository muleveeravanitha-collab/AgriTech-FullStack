import { createContext, useEffect, useState } from 'react';

export const CartContext = createContext(null);

const CART_STORAGE_KEY = 'agritech_cart_items';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (entry, quantity = 1) => {
    const key = entry.dealId ? `deal:${entry.dealId}` : `produce:${entry.produceId}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        const nextQty = Math.min(
          entry.maxQuantity || existing.maxQuantity || 9999,
          existing.quantity + quantity
        );
        return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
      }
      return [
        ...prev,
        {
          key,
          produceId: entry.produceId || null,
          dealId: entry.dealId || null,
          name: entry.name,
          pricePerKg: entry.pricePerKg,
          unit: entry.unit || 'kg',
          image: entry.image,
          farmerName: entry.farmerName || 'Verified Farmer',
          maxQuantity: entry.maxQuantity || 999,
          quantity: Math.max(1, quantity),
        },
      ];
    });
  };

  const updateQuantity = (key, quantity) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.key === key
          ? { ...i, quantity: Math.min(i.maxQuantity || 9999, Math.max(1, quantity)) }
          : i
      )
    );
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.pricePerKg * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalAmount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
