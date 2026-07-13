import { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "ml_meal_labs_cart";

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { restaurantId: null, restaurantName: null, items: {} };
  } catch (error) {
    return { restaurantId: null, restaurantName: null, items: {} };
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  // A cart can only hold items from ONE restaurant at a time (an order
  // belongs to a single restaurant). Adding from a different restaurant
  // requires confirming the current cart gets cleared first.
  const addItem = useCallback((restaurantId, restaurantName, menu, quantity) => {
    setCart((prev) => {
      if (prev.restaurantId && prev.restaurantId !== restaurantId) {
        const confirmed = window.confirm(
          `Your cart has items from "${prev.restaurantName}". Starting an order from "${restaurantName}" will clear it. Continue?`
        );
        if (!confirmed) return prev;

        return {
          restaurantId,
          restaurantName,
          items: { [menu.id]: { menu, quantity } },
        };
      }

      return {
        restaurantId,
        restaurantName,
        items: { ...prev.items, [menu.id]: { menu, quantity } },
      };
    });
  }, []);

  const removeItem = useCallback((menuId) => {
    setCart((prev) => {
      const items = { ...prev.items };
      delete items[menuId];
      const isEmpty = Object.keys(items).length === 0;
      return isEmpty
        ? { restaurantId: null, restaurantName: null, items: {} }
        : { ...prev, items };
    });
  }, []);

  const updateQuantity = useCallback((menuId, quantity) => {
    setCart((prev) => {
      if (!prev.items[menuId]) return prev;
      return {
        ...prev,
        items: { ...prev.items, [menuId]: { ...prev.items[menuId], quantity: Math.max(1, quantity) } },
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({ restaurantId: null, restaurantName: null, items: {} });
  }, []);

  const itemList = Object.values(cart.items);
  const itemCount = itemList.reduce((sum, item) => sum + item.quantity, 0);
  const total = itemList.reduce((sum, item) => sum + item.menu.price * item.quantity, 0);

  const value = {
    restaurantId: cart.restaurantId,
    restaurantName: cart.restaurantName,
    items: itemList,
    itemCount,
    total,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside a CartProvider");
  return ctx;
}
