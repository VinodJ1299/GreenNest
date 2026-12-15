function StatCard({ label, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-white border border-sage/35 rounded-xl p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          {label}
        </p>
        <p className="text-2xl sm:text-3xl font-bold text-forest mt-1.5 font-['Plus_Jakarta_Sans',sans-serif]">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-ink/65 mt-1 truncate">{subtitle}</p>
        )}
      </div>

      {Icon && (
        <div className="w-10 h-10 rounded-lg bg-cream border border-sage/40 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-leaf" />
        </div>
      )}
    </div>
  );
}

export default StatCard;
