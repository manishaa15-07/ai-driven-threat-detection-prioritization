import React, { useState } from 'react';

function ThreatChart({ data, title, type = 'bar' }) {
    const [hoveredItem, setHoveredItem] = useState(null);
    const [isAnimating, setIsAnimating] = useState(true);

    // Trigger animation on mount
    React.useEffect(() => {
        setIsAnimating(true);
        const timer = setTimeout(() => setIsAnimating(false), 1000);
        return () => clearTimeout(timer);
    }, [data]);

    if (!data || data.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-lg font-semibold text-slate-700 mb-4">{title}</h3>
                <div className="text-center text-slate-500 py-8">No data available</div>
            </div>
        );
    }

    const maxValue = Math.max(...data.map(d => d.value));
    const total = data.reduce((sum, item) => sum + item.value, 0);

    if (type === 'bar') {
        return (
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
                    <div className="flex items-center text-xs text-slate-500">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                        Live
                    </div>
                </div>
                <div className="space-y-3">
                    {data.map((item, index) => (
                        <div
                            key={index}
                            className="flex items-center group cursor-pointer"
                            onMouseEnter={() => setHoveredItem(index)}
                            onMouseLeave={() => setHoveredItem(null)}
                        >
                            <div className="w-20 text-sm text-slate-600 truncate group-hover:text-slate-800 transition-colors">
                                {item.label}
                            </div>
                            <div className="flex-1 mx-3">
                                <div className="bg-slate-200 rounded-full h-6 overflow-hidden relative">
                                    <div
                                        className={`h-6 rounded-full transition-all duration-700 ease-out relative ${item.color || 'bg-blue-500'
                                            } ${hoveredItem === index ? 'opacity-90' : ''} ${isAnimating ? 'animate-pulse' : ''
                                            }`}
                                        style={{
                                            width: isAnimating ? '0%' : `${(item.value / maxValue) * 100}%`,
                                            transform: hoveredItem === index ? 'scaleY(1.05)' : 'scaleY(1)',
                                            transformOrigin: 'left',
                                            transition: isAnimating ? 'width 1s ease-out' : 'all 0.3s ease-out'
                                        }}
                                    >
                                        {/* Animated shimmer effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                                        {/* Progress percentage overlay */}
                                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-sm">
                                            {Math.round((item.value / maxValue) * 100)}%
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="w-12 text-sm font-semibold text-slate-700 text-right group-hover:text-slate-900 transition-colors">
                                {item.value}
                                {hoveredItem === index && (
                                    <div className="text-xs text-slate-500">
                                        {((item.value / total) * 100).toFixed(1)}%
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (type === 'pie') {
        let cumulativePercentage = 0;

        return (
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
                    <div className="flex items-center text-xs text-slate-500">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                        Live
                    </div>
                </div>
                <div className="flex items-center justify-center">
                    <div className="relative w-48 h-48">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            {data.map((item, index) => {
                                const percentage = (item.value / total) * 100;
                                const startAngle = cumulativePercentage * 3.6;
                                const endAngle = (cumulativePercentage + percentage) * 3.6;
                                cumulativePercentage += percentage;

                                const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
                                const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
                                const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
                                const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);

                                const largeArcFlag = percentage > 50 ? 1 : 0;

                                return (
                                    <path
                                        key={index}
                                        d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                                        fill={item.color || `hsl(${index * 60}, 70%, 50%)`}
                                        className={`transition-all duration-500 hover:opacity-80 cursor-pointer ${hoveredItem === index ? 'opacity-80' : ''
                                            }`}
                                        onMouseEnter={() => setHoveredItem(index)}
                                        onMouseLeave={() => setHoveredItem(null)}
                                        style={{
                                            transform: hoveredItem === index ? 'scale(1.05)' : 'scale(1)',
                                            transformOrigin: '50% 50%'
                                        }}
                                    />
                                );
                            })}
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-slate-700">{total}</div>
                                <div className="text-sm text-slate-500">Total</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-4 space-y-2">
                    {data.map((item, index) => (
                        <div
                            key={index}
                            className={`flex items-center justify-between p-2 rounded-lg transition-all duration-200 ${hoveredItem === index ? 'bg-slate-50' : ''
                                }`}
                            onMouseEnter={() => setHoveredItem(index)}
                            onMouseLeave={() => setHoveredItem(null)}
                        >
                            <div className="flex items-center">
                                <div
                                    className={`w-3 h-3 rounded-full mr-2 transition-all duration-200 ${hoveredItem === index ? 'scale-125' : ''
                                        }`}
                                    style={{ backgroundColor: item.color || `hsl(${index * 60}, 70%, 50%)` }}
                                ></div>
                                <span className={`text-sm transition-colors ${hoveredItem === index ? 'text-slate-800 font-medium' : 'text-slate-600'
                                    }`}>{item.label}</span>
                            </div>
                            <span className={`text-sm font-semibold transition-colors ${hoveredItem === index ? 'text-slate-900' : 'text-slate-700'
                                }`}>
                                {item.value} ({((item.value / total) * 100).toFixed(1)}%)
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return null;
}

export default ThreatChart;
