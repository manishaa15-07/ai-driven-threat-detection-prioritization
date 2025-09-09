import React from 'react';

function UploadZone({ dragOver, setDragOver, onDrop, onBrowse }) {
    return (
        <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={`rounded-lg border-2 border-dashed ${dragOver ? 'border-slate-900 bg-slate-50' : 'border-slate-300'} p-8 bg-white`}
        >
            <div className="flex flex-col items-center justify-center text-center gap-2">
                <div className="text-slate-700 font-medium">Drag & drop your CSV/JSON here</div>
                <div className="text-xs text-slate-500">or</div>
                <button onClick={onBrowse} className="inline-flex items-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Browse files</button>
                <p className="text-xs text-slate-500">We support structured logs, behavioral telemetry, and threat intel feeds</p>
            </div>
        </div>
    );
}

export default UploadZone;

