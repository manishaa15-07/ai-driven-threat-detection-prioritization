import React from 'react';

function LoadingSpinner({ message = "Loading..." }) {
    return (
        <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-md border border-slate-200">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-lg font-semibold text-slate-700">{message}</p>
            <p className="text-sm text-slate-500">Please wait while we process your request.</p>
        </div>
    );
}

export default LoadingSpinner;



