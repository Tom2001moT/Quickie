import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { DataService } from '../services/dataService';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const prevUserIdRef = useRef<string | null>(null);

  // Load cart when user changes (login/logout)
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        // User logged in: load from Firebase
        const firebaseCart = await DataService.getCart(user.id);
        if (firebaseCart && firebaseCart.length > 0) {
          setItems(firebaseCart);
        } else {
          // If no Firebase cart, check localStorage (guest cart migration)
          const stored = localStorage.getItem('ftc_cart');
          if (stored) {
            const localCart = JSON.parse(stored);
            setItems(localCart);
            // Save guest cart to Firebase
            if (localCart.length > 0) {
              await DataService.saveCart(user.id, localCart);
            }
          }
        }
      } else {
        // Guest: load from localStorage
        const stored = localStorage.getItem('ftc_cart');
        if (stored) setItems(JSON.parse(stored));
        else setItems([]);
      }
      setIsLoaded(true);
    };

    // Only reload if user actually changed
    const currentUserId = user?.id || null;
    if (prevUserIdRef.current !== currentUserId) {
      setIsLoaded(false);
      loadCart();
      prevUserIdRef.current = currentUserId;
    }
  }, [user]);

  // Save cart on change (after initial load)
  useEffect(() => {
    if (!isLoaded) return;

    if (user) {
      // Save to Firebase
      DataService.saveCart(user.id, items);
    }
    // Always save to localStorage as backup/guest fallback
    localStorage.setItem('ftc_cart', JSON.stringify(items));
  }, [items, isLoaded, user]);

  const addToCart = (product: Product) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems(prev => prev.filter(i => i.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) return;
    setItems(prev => prev.map(i => i.id === productId ? { ...i, quantity } : i));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};