function AnalyticsStatCard({ label, value, subtitle, icon: Icon, badge }) {
  return (
    <div className="bg-white border border-sage/35 rounded-xl p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
            {label}
          </p>
          <p className="text-2xl font-bold text-forest mt-1.5">{value}</p>
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-cream border border-sage/35 flex items-center justify-center text-forest shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || badge) && (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-sage/20">
          {subtitle && <p className="text-xs text-ink/65">{subtitle}</p>}
          {badge && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-cream border border-sage/40 text-forest shrink-0">
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default AnalyticsStatCard;
