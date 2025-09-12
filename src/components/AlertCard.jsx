import React, { useMemo, useState } from "react";

const getPriorityColor = (priorityLevel) => {
    const level = String(priorityLevel || '').toUpperCase();
    if (level.includes('CRITICAL')) return {
        bg: 'bg-red-50 border-red-200',
        text: 'text-red-800',
        badge: 'bg-red-600 text-white',
        icon: '🔴'
    };
    if (level.includes('HIGH')) return {
        bg: 'bg-orange-50 border-orange-200',
        text: 'text-orange-800',
        badge: 'bg-orange-500 text-white',
        icon: '🟡'
    };
    if (level.includes('MEDIUM')) return {
        bg: 'bg-yellow-50 border-yellow-200',
        text: 'text-yellow-800',
        badge: 'bg-yellow-400 text-black',
        icon: '🟠'
    };
    return {
        bg: 'bg-green-50 border-green-200',
        text: 'text-green-800',
        badge: 'bg-green-500 text-white',
        icon: '🟢'
    };
};

const getRiskColor = (risk) => {
    const riskNum = Number(risk) || 0;
    if (riskNum >= 80) return 'text-red-600 font-bold';
    if (riskNum >= 60) return 'text-orange-600 font-semibold';
    if (riskNum >= 40) return 'text-yellow-600 font-medium';
    return 'text-green-600 font-medium';
};

const getPredictionColor = (prediction) => {
    const pred = String(prediction || '').toLowerCase();
    if (pred === 'malicious') return {
        bg: 'bg-red-100 border-red-300',
        text: 'text-red-800',
        badge: 'bg-red-600 text-white',
        icon: '🚨'
    };
    if (pred === 'suspicious') return {
        bg: 'bg-yellow-100 border-yellow-300',
        text: 'text-yellow-800',
        badge: 'bg-yellow-500 text-black',
        icon: '⚠️'
    };
    return {
        bg: 'bg-green-100 border-green-300',
        text: 'text-green-800',
        badge: 'bg-green-500 text-white',
        icon: ''
    };
};

const Pill = ({ children, className = "" }) => (
    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${className}`}>{children}</span>
);

const AlertCard = ({ alert, alerts = [], summary: providedSummary }) => {
    const [showPreview, setShowPreview] = useState(false);

    // Normalize to a list for unified rendering
    const alertList = useMemo(() => {
        if (alert) return [alert];
        if (Array.isArray(alerts) && alerts.length > 0) return alerts;
        return [];
    }, [alert, alerts]);

    // Calculate summary from data or use provided summary
    const summary = useMemo(() => {
        if (providedSummary) {
            return {
                total: providedSummary.total_records || 0,
                critical: providedSummary.critical_alerts || 0,
                high: providedSummary.high_alerts || 0,
                medium: providedSummary.medium_alerts || 0,
                low: providedSummary.low_alerts || 0,
                malicious: providedSummary.malicious_count || 0,
                suspicious: providedSummary.suspicious_count || 0,
                normal: providedSummary.normal_count || 0,
                avgRisk: providedSummary.avg_risk_score || 0,
                maxRisk: providedSummary.max_risk_score || 0,
                minRisk: providedSummary.min_risk_score || 0
            };
        }

        if (!alertList.length) return {
            total: 0, critical: 0, high: 0, medium: 0, low: 0,
            malicious: 0, suspicious: 0, normal: 0, avgRisk: 0, maxRisk: 0, minRisk: 0
        };

        const total = alertList.length;
        const critical = alertList.filter((a) => String(a.priority_level || '').includes('CRITICAL')).length;
        const high = alertList.filter((a) => String(a.priority_level || '').includes('HIGH')).length;
        const medium = alertList.filter((a) => String(a.priority_level || '').includes('MEDIUM')).length;
        const low = alertList.filter((a) => String(a.priority_level || '').includes('LOW')).length;
        const malicious = alertList.filter((a) => String(a.prediction || '').toLowerCase() === 'malicious').length;
        const suspicious = alertList.filter((a) => String(a.prediction || '').toLowerCase() === 'suspicious').length;
        const normal = alertList.filter((a) => String(a.prediction || '').toLowerCase() === 'normal').length;
        const riskValues = alertList.map(a => Number(a.risk || a.risk_score || 0));
        const avgRisk = Math.round(riskValues.reduce((acc, r) => acc + r, 0) / total) || 0;
        const maxRisk = Math.max(...riskValues, 0);
        const minRisk = Math.min(...riskValues, 0);

        return { total, critical, high, medium, low, malicious, suspicious, normal, avgRisk, maxRisk, minRisk };
    }, [alertList, providedSummary]);

    const topSources = useMemo(() => {
        const counts = {};
        alertList.forEach((a) => {
            const key = a.source || "Unknown";
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
    }, [alertList]);

    const topAssets = useMemo(() => {
        const counts = {};
        alertList.forEach((a) => {
            const key = a.asset || "Unknown";
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
    }, [alertList]);

    const topAttackTypes = useMemo(() => {
        const counts = {};
        alertList.forEach((a) => {
            const key = a.attack_type || "Unknown";
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
    }, [alertList]);

    if (!alertList.length && !providedSummary) return (
        <div className="p-6 text-center text-gray-500">
            No threat data available
        </div>
    );

    return (
        <div className="rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-700 px-4 sm:px-6 py-4 text-white flex items-center justify-between">
                <div>
                    <h3 className="text-base sm:text-lg font-semibold tracking-tight">🛡️ AI Threat Analysis Results</h3>
                    <p className="text-xs text-slate-300">Real-time threat detection and prioritization</p>
                </div>
                <div className="flex items-center gap-2">
                    <Pill className={`${summary.avgRisk >= 60 ? 'bg-red-500' : summary.avgRisk >= 40 ? 'bg-yellow-500' : 'bg-green-500'} text-white`}>
                        Avg Risk {summary.avgRisk}%
                    </Pill>
                    <Pill className="bg-blue-500 text-white">
                        {summary.malicious} Threats
                    </Pill>
                </div>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 space-y-6">
                {/* Priority Level Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-lg border border-red-200 p-4 bg-red-50">
                        <div className="text-xs uppercase text-red-600 font-semibold">🔴 Critical</div>
                        <div className="text-2xl font-bold text-red-700">{summary.critical}</div>
                    </div>
                    <div className="rounded-lg border border-orange-200 p-4 bg-orange-50">
                        <div className="text-xs uppercase text-orange-600 font-semibold">🟡 High</div>
                        <div className="text-2xl font-bold text-orange-700">{summary.high}</div>
                    </div>
                    <div className="rounded-lg border border-yellow-200 p-4 bg-yellow-50">
                        <div className="text-xs uppercase text-yellow-600 font-semibold">🟠 Medium</div>
                        <div className="text-2xl font-bold text-yellow-700">{summary.medium}</div>
                    </div>
                    <div className="rounded-lg border border-green-200 p-4 bg-green-50">
                        <div className="text-xs uppercase text-green-600 font-semibold">🟢 Low</div>
                        <div className="text-2xl font-bold text-green-700">{summary.low}</div>
                    </div>
                </div>

                {/* Prediction Type Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-xs uppercase text-slate-500">Total Records</div>
                        <div className="text-xl font-semibold">{summary.total}</div>
                    </div>
                    <div className="rounded-lg border border-red-200 p-3 bg-red-50">
                        <div className="text-xs uppercase text-red-500">🚨 Malicious</div>
                        <div className="text-xl font-semibold text-red-600">{summary.malicious}</div>
                    </div>
                    <div className="rounded-lg border border-yellow-200 p-3 bg-yellow-50">
                        <div className="text-xs uppercase text-yellow-500">⚠️ Suspicious</div>
                        <div className="text-xl font-semibold text-yellow-600">{summary.suspicious}</div>
                    </div>
                    <div className="rounded-lg border border-green-200 p-3 bg-green-50">
                        <div className="text-xs uppercase text-green-500">✅ Normal</div>
                        <div className="text-xl font-semibold text-green-600">{summary.normal}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-xs uppercase text-slate-500">Max Risk</div>
                        <div className={`text-xl font-semibold ${getRiskColor(summary.maxRisk)}`}>{summary.maxRisk}%</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                        <div className="text-xs uppercase text-slate-500">Min Risk</div>
                        <div className={`text-xl font-semibold ${getRiskColor(summary.minRisk)}`}>{summary.minRisk}%</div>
                    </div>
                </div>

                {/* Top Analysis */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-lg border border-slate-200 p-4">
                        <div className="text-xs font-semibold mb-2">Top Sources</div>
                        {topSources.length === 0 ? (
                            <div className="text-xs text-slate-500">No data</div>
                        ) : (
                            <ul className="space-y-1">
                                {topSources.map(([src, count]) => (
                                    <li key={src} className="flex items-center justify-between text-sm">
                                        <span className="text-slate-700 truncate pr-2" title={src}>{src}</span>
                                        <span className="text-slate-500">{count}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                        <div className="text-xs font-semibold mb-2">Top Assets</div>
                        {topAssets.length === 0 ? (
                            <div className="text-xs text-slate-500">No data</div>
                        ) : (
                            <ul className="space-y-1">
                                {topAssets.map(([asset, count]) => (
                                    <li key={asset} className="flex items-center justify-between text-sm">
                                        <span className="text-slate-700 truncate pr-2" title={asset}>{asset}</span>
                                        <span className="text-slate-500">{count}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                        <div className="text-xs font-semibold mb-2">Top Attack Types</div>
                        {topAttackTypes.length === 0 ? (
                            <div className="text-xs text-slate-500">No data</div>
                        ) : (
                            <ul className="space-y-1">
                                {topAttackTypes.map(([attack, count]) => (
                                    <li key={attack} className="flex items-center justify-between text-sm">
                                        <span className="text-slate-700 truncate pr-2" title={attack}>{attack}</span>
                                        <span className="text-slate-500">{count}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Individual Alert Cards */}
                {alertList.length > 0 && (
                    <div className="rounded-lg border border-slate-200 overflow-hidden">
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                            <div className="text-sm font-semibold text-slate-700">
                                Individual Threat Analysis ({alertList.length} records)
                            </div>
                            <button
                                className="text-xs text-slate-600 hover:text-slate-900 px-3 py-1 rounded bg-white border"
                                onClick={() => setShowPreview((v) => !v)}
                            >
                                {showPreview ? 'Hide Details' : 'Show Details'}
                            </button>
                        </div>
                        {showPreview && (
                            <div className="max-h-96 overflow-y-auto">
                                {alertList.slice(0, 50).map((a, index) => {
                                    const priorityColors = getPriorityColor(a.priority_level);
                                    const predictionColors = getPredictionColor(a.prediction);
                                    const riskValue = Number(a.risk || a.risk_score || 0);

                                    return (
                                        <div key={a.id || index} className={`border-b border-slate-100 p-4 ${priorityColors.bg}`}>
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg">{predictionColors.icon}</span>
                                                    <div>
                                                        {/* <div className="font-semibold text-sm">
                                                            {`${a.prediction}`}
                                                        </div> */}
                                                        <div className="text-xs text-slate-500">
                                                            {a.timestamp || 'No timestamp'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Pill className={priorityColors.badge}>
                                                        {a.priority_level?.replace('🔴 ', '').replace('🟡 ', '').replace('🟠 ', '').replace('🟢 ', '') || 'LOW'}
                                                    </Pill>
                                                    <span className={`text-sm font-semibold ${getRiskColor(riskValue)}`}>
                                                        {riskValue.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 text-xs">
                                                <div>
                                                    <span className="font-medium text-slate-600">Prediction:</span>
                                                    <span className={`ml-1 ${predictionColors.text} font-semibold`}>
                                                        {a.prediction || 'Unknown'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-slate-600">Attack Type:</span>
                                                    <span className="ml-1 text-slate-700">{a.attack_type || 'Unknown'}</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-slate-600">Source:</span>
                                                    <span className="ml-1 text-slate-700">{a.source || 'N/A'}</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-slate-600">Asset:</span>
                                                    <span className="ml-1 text-slate-700">{a.asset || 'N/A'}</span>
                                                </div>
                                            </div>
                                            {(a.description || a.explanation) && (
                                                <div className="mt-2 text-xs text-slate-600 bg-white p-2 rounded border">
                                                    <span className="font-medium">AI Analysis:</span>
                                                    <span className="ml-1">{a.description || a.explanation}</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {alertList.length > 50 && (
                                    <div className="p-4 text-center text-sm text-slate-500 bg-slate-50">
                                        Showing first 50 of {alertList.length} records
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertCard;