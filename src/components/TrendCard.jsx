import React from 'react';

function TrendCard() {
    return (
        <div className="rounded-lg bg-white border border-slate-200 p-4 lg:col-span-2">
            <h3 className="text-sm font-semibold">Trend</h3>
            <p className="text-xs text-slate-500">Hook up Chart.js or Recharts here.</p>
            <div className="mt-4 h-40 rounded border border-dashed border-slate-300" />
        </div>
    );
}

export default TrendCard;

