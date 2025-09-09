import React, { useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Metrics from '../components/Metrics';
import AlertsTable from '../components/AlertsTable';
import TrendCard from '../components/TrendCard';
import Explainability from '../components/Explainability';
import { useData } from '../context/DataContext';

function Dashboard() {
    // Mock alerts data (risk is numeric for metric calculation)
    const mockAlerts = [
        {
            id: 1,
            title: "Suspicious Login Attempt",
            risk: 90,
            timestamp: "2025-09-09 12:34 PM",
            source: "Firewall",
            asset: "User: johndoe@example.com",
            description: "Multiple failed login attempts detected from foreign IP."
        },
        {
            id: 2,
            title: "Malware Detected",
            risk: 50,
            timestamp: "2025-09-09 11:15 AM",
            source: "Endpoint Security",
            asset: "Host: PC-1234",
            description: "Potential malware file detected in downloads folder."
        }
    ];

    // Local state for alerts (you can later replace with API data)
    const [alerts, setAlerts] = useState(mockAlerts);

    // Columns from context (optional, can be empty array)
    const { columns } = useData();

    // Metrics calculation
    const metrics = useMemo(() => {
        if (!alerts || alerts.length === 0) {
            return { total: 0, high: 0, avg: 0 };
        }
        const total = alerts.length;
        const high = alerts.filter((a) => a.risk >= 70).length;
        const avg = Math.round(alerts.reduce((acc, a) => acc + a.risk, 0) / total);
        return { total, high, avg };
    }, [alerts]);

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="flex min-h-screen">
                {/* <Sidebar /> */}
                <main className="flex-1">
                    <Navbar onUploadClick={() => { }} />
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                        <Metrics
                            total={metrics.total}
                            high={metrics.high}
                            avg={metrics.avg}
                            lastUpdated={alerts && alerts.length ? new Date().toLocaleTimeString() : '-'}
                        />
                        <AlertsTable alerts={alerts || []} columns={columns || []} />
                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <TrendCard />
                            <Explainability />
                        </section>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Dashboard;
