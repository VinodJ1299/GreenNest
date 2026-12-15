import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useAuth } from './AuthContext';
import {
  fetchCart,
  addCartItem,
  updateCartItemQuantity,
  removeCartItem,
  clearCartItems,
} from '../services/cartService';

const EMPTY_CART = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  deliveryCharge: 0,
  totalAmount: 0,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState('');

  const isCustomer = isAuthenticated && user?.role === 'customer';

  const refreshCart = useCallback(async () => {
    if (!isCustomer) {
      setCart(EMPTY_CART);
      setCartLoading(false);
      return EMPTY_CART;
    }

    setCartLoading(true);
    setCartError('');
    try {
      const data = await fetchCart();
      const nextCart = data?.cart || EMPTY_CART;
      setCart(nextCart);
      return nextCart;
    } catch (err) {
      setCartError(
        err.response?.data?.message || 'Unable to load shopping cart.'
      );
      return EMPTY_CART;
    } finally {
      setCartLoading(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId, quantity = 1) => {
    const data = await addCartItem(productId, quantity);
    if (data?.cart) setCart(data.cart);
    return data;
  };

  const updateQuantity = async (productId, quantity) => {
    const data = await updateCartItemQuantity(productId, quantity);
    if (data?.cart) setCart(data.cart);
    return data;
  };

  const removeItem = async (productId) => {
    const data = await removeCartItem(productId);
    if (data?.cart) setCart(data.cart);
    return data;
  };

  const clearCart = async () => {
    const data = await clearCartItems();
    setCart(data?.cart || EMPTY_CART);
    return data;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount: cart.totalItems || 0,
        cartLoading,
        cartError,
        isCustomer,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
