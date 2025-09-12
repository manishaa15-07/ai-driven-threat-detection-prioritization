import React, { useMemo, useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Metrics from '../components/Metrics';
import AlertCard from '../components/AlertCard';
import TrendCard from '../components/TrendCard';
import Explainability from '../components/Explainability';
import LoadingSpinner from '../components/LoadingSpinner';
import ThreatChart from '../components/ThreatChart';
import api from '../services/api';

function Dashboard() {
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastRefresh, setLastRefresh] = useState(null);

    // Fetch dashboard data from MongoDB
    const fetchDashboardData = async (retryCount = 0) => {
        try {
            console.log('🔄 Fetching dashboard data...');
            setIsLoading(true);
            const data = await api.getDashboardData();
            console.log('✅ Dashboard data received:', data);
            setDashboardData(data);
            setError(null);
            setLastRefresh(new Date());
        } catch (err) {
            console.error('❌ Failed to fetch dashboard data:', err);
            const errorMessage = err.response?.data?.error || err.message || 'Unknown error';
            setError(errorMessage);

            // Retry once if it's a network error
            if (retryCount === 0 && (errorMessage.includes('Network Error') || errorMessage.includes('500'))) {
                console.log('🔄 Retrying dashboard data fetch...');
                setTimeout(() => fetchDashboardData(1), 2000);
                return;
            }

            // Fallback to mock data if API fails
            console.log('⚠️ Using fallback data');
            setDashboardData({
                summary: {
                    total_analyses: 0,
                    total_alerts: 0,
                    critical_alerts: 0,
                    high_alerts: 0,
                    malicious_alerts: 0
                },
                recent_analyses: [],
                recent_alerts: []
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();

        // Refresh data every 30 seconds
        const interval = setInterval(() => fetchDashboardData(), 30000);
        return () => clearInterval(interval);
    }, []);

    // Convert MongoDB alerts to the format expected by components
    const alerts = useMemo(() => {
        if (!dashboardData?.recent_alerts) return [];

        return dashboardData.recent_alerts.map(alert => ({
            id: alert.record_id || alert._id,
            title: `${alert.prediction} - ${alert.attack_type}`,
            risk: Number(alert.risk_score) || 0,
            timestamp: new Date(alert.created_at).toLocaleString(),
            source: alert.attack_type,
            asset: alert.priority_level,
            description: alert.explanation,
            prediction: alert.prediction,
            attack_type: alert.attack_type,
            priority_level: alert.priority_level
        }));
    }, [dashboardData]);

    // Default columns for alerts
    const columns = ['id', 'risk', 'title', 'timestamp', 'source', 'asset', 'prediction', 'attack_type', 'priority_level'];

    // Chart data preparation
    const chartData = useMemo(() => {
        if (!alerts || alerts.length === 0) {
            return {
                threatTypes: [],
                priorityLevels: [],
                riskDistribution: []
            };
        }

        // Threat types chart
        const threatTypeCount = alerts.reduce((acc, alert) => {
            const type = alert.attack_type || 'Unknown';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {});

        const threatTypes = Object.entries(threatTypeCount).map(([type, count]) => ({
            label: type,
            value: count,
            color: type === 'Normal' ? 'bg-gradient-to-r from-green-400 to-green-500' :
                type === 'DoS' ? 'bg-gradient-to-r from-red-400 to-red-500' :
                    type === 'Exploits' ? 'bg-gradient-to-r from-orange-400 to-orange-500' :
                        type === 'U2R' ? 'bg-gradient-to-r from-purple-400 to-purple-500' :
                            type === 'R2L' ? 'bg-gradient-to-r from-pink-400 to-pink-500' :
                                type === 'Probe' ? 'bg-gradient-to-r from-indigo-400 to-indigo-500' :
                                    'bg-gradient-to-r from-blue-400 to-blue-500'
        }));

        // Priority levels chart
        const priorityCount = alerts.reduce((acc, alert) => {
            const priority = alert.priority_level || 'Unknown';
            acc[priority] = (acc[priority] || 0) + 1;
            return acc;
        }, {});

        const priorityLevels = Object.entries(priorityCount).map(([priority, count]) => ({
            label: priority,
            value: count,
            color: priority.includes('CRITICAL') ? 'bg-gradient-to-r from-red-500 to-red-600' :
                priority.includes('HIGH') ? 'bg-gradient-to-r from-orange-500 to-orange-600' :
                    priority.includes('MEDIUM') ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                        'bg-gradient-to-r from-green-500 to-green-600'
        }));

        // Risk distribution
        const riskRanges = [
            { label: '0-20%', min: 0, max: 20, color: '#10B981' },
            { label: '21-40%', min: 21, max: 40, color: '#3B82F6' },
            { label: '41-60%', min: 41, max: 60, color: '#F59E0B' },
            { label: '61-80%', min: 61, max: 80, color: '#EF4444' },
            { label: '81-100%', min: 81, max: 100, color: '#DC2626' }
        ];

        const riskDistribution = riskRanges.map(range => ({
            label: range.label,
            value: alerts.filter(alert => alert.risk >= range.min && alert.risk <= range.max).length,
            color: range.label === '0-20%' ? 'bg-gradient-to-r from-green-400 to-green-500' :
                range.label === '21-40%' ? 'bg-gradient-to-r from-blue-400 to-blue-500' :
                    range.label === '41-60%' ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                        range.label === '61-80%' ? 'bg-gradient-to-r from-orange-400 to-orange-500' :
                            'bg-gradient-to-r from-red-400 to-red-500'
        }));

        return { threatTypes, priorityLevels, riskDistribution };
    }, [alerts]);

    // Metrics calculation using MongoDB data
    const metrics = useMemo(() => {
        if (dashboardData?.summary) {
            return {
                total: dashboardData.summary.total_alerts,
                high: dashboardData.summary.critical_alerts + dashboardData.summary.high_alerts,
                critical: dashboardData.summary.critical_alerts,
                malicious: dashboardData.summary.malicious_alerts,
                avg: dashboardData.summary.total_alerts > 0 ?
                    Math.round((dashboardData.summary.critical_alerts + dashboardData.summary.high_alerts) * 100 / dashboardData.summary.total_alerts) : 0
            };
        }

        // Fallback to alerts-based calculation
        if (!alerts || alerts.length === 0) {
            return { total: 0, high: 0, critical: 0, malicious: 0, avg: 0 };
        }
        const total = alerts.length;
        const high = alerts.filter((a) => a.risk >= 70).length;
        const critical = alerts.filter((a) => a.priority_level?.includes('CRITICAL')).length;
        const malicious = alerts.filter((a) => a.prediction === 'Malicious').length;
        const avg = Math.round(alerts.reduce((acc, a) => acc + (Number(a.risk) || 0), 0) / total);
        return { total, high, critical, malicious, avg };
    }, [alerts, dashboardData]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <LoadingSpinner message="Loading dashboard data from MongoDB..." />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="flex min-h-screen">
                {/* <Sidebar /> */}
                <main className="flex-1">
                    <Navbar onUploadClick={() => { }} />
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                        {error && (
                            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg shadow-sm">
                                <div className="flex items-center">
                                    <div className="text-2xl mr-3">⚠️</div>
                                    <div>
                                        <h4 className="font-semibold text-yellow-800">Database Connection Issue</h4>
                                        <p className="text-yellow-700 text-sm mt-1">{error} - Using fallback data</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {!error && lastRefresh && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center text-green-700 text-sm">
                                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                                    Data last refreshed: {lastRefresh.toLocaleTimeString()}
                                </div>
                            </div>
                        )}
                        <Metrics
                            total={metrics.total}
                            high={metrics.high}
                            avg={metrics.avg}
                            lastUpdated={alerts && alerts.length ? new Date().toLocaleTimeString() : '-'}
                        />
                        {alerts && alerts.length > 0 && (
                            <AlertCard alerts={alerts} columns={columns} />
                        )}
                        {/* Charts Section */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            <ThreatChart
                                data={chartData.threatTypes}
                                title="Threat Types Distribution"
                                type="pie"
                            />
                            <ThreatChart
                                data={chartData.priorityLevels}
                                title="Priority Levels"
                                type="bar"
                            />
                            <ThreatChart
                                data={chartData.riskDistribution}
                                title="Risk Score Distribution"
                                type="bar"
                            />
                        </section>

                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <TrendCard />
                            <Explainability />
                        </section>

                        {/* MongoDB Data Summary */}
                        {dashboardData && (
                            <div className="bg-gradient-to-br from-white to-slate-50 rounded-xl border border-slate-200 p-6 shadow-lg">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-slate-800 flex items-center">
                                        <span className="text-2xl mr-2">📊</span>
                                        Database Analytics
                                    </h3>
                                    <div className="flex items-center space-x-4">
                                        <button
                                            onClick={() => fetchDashboardData()}
                                            disabled={isLoading}
                                            className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isLoading ? '🔄 Refreshing...' : '🔄 Refresh'}
                                        </button>
                                        {error && (
                                            <div className="flex items-center text-orange-600 text-sm">
                                                <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                                                Offline Mode
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
                                        <div className="text-3xl font-bold text-blue-700 mb-1">{dashboardData.summary.total_analyses}</div>
                                        <div className="text-sm font-medium text-blue-600">Total Analyses</div>
                                        <div className="text-xs text-blue-500 mt-1">Files Processed</div>
                                    </div>
                                    <div className="text-center p-6 bg-gradient-to-br from-red-50 to-red-100 rounded-xl border border-red-200 hover:shadow-md transition-shadow">
                                        <div className="text-3xl font-bold text-red-700 mb-1">{dashboardData.summary.critical_alerts}</div>
                                        <div className="text-sm font-medium text-red-600">Critical Alerts</div>
                                        <div className="text-xs text-red-500 mt-1">🔴 Immediate Action</div>
                                    </div>
                                    <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200 hover:shadow-md transition-shadow">
                                        <div className="text-3xl font-bold text-orange-700 mb-1">{dashboardData.summary.high_alerts}</div>
                                        <div className="text-sm font-medium text-orange-600">High Priority</div>
                                        <div className="text-xs text-orange-500 mt-1">🟡 Urgent Review</div>
                                    </div>
                                    <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:shadow-md transition-shadow">
                                        <div className="text-3xl font-bold text-purple-700 mb-1">{dashboardData.summary.malicious_alerts}</div>
                                        <div className="text-sm font-medium text-purple-600">Malicious</div>
                                        <div className="text-xs text-purple-500 mt-1">🚨 Confirmed Threats</div>
                                    </div>
                                </div>

                                {/* Recent Activity */}
                                {dashboardData.recent_analyses && dashboardData.recent_analyses.length > 0 && (
                                    <div className="mt-6 pt-6 border-t border-slate-200">
                                        <h4 className="text-lg font-semibold text-slate-700 mb-4">Recent Activity</h4>
                                        <div className="space-y-3">
                                            {dashboardData.recent_analyses.slice(0, 3).map((analysis, index) => (
                                                <div key={analysis._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                            <span className="text-blue-600 font-semibold text-sm">{index + 1}</span>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-700">{analysis.filename}</div>
                                                            <div className="text-sm text-slate-500">
                                                                {new Date(analysis.timestamp).toLocaleString()}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-sm font-semibold text-slate-600">{analysis.total_records} records</div>
                                                        <div className="text-xs text-slate-500">v{analysis.model_version}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Dashboard;
