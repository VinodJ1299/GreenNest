import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import PlaceholderPage from '../pages/PlaceholderPage';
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

  const handleAddToCart = () => {
    setCartCount((prev) => prev + 1);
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
          <PlaceholderPage
            title="GreenNest Shop"
            description="Our full plant, seed, planter, and gardening tools catalog is being prepared and will launch in the next phase."
            cartCount={cartCount}
            apiStatus={apiStatus}
          />
        }
      />
      <Route
        path="/products/:id"
        element={
          <PlaceholderPage
            title="Product Details"
            description="Detailed plant care instructions and specifications will appear here once the catalog backend is connected."
            cartCount={cartCount}
            apiStatus={apiStatus}
            isProductDetail
          />
        }
      />
      <Route
        path="/services"
        element={
          <PlaceholderPage
            title="Gardening Services"
            description="Online scheduling for Home Gardening, Lawn Maintenance, Plant Care, and Pruning Services is coming soon."
            cartCount={cartCount}
            apiStatus={apiStatus}
          />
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
      <Route
        path="/cart"
        element={
          <PlaceholderPage
            title="Your Shopping Cart"
            description={`You currently have ${cartCount} preview item(s) selected. Full cart and checkout functionality will be implemented in a future phase.`}
            cartCount={cartCount}
            apiStatus={apiStatus}
          />
        }
      />
    </Routes>
  );
}

export default AppRoutes;
