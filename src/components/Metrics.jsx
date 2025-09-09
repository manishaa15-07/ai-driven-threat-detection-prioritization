import React from 'react';

function MetricCard({ label, value }) {
    return (
        <div className="rounded-lg bg-white p-4 border border-slate-200">
            <div className="text-xs text-slate-500">{label}</div>
            <div className="mt-1 text-2xl font-semibold">{value}</div>
        </div>
    );
}

function Metrics({ total, high, avg, lastUpdated }) {
    return (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Total Alerts" value={total} />
            <MetricCard label="High Risk (≥ 70)" value={high} />
            <MetricCard label="Average Risk" value={avg} />
            <MetricCard label="Last Updated" value={lastUpdated} />
        </section>
    );
}

export default Metrics;

