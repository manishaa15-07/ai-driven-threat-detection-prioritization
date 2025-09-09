import React from 'react';

function Sidebar() {
    return (
        <aside className="hidden md:flex w-64 flex-col border-r border-slate-200 bg-white">
            <div className="px-6 py-5 border-b border-slate-200">
                <h1 className="text-lg font-bold tracking-tight">AI-Driven Threat Detection</h1>
                <p className="text-xs text-slate-500">Detection • Prioritization • Explainability</p>
            </div>
            <nav className="p-4 space-y-2 text-sm">
                <div className="text-slate-700 font-medium">Dashboard</div>
                {/* <div className="text-slate-500">Uploads</div>
                <div className="text-slate-500">Models</div>
                <div className="text-slate-500">Settings</div> */}
            </nav>
        </aside>
    );
}

export default Sidebar;

