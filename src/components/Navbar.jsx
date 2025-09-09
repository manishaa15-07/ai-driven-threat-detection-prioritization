import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ onUploadClick }) {
    const { pathname } = useLocation();
    const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5001';

    const testBackend = async () => {
        try {
            const res = await fetch(`${backendUrl}/health`);
            const data = await res.json();
            alert(`Backend: ${data.status} (${data.service})`);
        } catch (err) {
            console.error(err);
            alert('Backend not reachable');
        }
    };
    return (
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold">{pathname === '/upload' ? 'Upload Data' : 'Threat Overview'}</h2>
                    <p className="text-xs text-slate-500">{pathname === '/upload' ? 'Upload CSV/JSON security data' : 'Upload logs or behavioral data to begin'}</p>
                </div>
                <nav className="flex items-center gap-2 text-sm">
                    <Link to="/dashboard" className={`px-3 py-2 rounded-md ${pathname === '/dashboard' ? 'bg-slate-900 text-white' : 'text-slate-700 border border-slate-300 hover:bg-slate-50'}`}>Dashboard</Link>
                    <Link to="/upload" className={`px-3 py-2 rounded-md ${pathname === '/upload' ? 'bg-slate-900 text-white' : 'text-slate-700 border border-slate-300 hover:bg-slate-50'}`}>Upload</Link>
                    <button onClick={testBackend} className="px-3 py-2 rounded-md text-slate-700 border border-slate-300 hover:bg-slate-50">Test Backend</button>
                    {pathname === '/upload' && (
                        <button onClick={onUploadClick} className="inline-flex items-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 active:bg-slate-900">Choose File</button>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default Navbar;

