import React from 'react';

function Explainability() {
    return (
        <div className="rounded-lg bg-white border border-slate-200 p-4">
            <h3 className="text-sm font-semibold">Explainability</h3>
            <p className="text-xs text-slate-500">Show top contributing features per alert.</p>
            <ul className="mt-3 text-xs text-slate-600 list-disc pl-5 space-y-1">
                <li>Severity weight</li>
                <li>Failed login bursts</li>
                <li>Outbound traffic anomalies</li>
            </ul>
        </div>
    );
}

export default Explainability;

