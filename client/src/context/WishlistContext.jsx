import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useAuth } from './AuthContext';
import {
  fetchWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlistItems,
} from '../services/wishlistService';

const EMPTY_WISHLIST = {
  products: [],
  totalItems: 0,
};

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState(EMPTY_WISHLIST);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState('');

  const isCustomer = isAuthenticated && user?.role === 'customer';

  const refreshWishlist = useCallback(async () => {
    if (!isCustomer) {
      setWishlist(EMPTY_WISHLIST);
      setWishlistLoading(false);
      return EMPTY_WISHLIST;
    }

    setWishlistLoading(true);
    setWishlistError('');
    try {
      const data = await fetchWishlist();
      const next = data?.wishlist || EMPTY_WISHLIST;
      setWishlist(next);
      return next;
    } catch (err) {
      setWishlistError(
        err.response?.data?.message || 'Unable to load wishlist.'
      );
      return EMPTY_WISHLIST;
    } finally {
      setWishlistLoading(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = useCallback(
    (productId) =>
      wishlist.products.some((item) => String(item.id) === String(productId)),
    [wishlist.products]
  );

  const addToWishlist = async (productId) => {
    const data = await addWishlistItem(productId);
    if (data?.wishlist) setWishlist(data.wishlist);
    return data;
  };

  const removeFromWishlist = async (productId) => {
    const data = await removeWishlistItem(productId);
    if (data?.wishlist) setWishlist(data.wishlist);
    return data;
  };

  const toggleWishlist = async (productId) => {
    if (isInWishlist(productId)) {
      return removeFromWishlist(productId);
    }
    return addToWishlist(productId);
  };

  const clearWishlist = async () => {
    const data = await clearWishlistItems();
    setWishlist(data?.wishlist || EMPTY_WISHLIST);
    return data;
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.totalItems || 0,
        wishlistLoading,
        wishlistError,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
