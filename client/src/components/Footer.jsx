import { Link } from 'react-router-dom';
import { Sprout, Mail } from 'lucide-react';

function Footer({ apiStatus }) {
  return (
    <footer className="bg-forest text-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-leaf text-white flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </span>
              <span className="text-xl font-bold tracking-tight text-white font-['Fraunces',Georgia,serif]">
                GreenNest
              </span>
            </Link>

            <p className="text-xs uppercase tracking-widest text-sage font-medium">
              Grow Naturally. Live Beautifully.
            </p>

            <p className="text-sm text-cream/80 max-w-sm leading-relaxed">
              An online nursery and gardening services platform connecting
              homes with healthy plants, essential tools, and trusted garden
              care.
            </p>

            {/* Social Media Icons */}
            <div className="flex items-center gap-3 pt-1">
              <Link
                to="/contact"
                aria-label="GreenNest Instagram (coming soon)"
                className="w-9 h-9 rounded-md bg-white/10 hover:bg-leaf text-cream flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </Link>
              <Link
                to="/contact"
                aria-label="GreenNest Facebook (coming soon)"
                className="w-9 h-9 rounded-md bg-white/10 hover:bg-leaf text-cream flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </Link>
              <Link
                to="/contact"
                aria-label="GreenNest YouTube (coming soon)"
                className="w-9 h-9 rounded-md bg-white/10 hover:bg-leaf text-cream flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3v6Z" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4 font-sans">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-cream/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-white transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="hover:text-white transition-colors"
                >
                  Gardening Services
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Shopping Categories */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4 font-sans">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-cream/80">
              <li>
                <Link
                  to="/shop?category=indoor-plants"
                  className="hover:text-white transition-colors"
                >
                  Indoor Plants
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=outdoor-plants"
                  className="hover:text-white transition-colors"
                >
                  Outdoor Plants
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=flowering-plants"
                  className="hover:text-white transition-colors"
                >
                  Flowering Plants
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=seeds"
                  className="hover:text-white transition-colors"
                >
                  Seeds
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=pots-planters"
                  className="hover:text-white transition-colors"
                >
                  Pots &amp; Planters
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=gardening-tools"
                  className="hover:text-white transition-colors"
                >
                  Gardening Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Services & Contact */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4 font-sans">
                Services
              </h3>
              <ul className="space-y-2.5 text-sm text-cream/80">
                <li>
                  <Link
                    to="/services?service=home-gardening"
                    className="hover:text-white transition-colors"
                  >
                    Home Gardening
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?service=lawn-maintenance"
                    className="hover:text-white transition-colors"
                  >
                    Lawn Maintenance
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?service=plant-care"
                    className="hover:text-white transition-colors"
                  >
                    Plant Care
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?service=pruning-services"
                    className="hover:text-white transition-colors"
                  >
                    Pruning Services
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-2.5 font-sans">
                Contact
              </h3>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-sm text-cream/80 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-sage" />
                <span>Reach us via Contact page</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/70">
          <p>&copy; 2026 GreenNest. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                apiStatus === 'connected'
                  ? 'bg-emerald-400'
                  : apiStatus === 'offline'
                  ? 'bg-amber-400'
                  : 'bg-sage/60'
              }`}
            />
            <span>
              Backend API:{' '}
              {apiStatus === 'connected'
                ? 'Connected'
                : apiStatus === 'offline'
                ? 'Offline'
                : 'Checking...'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
