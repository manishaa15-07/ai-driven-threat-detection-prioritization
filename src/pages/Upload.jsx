import React, { useCallback, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import UploadZone from '../components/UploadZone';
import AlertCard from '../components/AlertCard';
import { useData } from '../context/DataContext';

function Upload() {
    const { setAlerts, setColumns, alerts } = useData(); // alerts from context
    const [dragOver, setDragOver] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const fileInputRef = useRef(null);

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
        const ext = file.name.split('.').pop().toLowerCase();
        const text = await file.text();
        try {
            let rows = [];
            if (ext === 'json') {
                const json = JSON.parse(text);
                rows = Array.isArray(json) ? json : (Array.isArray(json.data) ? json.data : []);
                if (!Array.isArray(rows)) throw new Error('JSON must be an array of objects');
            } else if (ext === 'csv') {
                const parsed = parseCSV(text);
                rows = parsed.rows;
                setColumns(['id', 'risk', ...parsed.headers]);
            } else {
                setErrorMessage('Unsupported file type. Please upload .csv or .json');
                return;
            }

            const alertsWithRisk = withRisk(rows);
            setAlerts(alertsWithRisk);
            setSuccessMessage(`Successfully uploaded ${file.name}`);
        } catch (err) {
            setErrorMessage('Failed to parse file. Ensure it is valid CSV or JSON.');
            console.error(err);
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
                        {errorMessage && <p className="mt-2 text-sm text-red-600">{errorMessage}</p>}
                        {successMessage && <p className="mt-2 text-sm text-green-600">{successMessage}</p>}

                        {/* Single consolidated alert card showing all data */}
                        <div className="mt-6">
                            {alerts && alerts.length > 0 ? (
                                <AlertCard alerts={alerts} />
                            ) : (
                                <p className="text-gray-500">No alerts yet. Upload a file to generate alerts.</p>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Upload;
