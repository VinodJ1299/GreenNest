import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Search, ShoppingBag, Menu, X, LogOut, User, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getDashboardPathForUser } from '../routes/ProtectedRoute';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Plants', to: '/shop?category=indoor-plants' },
  { label: 'Gardening Services', to: '/services' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

function Navbar({ cartCount: propCartCount = 0 }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount: persistentCartCount, isCustomer } = useCart();
  const navigate = useNavigate();

  const cartCount = isCustomer ? persistentCartCount : propCartCount;

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-sage/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label="GreenNest Home"
          >
            <span className="w-9 h-9 rounded-lg bg-forest text-white flex items-center justify-center transition-colors group-hover:bg-leaf">
              <Sprout className="w-5 h-5" />
            </span>
            <span className="text-xl font-bold tracking-tight text-forest font-['Fraunces',Georgia,serif]">
              GreenNest
            </span>
          </Link>

          {/* Center: Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-ink/80 hover:text-forest transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-0.5 after:bg-leaf after:transition-all hover:after:w-full"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Search, Cart, Auth */}
          <div className="hidden md:flex items-center gap-3">
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="flex items-center">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search plants, tools..."
                  aria-label="Search GreenNest"
                  autoFocus
                  className="w-44 lg:w-52 px-3 py-1.5 text-sm rounded-l-md border border-sage/60 bg-cream/60 text-ink placeholder:text-ink/50 focus:outline-none focus:border-forest"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="px-2.5 py-1.5 rounded-r-md bg-forest text-white hover:bg-leaf transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open search"
                className="p-2 rounded-md text-ink/80 hover:text-forest hover:bg-cream transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            )}

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative p-2 rounded-md text-ink/80 hover:text-forest hover:bg-cream transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-leaf text-white text-[11px] font-semibold flex items-center justify-center">
                {cartCount}
              </span>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2 ml-1">
                <Link
                  to={getDashboardPathForUser(user)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cream border border-sage/40 text-xs font-semibold text-forest hover:border-leaf transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-leaf" />
                  <span>{user?.name?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-forest hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="ml-1 px-4 py-2 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors whitespace-nowrap"
              >
                Login / Sign Up
              </Link>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative p-2 rounded-md text-ink/80 hover:text-forest"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-leaf text-white text-[11px] font-semibold flex items-center justify-center">
                {cartCount}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-md text-forest hover:bg-cream transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-sage/30 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plants, pots, tools..."
              aria-label="Search GreenNest"
              className="flex-1 px-3 py-2 text-sm rounded-l-md border border-sage/60 bg-cream/50 text-ink focus:outline-none focus:border-forest"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="px-3 py-2 rounded-r-md bg-forest text-white"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md text-sm font-medium text-ink/85 hover:bg-cream hover:text-forest transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-2 border-t border-sage/25">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to={getDashboardPathForUser(user)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md bg-cream border border-sage/40 text-sm font-medium text-forest"
                >
                  <User className="w-4 h-4 text-leaf" />
                  <span>My Dashboard ({user?.name})</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-forest text-forest text-sm font-medium hover:bg-forest hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
              >
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;

