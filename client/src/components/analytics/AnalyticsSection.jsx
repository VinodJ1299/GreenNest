function AnalyticsSection({ title, description, badge, children }) {
  return (
    <section className="bg-white border border-sage/35 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage/20 pb-3.5">
        <div>
          <h3 className="text-lg font-semibold text-forest">{title}</h3>
          {description && (
            <p className="text-xs text-ink/65 mt-0.5">{description}</p>
          )}
        </div>
        {badge && (
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-medium bg-cream border border-sage/40 text-forest">
            {badge}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

export default AnalyticsSection;
