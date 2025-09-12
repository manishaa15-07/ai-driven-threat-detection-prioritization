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
            setIsLoading(true);
            const data = await api.getDashboardData();
            setDashboardData(data);
            setError(null);
            setLastRefresh(new Date());
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Unknown error';
            setError(errorMessage);

            if (retryCount === 0 && (errorMessage.includes('Network Error') || errorMessage.includes('500'))) {
                setTimeout(() => fetchDashboardData(1), 2000);
                return;
            }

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
        const interval = setInterval(() => fetchDashboardData(), 30000);
        return () => clearInterval(interval);
    }, []);

    // Convert alerts for components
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

    // Color palettes for each chart
    const threatTypeColors = {
        Normal: '#10B981', // Green
        DoS: '#EF4444',    // Red
        Exploits: '#F97316', // Orange
        U2R: '#8B5CF6',    // Purple
        R2L: '#EC4899',    // Pink
        Probe: '#6366F1',  // Indigo
        Unknown: '#6B7280' // Gray
    };

    const priorityLevelColors = {
        CRITICAL: '#DC2626', // Red-600
        HIGH: '#EA580C',     // Orange-600
        MEDIUM: '#D97706',   // Amber-600
        LOW: '#65A30D',      // Lime-600
        UNKNOWN: '#6B7280'   // Gray-500
    };

    const riskDistributionColors = [
        '#10B981', // Green-500 (0-20%)
        '#22D3EE', // Cyan-400 (21-40%)
        '#FBBF24', // Amber-400 (41-60%)
        '#F97316', // Orange-500 (61-80%)
        '#EF4444'  // Red-500 (81-100%)
    ];

    // Chart data
    const chartData = useMemo(() => {
        if (!alerts || alerts.length === 0) {
            return { threatTypes: [], priorityLevels: [], riskDistribution: [] };
        }

        // Threat types distribution
        const threatTypeCount = alerts.reduce((acc, alert) => {
            const type = alert.attack_type || 'Unknown';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {});

        const threatTypes = Object.entries(threatTypeCount)
            .sort((a, b) => b[1] - a[1])
            .map(([type, count]) => ({
                label: type,
                value: count,
                color: threatTypeColors[type] || threatTypeColors.Unknown
            }));

        // Priority levels chart
        const priorityCount = alerts.reduce((acc, alert) => {
            const priority = alert.priority_level || 'UNKNOWN';
            acc[priority] = (acc[priority] || 0) + 1;
            return acc;
        }, {});

        const priorityLevels = Object.entries(priorityCount).map(([priority, count]) => {
            let colorKey = 'UNKNOWN';
            if (priority.includes('CRITICAL')) colorKey = 'CRITICAL';
            else if (priority.includes('HIGH')) colorKey = 'HIGH';
            else if (priority.includes('MEDIUM')) colorKey = 'MEDIUM';
            else if (priority.includes('LOW')) colorKey = 'LOW';

            return {
                label: priority,
                value: count,
                color: priorityLevelColors[colorKey]
            };
        });

        // Risk distribution chart
        const riskRanges = [
            { label: '0-20%', min: 0, max: 20 },
            { label: '21-40%', min: 21, max: 40 },
            { label: '41-60%', min: 41, max: 60 },
            { label: '61-80%', min: 61, max: 80 },
            { label: '81-100%', min: 81, max: 100 }
        ];

        const riskDistribution = riskRanges.map((range, index) => ({
            label: range.label,
            value: alerts.filter(alert => alert.risk >= range.min && alert.risk <= range.max).length,
            color: riskDistributionColors[index]
        }));

        return { threatTypes, priorityLevels, riskDistribution };
    }, [alerts]);

    // Metrics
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

        if (!alerts || alerts.length === 0) return { total: 0, high: 0, critical: 0, malicious: 0, avg: 0 };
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
                <main className="flex-1">
                    <Navbar onUploadClick={() => { }} />
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

                        {error && (
                            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm flex items-center">
                                <span className="text-2xl mr-3">⚠️</span>
                                <div>
                                    <h4 className="font-semibold text-yellow-800">Database Connection Issue</h4>
                                    <p className="text-yellow-700 text-sm mt-1">{error} - Using fallback data</p>
                                </div>
                            </div>
                        )}

                        {!error && lastRefresh && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center text-green-700 text-sm">
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                                Data last refreshed: {lastRefresh.toLocaleString()}
                            </div>
                        )}

                        <Metrics
                            total={metrics.total}
                            high={metrics.high}
                            avg={metrics.avg}
                            lastUpdated={alerts && alerts.length ? new Date().toLocaleTimeString() : '-'}
                        />

                        {/* Charts Section */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            <ThreatChart
                                data={chartData.threatTypes}
                                title="Threat Types Distribution"
                                type="pie"
                                colorPalette={Object.values(threatTypeColors)}
                            />
                            <ThreatChart
                                data={chartData.priorityLevels}
                                title="Priority Levels"
                                type="bar"
                                colorPalette={Object.values(priorityLevelColors)}
                            />
                            <ThreatChart
                                data={chartData.riskDistribution}
                                title="Risk Score Distribution"
                                type="bar"
                                colorPalette={riskDistributionColors}
                            />
                        </section>

                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <TrendCard />
                            <Explainability />
                        </section>

                        {/* Enhanced Database Analytics */}
                        {dashboardData && (
                            <div className="bg-gradient-to-br from-white to-slate-50 rounded-xl border border-slate-200 p-6 shadow-lg">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-slate-800 flex items-center">
                                        <span className="text-2xl mr-2">📊</span>
                                        Database Analytics
                                    </h3>
                                    <div className="flex items-center space-x-2">
                                        {lastRefresh && (
                                            <span className="text-sm text-slate-500">
                                                Last updated: {lastRefresh.toLocaleTimeString()}
                                            </span>
                                        )}
                                        <button
                                            onClick={() => fetchDashboardData()}
                                            disabled={isLoading}
                                            className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Refreshing...
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                                                    </svg>
                                                    Refresh
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                    <AnalyticsCard
                                        label="Total Analyses"
                                        value={dashboardData.summary.total_analyses}
                                        color="blue"
                                        description="Files Processed"
                                        icon="📑"
                                    />
                                    <AnalyticsCard
                                        label="Critical Alerts"
                                        value={dashboardData.summary.critical_alerts}
                                        color="red"
                                        description="Immediate Action"
                                        icon="🚨"
                                    />
                                    <AnalyticsCard
                                        label="High Priority"
                                        value={dashboardData.summary.high_alerts}
                                        color="orange"
                                        description="Urgent Review"
                                        icon="⚠️"
                                    />
                                    <AnalyticsCard
                                        label="Malicious"
                                        value={dashboardData.summary.malicious_alerts}
                                        color="purple"
                                        description="Confirmed Threats"
                                        icon="🔴"
                                    />
                                </div>

                                {/* Recent Activity */}
                                {dashboardData.recent_analyses && dashboardData.recent_analyses.length > 0 && (
                                    <div className="mt-8 pt-6 border-t border-slate-200">
                                        <h4 className="text-lg font-semibold text-slate-700 mb-4 flex items-center">
                                            <svg className="w-5 h-5 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                            </svg>
                                            Recent Activity
                                        </h4>
                                        <div className="space-y-3">
                                            {dashboardData.recent_analyses.slice(0, 5).map((analysis, index) => (
                                                <div key={analysis._id || index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                                                    <div className="flex items-center">
                                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                                                            <span className="text-blue-600 font-semibold text-sm">
                                                                {analysis.filename?.charAt(0).toUpperCase() || 'F'}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-700 truncate max-w-xs">
                                                                {analysis.filename || 'Unknown file'}
                                                            </div>
                                                            <div className="text-sm text-slate-500">
                                                                {analysis.timestamp ? new Date(analysis.timestamp).toLocaleString() : 'No timestamp'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-sm font-semibold text-slate-600">
                                                            {analysis.total_records || 0} records
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            v{analysis.model_version || '1.0'}
                                                        </div>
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

// Enhanced AnalyticsCard component
const AnalyticsCard = ({ label, value, color, description, icon }) => {
    const colors = {
        blue: {
            bg: 'from-blue-50 to-blue-100',
            border: 'border-blue-200',
            text: 'text-blue-700',
            value: 'text-blue-600',
            desc: 'text-blue-500'
        },
        red: {
            bg: 'from-red-50 to-red-100',
            border: 'border-red-200',
            text: 'text-red-700',
            value: 'text-red-600',
            desc: 'text-red-500'
        },
        orange: {
            bg: 'from-orange-50 to-orange-100',
            border: 'border-orange-200',
            text: 'text-orange-700',
            value: 'text-orange-600',
            desc: 'text-orange-500'
        },
        purple: {
            bg: 'from-purple-50 to-purple-100',
            border: 'border-purple-200',
            text: 'text-purple-700',
            value: 'text-purple-600',
            desc: 'text-purple-500'
        }
    };

    const c = colors[color] || colors.blue;

    return (
        <div className={`text-center p-6 bg-gradient-to-br ${c.bg} rounded-xl border ${c.border} hover:shadow-md transition-shadow`}>
            <div className="text-3xl mb-2">{icon}</div>
            <div className={`text-3xl font-bold ${c.value} mb-1`}>{value}</div>
            <div className={`text-sm font-medium ${c.text}`}>{label}</div>
            <div className={`text-xs ${c.desc} mt-1`}>{description}</div>
        </div>
    );
};

export default Dashboard;