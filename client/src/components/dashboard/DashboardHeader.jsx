import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function DashboardHeader({ title, subtitle, onOpenMobileMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-sage/35 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-md text-forest hover:bg-cream transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-semibold text-forest truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-ink/60 truncate hidden sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-cream border border-sage/40">
          <User className="w-3.5 h-3.5 text-leaf" />
          <span className="text-xs font-semibold text-forest">
            {user?.name}
          </span>
          <span className="text-[11px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white text-leaf border border-sage/30 font-semibold">
            {user?.role}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-forest/25 text-xs sm:text-sm font-medium text-forest hover:bg-forest hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;
