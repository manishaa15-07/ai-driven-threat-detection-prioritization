import React, { useCallback, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import UploadZone from '../components/UploadZone';
import AlertCard from '../components/AlertCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AnalysisProgress from '../components/AnalysisProgress';
import api from '../services/api';
import { useData } from '../context/DataContext';

function Upload() {
    const { setAlerts, setColumns, alerts } = useData(); // alerts from context
    const [dragOver, setDragOver] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState('');
    const fileInputRef = useRef(null);

    // Debug logging
    React.useEffect(() => {
        console.log('Progress state changed:', { isLoading, progress, currentStep });
    }, [isLoading, progress, currentStep]);

    const handleBrowseClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
            fileInputRef.current.click();
        }
    };

    // CSV parser
    const parseCSV = (text) => {
        const lines = text.replace(/\r\n?/g, '\n').split('\n').filter(Boolean);
        if (lines.length === 0) return { headers: [], rows: [] };

        const split = (line) => {
            const result = [];
            let current = '';
            let inQuotes = false;
            for (let i = 0; i < line.length; i += 1) {
                const char = line[i];
                if (char === '"') {
                    if (inQuotes && line[i + 1] === '"') {
                        current += '"';
                        i += 1;
                    } else {
                        inQuotes = !inQuotes;
                    }
                } else if (char === ',' && !inQuotes) {
                    result.push(current);
                    current = '';
                } else {
                    current += char;
                }
            }
            result.push(current);
            return result.map((cell) => cell.trim());
        };

        const headers = split(lines[0]);
        const rows = lines.slice(1).map((l) => split(l)).map((cells) => {
            const obj = {};
            headers.forEach((h, idx) => { obj[h] = cells[idx] ?? ''; });
            return obj;
        });
        return { headers, rows };
    };

    const toNumber = (value) => {
        if (value === null || value === undefined) return 0;
        const num = Number(value);
        return Number.isNaN(num) ? 0 : num;
    };

    // Mock risk calculation
    const calculateRisk = (record) => {
        const severityWeight = (() => {
            const sev = String(record.severity || record.Severity || '').toLowerCase();
            if (sev.includes('critical')) return 1.0;
            if (sev.includes('high')) return 0.8;
            if (sev.includes('medium')) return 0.5;
            if (sev.includes('low')) return 0.2;
            return 0.3;
        })();

        const failedLogins = toNumber(record.failed_logins || record.failedLogins || record['failed logins']);
        const anomalyScore = toNumber(record.anomaly_score || record.anomalyScore || record['anomaly score']);
        const bytesOut = toNumber(record.bytes_out || record.bytesOut || record['bytes out']);
        const maliciousFlag = String(record.malicious || record.is_malicious || '').toLowerCase();

        let score = 0;
        score += severityWeight * 60;
        score += Math.min(failedLogins * 4, 20);
        score += Math.min(anomalyScore, 20);
        score += Math.min(bytesOut / 1000000, 10);
        if (maliciousFlag === 'true' || maliciousFlag === '1' || maliciousFlag === 'yes') {
            score += 15;
        }
        return Math.max(0, Math.min(100, Math.round(score)));
    };

    const withRisk = (rows) => rows.map((r, i) => ({
        id: i + 1,
        risk: calculateRisk(r),
        title: r.title || `Alert ${i + 1}`,
        timestamp: new Date().toLocaleString(),
        description: r.description || "No description",
        source: r.source || "Unknown",
        asset: r.asset || "Unknown",
        ...r
    }));


    const onFiles = useCallback(async (fileList) => {
        setErrorMessage('');
        setSuccessMessage('');
        const file = fileList && fileList[0];
        if (!file) return;

        setIsLoading(true);
        setProgress(0);
        setCurrentStep('Starting analysis...');

        try {
            // Simulate progress steps with colors
            const progressSteps = [
                { step: 'Uploading file...', progress: 20 },
                { step: 'Processing data...', progress: 40 },
                { step: 'Running AI analysis...', progress: 60 },
                { step: 'Calculating risk scores...', progress: 80 },
                { step: 'Generating explanations...', progress: 90 },
                { step: 'Finalizing results...', progress: 100 }
            ];

            // Simulate progress
            for (const { step, progress: stepProgress } of progressSteps) {
                console.log(`Setting step: ${step}, progress: ${stepProgress}`);
                setCurrentStep(step);
                setProgress(stepProgress);
                await new Promise(resolve => setTimeout(resolve, 300));
            }

            // Send to backend for real analysis
            const data = await api.analyzeCsv(file);
            const results = data.results || [];

            // Debug logging
            console.log('Backend response:', data);
            console.log('First few results:', results.slice(0, 3));

            // Map backend results to the AlertCard expected shape with enhanced data
            const mapped = results.map((r) => ({
                id: r.record_id,
                risk: Number(r.risk_score) || 0,
                title: `${r.prediction} - ${r.attack_type}`,
                timestamp: r.timestamp,
                description: r.explanation,
                source: r.attack_type,
                asset: r.priority_level,
                prediction: r.prediction,
                attack_type: r.attack_type,
                priority_level: r.priority_level,
                priority_score: r.priority_score,
            }));

            // Debug: Log the mapped data
            console.log('Mapped data for AlertCard:', mapped.slice(0, 3));

            setAlerts(mapped);
            setColumns(['id', 'risk', 'title', 'timestamp', 'source', 'asset', 'prediction', 'attack_type', 'priority_level']);
            setSuccessMessage(`✅ Analysis complete! Processed ${file.name}: ${results.length} records analyzed`);
        } catch (err) {
            setErrorMessage(`❌ Analysis failed: ${err.message || 'Failed to analyze file.'}`);
            console.error(err);
        } finally {
            setIsLoading(false);
            setProgress(0);
            setCurrentStep('');
        }
    }, [setAlerts, setColumns]);

    const onDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        onFiles(e.dataTransfer.files);
    };

    const onChange = (e) => onFiles(e.target.files);

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="flex min-h-screen">
                {/* <Sidebar /> */}
                <main className="flex-1">
                    <Navbar onUploadClick={() => fileInputRef.current?.click()} />
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.json"
                        className="hidden"
                        onChange={onChange}
                    />
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                        <UploadZone
                            dragOver={dragOver}
                            setDragOver={setDragOver}
                            onDrop={onDrop}
                            onBrowse={() => fileInputRef.current?.click()}
                        />

                        {/* Loading or Results */}
                        <div className="mt-6">
                            {alerts && alerts.length > 0 ? (
                                <AlertCard alerts={alerts} />
                            ) : (
                                <div className="text-center py-12 bg-slate-50 rounded-lg border border-slate-200">
                                    <div className="text-6xl mb-4">🛡️</div>
                                    <h3 className="text-lg font-semibold text-slate-700 mb-2">Ready for Threat Analysis</h3>
                                    <p className="text-slate-500">Upload a CSV file to begin AI-powered threat detection and prioritization</p>
                                </div>
                            )}
                        </div>

                        {/* Progress Modal */}
                        <AnalysisProgress
                            isAnalyzing={isLoading}
                            progress={progress}
                            currentStep={currentStep}
                        />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Upload;
