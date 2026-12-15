function DashboardTable({
  columns,
  data,
  emptyTitle = 'No records found',
  emptyDescription = 'Data will appear here once available.',
  emptyAction,
}) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white border border-sage/35 rounded-xl p-8 text-center space-y-2">
        <p className="text-sm font-semibold text-forest">{emptyTitle}</p>
        <p className="text-xs sm:text-sm text-ink/65 max-w-md mx-auto">
          {emptyDescription}
        </p>
        {emptyAction && <div className="pt-2">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="bg-white border border-sage/35 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/30 bg-cream/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-forest whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/20 text-sm">
            {data.map((row, index) => (
              <tr
                key={row._id || row.id || index}
                className="hover:bg-cream/35 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-ink/85 whitespace-nowrap"
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DashboardTable;
