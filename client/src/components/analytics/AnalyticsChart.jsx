import { useState } from 'react';
import { BarChart3 } from 'lucide-react';

/**
 * Responsive, zero-dependency chart component supporting:
 * - "bar": vertical column chart (with optional secondary series)
 * - "line": SVG line chart with data points and hover tooltips
 * - "horizontal": horizontal proportion bars for category/status breakdowns
 */
function AnalyticsChart({
  title,
  subtitle,
  type = 'bar',
  data = [],
  primaryLabel = 'Value',
  secondaryLabel = '',
  valueFormatter = (v) => String(v),
  emptyMessage = 'No data available for the selected reporting period.',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="border border-sage/30 rounded-xl p-5 bg-cream/35 flex flex-col items-center justify-center text-center min-h-[220px] gap-2">
        <BarChart3 className="w-6 h-6 text-leaf/60" />
        <p className="text-sm font-semibold text-forest">{title}</p>
        <p className="text-xs text-ink/65 max-w-xs">{emptyMessage}</p>
      </div>
    );
  }

  const maxPrimary = Math.max(...data.map((d) => Number(d.value) || 0), 1);
  const maxSecondary = secondaryLabel
    ? Math.max(...data.map((d) => Number(d.secondaryValue) || 0), 1)
    : 0;
  const maxVal = Math.max(maxPrimary, maxSecondary, 1);

  if (type === 'horizontal') {
    const totalSum = data.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
    return (
      <div className="border border-sage/30 rounded-xl p-5 bg-white space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-forest">{title}</h4>
            {subtitle && <p className="text-xs text-ink/65 mt-0.5">{subtitle}</p>}
          </div>
          {primaryLabel && (
            <span className="text-[11px] font-medium text-ink/60">{primaryLabel}</span>
          )}
        </div>

        <div className="space-y-3">
          {data.map((item) => {
            const val = Number(item.value) || 0;
            const pct = totalSum > 0 ? Math.round((val / totalSum) * 100) : 0;
            const barWidth = maxVal > 0 ? Math.round((val / maxVal) * 100) : 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{item.label}</span>
                  <span className="font-semibold text-forest">
                    {valueFormatter(val)} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-cream overflow-hidden border border-sage/20">
                  <div
                    className="h-full rounded-full bg-forest transition-all"
                    style={{ width: `${Math.max(barWidth, val > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'line') {
    const width = 560;
    const height = 180;
    const padX = 28;
    const padY = 20;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const points = data.map((d, i) => {
      const x =
        data.length === 1
          ? padX + innerW / 2
          : padX + (i / (data.length - 1)) * innerW;
      const y = padY + innerH - ((Number(d.value) || 0) / maxVal) * innerH;
      return { x, y, ...d };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <div className="border border-sage/30 rounded-xl p-5 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-forest">{title}</h4>
            {subtitle && <p className="text-xs text-ink/65 mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3 text-xs text-ink/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-forest" />
              {primaryLabel}
            </span>
          </div>
        </div>

        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-44 overflow-visible"
            role="img"
            aria-label={title}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = padY + innerH - ratio * innerH;
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="#A8BFA0"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                />
              );
            })}

            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="#173D2C"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polyline}
              />
            )}

            {points.map((p, idx) => (
              <g
                key={p.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hoveredIdx === idx ? 6 : 4.5}
                  fill={hoveredIdx === idx ? '#4F8A52' : '#173D2C'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={p.x}
                  y={height - 2}
                  textAnchor="middle"
                  className="fill-ink/60 text-[10px]"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>

          {hoveredIdx !== null && points[hoveredIdx] && (
            <div className="mt-2 px-3 py-1.5 rounded-md bg-cream border border-sage/40 text-xs text-forest flex items-center justify-between">
              <span className="font-medium">{points[hoveredIdx].label}</span>
              <span className="font-bold">
                {primaryLabel}: {valueFormatter(points[hoveredIdx].value)}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default: vertical bar chart
  return (
    <div className="border border-sage/30 rounded-xl p-5 bg-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-forest">{title}</h4>
          {subtitle && <p className="text-xs text-ink/65 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3 text-xs text-ink/70">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-forest" />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-leaf" />
              {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      <div className="h-44 flex items-end gap-2 sm:gap-3 pt-4 border-b border-sage/30 pb-1">
        {data.map((d, idx) => {
          const val = Number(d.value) || 0;
          const secVal = Number(d.secondaryValue) || 0;
          const primaryPct = Math.round((val / maxVal) * 100);
          const secPct = secondaryLabel ? Math.round((secVal / maxVal) * 100) : 0;

          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-1 cursor-pointer group"
            >
              <div className="w-full h-full flex items-end justify-center gap-1">
                <div
                  className="w-full max-w-[26px] rounded-t bg-forest group-hover:bg-leaf transition-colors"
                  style={{ height: `${Math.max(primaryPct, val > 0 ? 4 : 0)}%` }}
                  title={`${d.label} - ${primaryLabel}: ${valueFormatter(val)}`}
                />
                {secondaryLabel && (
                  <div
                    className="w-full max-w-[26px] rounded-t bg-sage group-hover:bg-leaf/80 transition-colors"
                    style={{ height: `${Math.max(secPct, secVal > 0 ? 4 : 0)}%` }}
                    title={`${d.label} - ${secondaryLabel}: ${valueFormatter(secVal)}`}
                  />
                )}
              </div>
              <span className="text-[10px] text-ink/65 truncate max-w-full">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>

      {hoveredIdx !== null && data[hoveredIdx] ? (
        <div className="px-3 py-1.5 rounded-md bg-cream border border-sage/40 text-xs text-forest flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">{data[hoveredIdx].label}</span>
          <div className="flex items-center gap-3">
            <span>
              {primaryLabel}: <strong>{valueFormatter(data[hoveredIdx].value)}</strong>
            </span>
            {secondaryLabel && (
              <span>
                {secondaryLabel}:{' '}
                <strong>{valueFormatter(data[hoveredIdx].secondaryValue || 0)}</strong>
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-ink/55">
          Hover over any bar to inspect exact period totals.
        </p>
      )}
    </div>
  );
}

export default AnalyticsChart;
