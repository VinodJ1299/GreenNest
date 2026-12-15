import { Link } from 'react-router-dom';
import { Sprout, ArrowLeft, X } from 'lucide-react';

function DashboardSidebar({
  navItems,
  activeTab,
  onTabChange,
  roleLabel,
  mobileOpen,
  onCloseMobile,
}) {
  const sidebarContent = (
    <div className="h-full flex flex-col bg-forest text-cream">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-white/15 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-leaf text-white flex items-center justify-center">
            <Sprout className="w-4 h-4" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white font-['Fraunces',Georgia,serif]">
            GreenNest
          </span>
        </Link>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-md text-cream/80 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Pill */}
      <div className="px-5 py-4 border-b border-white/10">
        <span className="text-[11px] uppercase tracking-widest text-sage font-semibold block">
          Workspace
        </span>
        <span className="text-sm font-semibold text-white mt-0.5 block">
          {roleLabel}
        </span>
      </div>

      {/* Navigation Items */}
      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        aria-label="Dashboard Navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                onCloseMobile?.();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                isActive
                  ? 'bg-leaf text-white'
                  : 'text-cream/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Back to Storefront */}
      <div className="p-4 border-t border-white/15">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-cream/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-sage/30">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-full h-full z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

export default DashboardSidebar;
