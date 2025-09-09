// src/components/AlertCard.jsx
import React, { useMemo, useState } from "react";

const riskBadgeClasses = (risk) => {
    if (risk >= 85) return "bg-red-600 text-white";
    if (risk >= 70) return "bg-orange-500 text-white";
    if (risk >= 40) return "bg-yellow-300 text-black";
    return "bg-green-500 text-white";
};

const Pill = ({ children, className = "" }) => (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${className}`}>{children}</span>
);

// Enhanced alert card
// Supports either a single alert via `alert` or a collection via `alerts`
const AlertCard = ({ alert, alerts = [], columns = [] }) => {
    const [showPreview, setShowPreview] = useState(false);

    // Normalize to a list for unified rendering
    const alertList = useMemo(() => {
        if (alert) return [alert];
        if (Array.isArray(alerts)) return alerts;
        return [];
    }, [alert, alerts]);

    const summary = useMemo(() => {
        if (!alertList.length) return { total: 0, high: 0, medium: 0, low: 0, avg: 0 };
        const total = alertList.length;
        const high = alertList.filter((a) => a.risk >= 70).length;
        const medium = alertList.filter((a) => a.risk >= 40 && a.risk < 70).length;
        const low = alertList.filter((a) => a.risk < 40).length;
        const avg = Math.round(alertList.reduce((acc, a) => acc + (Number(a.risk) || 0), 0) / total);
        return { total, high, medium, low, avg };
    }, [alertList]);

    const topSources = useMemo(() => {
        const counts = {};
        alertList.forEach((a) => {
            const key = a.source || "Unknown";
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
    }, [alertList]);

    const topAssets = useMemo(() => {
        const counts = {};
        alertList.forEach((a) => {
            const key = a.asset || "Unknown";
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
    }, [alertList]);

    if (!alertList.length) return null;

    return (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-700 px-4 sm:px-6 py-4 text-white flex items-center justify-between">
                <div>
                    <h3 className="text-base sm:text-lg font-semibold tracking-tight">Uploaded Threat Summary</h3>
                    <p className="text-xs text-slate-300">Consolidated view of all uploaded alerts</p>
                </div>
                <Pill className={`ml-2 ${riskBadgeClasses(summary.avg)}`}>Avg Risk {summary.avg}</Pill>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 space-y-6">
                {/* Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-[10px] uppercase text-slate-500">Total Alerts</div>
                        <div className="text-xl font-semibold">{summary.total}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-[10px] uppercase text-slate-500">High</div>
                        <div className="text-xl font-semibold">{summary.high}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-[10px] uppercase text-slate-500">Medium</div>
                        <div className="text-xl font-semibold">{summary.medium}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-[10px] uppercase text-slate-500">Low</div>
                        <div className="text-xl font-semibold">{summary.low}</div>
                    </div>
                </div>

                {/* Top lists */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-slate-200 p-4">
                        <div className="text-xs font-semibold mb-2">Top Sources</div>
                        {topSources.length === 0 && <div className="text-xs text-slate-500">No data</div>}
                        <ul className="space-y-1">
                            {topSources.map(([src, count]) => (
                                <li key={src} className="flex items-center justify-between text-sm">
                                    <span className="text-slate-700 truncate pr-2" title={src}>{src}</span>
                                    <span className="text-slate-500">{count}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                        <div className="text-xs font-semibold mb-2">Top Assets</div>
                        {topAssets.length === 0 && <div className="text-xs text-slate-500">No data</div>}
                        <ul className="space-y-1">
                            {topAssets.map(([asset, count]) => (
                                <li key={asset} className="flex items-center justify-between text-sm">
                                    <span className="text-slate-700 truncate pr-2" title={asset}>{asset}</span>
                                    <span className="text-slate-500">{count}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Recent items preview */}
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <div className="text-xs font-semibold">Recent Alerts</div>
                        <button className="text-xs text-slate-600 hover:text-slate-900" onClick={() => setShowPreview((v) => !v)}>
                            {showPreview ? 'Hide' : 'Show'} preview
                        </button>
                    </div>
                    {showPreview && (
                        <div className="overflow-auto">
                            <table className="min-w-full text-left text-xs">
                                <thead className="bg-white">
                                    <tr>
                                        {['id', 'title', 'risk', 'timestamp', 'source', 'asset'].map((col) => (
                                            <th key={col} className="px-3 py-2 font-medium text-slate-600 whitespace-nowrap">{col}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {alertList.slice(0, 10).map((a) => (
                                        <tr key={a.id} className="border-t border-slate-100">
                                            <td className="px-3 py-2">{a.id}</td>
                                            <td className="px-3 py-2 max-w-[20rem] truncate" title={a.title}>{a.title}</td>
                                            <td className="px-3 py-2">
                                                <Pill className={riskBadgeClasses(Number(a.risk) || 0)}>{a.risk}</Pill>
                                            </td>
                                            <td className="px-3 py-2">{a.timestamp}</td>
                                            <td className="px-3 py-2">{a.source || '—'}</td>
                                            <td className="px-3 py-2">{a.asset || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AlertCard;
