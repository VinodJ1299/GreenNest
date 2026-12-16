import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import ShopPage from '../pages/ShopPage';
import ProductDetailsPage from '../pages/ProductDetailsPage';
import ServicesPage from '../pages/ServicesPage';
import BookingPage from '../pages/BookingPage';
import MyBookingsPage from '../pages/MyBookingsPage';
import BookingDetailsPage from '../pages/BookingDetailsPage';
import CartPage from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage';
import OrderHistoryPage from '../pages/OrderHistoryPage';
import OrderDetailsPage from '../pages/OrderDetailsPage';
import WishlistPage from '../pages/WishlistPage';
import ProfilePage from '../pages/ProfilePage';
import AddressManagementPage from '../pages/AddressManagementPage';
import AccountSettingsPage from '../pages/AccountSettingsPage';
import NotificationsPage from '../pages/NotificationsPage';
import MyReviewsPage from '../pages/MyReviewsPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import PlaceholderPage from '../pages/PlaceholderPage';
import AccessDeniedPage from '../pages/AccessDeniedPage';
import ProtectedRoute from './ProtectedRoute';
import CustomerDashboard from '../pages/dashboard/CustomerDashboard';
import VendorDashboard from '../pages/dashboard/VendorDashboard';
import GardenerDashboard from '../pages/dashboard/GardenerDashboard';
import AdminDashboard from '../pages/dashboard/AdminDashboard';
import { checkApiHealth } from '../services/healthService';

function AppRoutes() {
  const [cartCount, setCartCount] = useState(0);
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let isMounted = true;

    checkApiHealth()
      .then((data) => {
        if (isMounted && data?.status === 'success') {
          setApiStatus('connected');
        }
      })
      .catch(() => {
        if (isMounted) {
          setApiStatus('offline');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddToCart = (_product, qty = 1) => {
    setCartCount((prev) => prev + qty);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            cartCount={cartCount}
            onAddToCart={handleAddToCart}
            apiStatus={apiStatus}
          />
        }
      />
      <Route
        path="/shop"
        element={
          <ShopPage
            cartCount={cartCount}
            onAddToCart={handleAddToCart}
            apiStatus={apiStatus}
          />
        }
      />
      <Route
        path="/products/:id"
        element={
          <ProductDetailsPage
            cartCount={cartCount}
            onAddToCart={handleAddToCart}
            apiStatus={apiStatus}
          />
        }
      />
      <Route path="/services" element={<ServicesPage apiStatus={apiStatus} />} />
      <Route
        path="/services/:id/book"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <BookingPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <MyBookingsPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-bookings/:id"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <BookingDetailsPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/about"
        element={
          <PlaceholderPage
            title="About GreenNest"
            description="Learn more about our nursery partners, gardening specialists, and sustainable plant care philosophy in an upcoming update."
            cartCount={cartCount}
            apiStatus={apiStatus}
          />
        }
      />
      <Route
        path="/contact"
        element={
          <PlaceholderPage
            title="Contact Us"
            description="Customer support and direct inquiry forms will be added here in an upcoming phase."
            cartCount={cartCount}
            apiStatus={apiStatus}
          />
        }
      />
      <Route
        path="/login"
        element={<LoginPage cartCount={cartCount} apiStatus={apiStatus} />}
      />
      <Route
        path="/register"
        element={<RegisterPage cartCount={cartCount} apiStatus={apiStatus} />}
      />
      <Route path="/cart" element={<CartPage apiStatus={apiStatus} />} />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <CheckoutPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <OrderHistoryPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders/:id"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <OrderDetailsPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/wishlist"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <WishlistPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <ProfilePage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/addresses"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <AddressManagementPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/account-settings"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <AccountSettingsPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute apiStatus={apiStatus}>
            <NotificationsPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-reviews"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <MyReviewsPage apiStatus={apiStatus} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/access-denied"
        element={<AccessDeniedPage reason="pending_approval" apiStatus={apiStatus} />}
      />
      <Route
        path="/dashboard/customer"
        element={
          <ProtectedRoute allowedRoles={['customer']} apiStatus={apiStatus}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/vendor"
        element={
          <ProtectedRoute
            allowedRoles={['vendor']}
            requireApproval
            apiStatus={apiStatus}
          >
            <VendorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/gardener"
        element={
          <ProtectedRoute
            allowedRoles={['gardener']}
            requireApproval
            apiStatus={apiStatus}
          >
            <GardenerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']} apiStatus={apiStatus}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
