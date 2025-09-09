import React from 'react';

function RiskBadge({ value }) {
    const color = value >= 85 ? 'bg-red-600' : value >= 70 ? 'bg-orange-500' : value >= 40 ? 'bg-yellow-400 text-black' : 'bg-green-500';
    return (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold text-white ${color}`}>
            {value}
        </span>
    );
}

function AlertsTable({ alerts, columns }) {
    const orderedCols = ['id', 'risk', ...columns.filter((c) => c !== 'id' && c !== 'risk')];
    return (
        <section className="rounded-lg bg-white border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-semibold">Alerts</h3>
                    <p className="text-xs text-slate-500">Risk-based prioritization with simple heuristics</p>
                </div>
            </div>
            <div className="overflow-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            {orderedCols.map((col) => (
                                <th key={col} className="px-4 py-2 font-medium text-slate-600 whitespace-nowrap">{col}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {alerts.length === 0 && (
                            <tr>
                                <td className="px-4 py-6 text-slate-500" colSpan={columns.length || 4}>No data yet. Upload a CSV or JSON file.</td>
                            </tr>
                        )}
                        {alerts.map((row) => (
                            <tr key={row.id} className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50/60">
                                {orderedCols.map((col) => (
                                    <td key={col} className="px-4 py-2 align-top max-w-[28rem] whitespace-nowrap">
                                        {col === 'risk' ? (
                                            <RiskBadge value={row.risk} />
                                        ) : (
                                            <span className="text-slate-700 truncate inline-block max-w-[28rem]" title={String(row[col] ?? '')}>{String(row[col] ?? '')}</span>
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default AlertsTable;

