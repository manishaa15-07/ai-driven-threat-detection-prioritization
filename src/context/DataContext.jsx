import React, { createContext, useContext, useMemo, useState } from 'react';

const DataContext = createContext(null);

export function DataProvider({ children }) {
    const [alerts, setAlerts] = useState([]);
    const [columns, setColumns] = useState([]);

    const value = useMemo(() => ({ alerts, setAlerts, columns, setColumns }), [alerts, columns]);
    return (
        <DataContext.Provider value={value}>{children}</DataContext.Provider>
    );
}

export function useData() {
    const ctx = useContext(DataContext);
    if (!ctx) throw new Error('useData must be used within DataProvider');
    return ctx;
}


