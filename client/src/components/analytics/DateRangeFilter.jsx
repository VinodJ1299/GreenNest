import { useState } from 'react';
import { Calendar } from 'lucide-react';

const PRESETS = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
  { id: 'year', label: 'This year', days: null },
  { id: 'custom', label: 'Custom range', days: null },
];

function toDateStr(date) {
  return date.toISOString().slice(0, 10);
}

function getPresetDates(presetId) {
  const end = new Date();
  const endStr = toDateStr(end);

  if (presetId === 'year') {
    const startStr = `${end.getUTCFullYear()}-01-01`;
    return { startDate: startStr, endDate: endStr };
  }

  const preset = PRESETS.find((p) => p.id === presetId);
  const days = preset?.days || 30;
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return { startDate: toDateStr(start), endDate: endStr };
}

function DateRangeFilter({ activePreset, dateRange, onApply }) {
  const [customStart, setCustomStart] = useState(dateRange.startDate || '');
  const [customEnd, setCustomEnd] = useState(dateRange.endDate || '');
  const [validationError, setValidationError] = useState('');

  const handlePresetClick = (presetId) => {
    setValidationError('');
    if (presetId === 'custom') {
      onApply('custom', {
        startDate: customStart || dateRange.startDate,
        endDate: customEnd || dateRange.endDate,
      });
      return;
    }
    const nextRange = getPresetDates(presetId);
    setCustomStart(nextRange.startDate);
    setCustomEnd(nextRange.endDate);
    onApply(presetId, nextRange);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    setValidationError('');
    if (!customStart || !customEnd) {
      setValidationError('Please select both a start date and an end date.');
      return;
    }
    if (customStart > customEnd) {
      setValidationError('End date cannot be earlier than start date.');
      return;
    }
    onApply('custom', { startDate: customStart, endDate: customEnd });
  };

  return (
    <div className="bg-white border border-sage/35 rounded-xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest">
          <Calendar className="w-4 h-4 text-leaf" />
          <span>Reporting Period:</span>
          <span className="font-normal text-ink/75">
            {dateRange.startDate} to {dateRange.endDate}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activePreset === preset.id
                  ? 'bg-forest text-white'
                  : 'bg-cream border border-sage/40 text-forest hover:bg-sage/20'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {activePreset === 'custom' && (
        <form
          onSubmit={handleCustomSubmit}
          className="flex flex-wrap items-end gap-3 pt-2 border-t border-sage/20"
        >
          <div>
            <label className="block text-[11px] font-medium text-ink/70 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-3 py-1.5 rounded-md border border-sage/60 text-xs text-forest bg-white focus:outline-none focus:border-forest"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-ink/70 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-3 py-1.5 rounded-md border border-sage/60 text-xs text-forest bg-white focus:outline-none focus:border-forest"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-md bg-forest text-white text-xs font-medium hover:bg-leaf transition-colors"
          >
            Apply Range
          </button>
          {validationError && (
            <p className="text-xs text-red-700 w-full sm:w-auto">
              {validationError}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

export default DateRangeFilter;
