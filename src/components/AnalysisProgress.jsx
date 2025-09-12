import React, { useState, useEffect } from 'react';

function AnalysisProgress({ isAnalyzing, progress = 0, currentStep = '' }) {
    const [displayProgress, setDisplayProgress] = useState(0);

    // Debug logging
    console.log('AnalysisProgress props:', { isAnalyzing, progress, currentStep });

    useEffect(() => {
        if (isAnalyzing) {
            const interval = setInterval(() => {
                setDisplayProgress(prev => {
                    if (prev >= progress) return progress;
                    return prev + Math.random() * 10;
                });
            }, 100);
            return () => clearInterval(interval);
        } else {
            setDisplayProgress(0);
        }
    }, [isAnalyzing, progress]);

    if (!isAnalyzing) {
        console.log('AnalysisProgress: Not analyzing, returning null');
        return null;
    }

    console.log('AnalysisProgress: Rendering progress modal');

    const steps = [
        { name: 'Uploading file...', color: 'from-blue-500 to-blue-600', icon: '📁' },
        { name: 'Processing data...', color: 'from-purple-500 to-purple-600', icon: '⚙️' },
        { name: 'Running AI analysis...', color: 'from-orange-500 to-orange-600', icon: '🤖' },
        { name: 'Calculating risk scores...', color: 'from-red-500 to-red-600', icon: '⚠️' },
        { name: 'Generating explanations...', color: 'from-yellow-500 to-yellow-600', icon: '💡' },
        { name: 'Finalizing results...', color: 'from-green-500 to-green-600', icon: '✅' }
    ];

    const currentStepIndex = Math.floor((displayProgress / 100) * steps.length);
    const currentStepData = steps[Math.min(currentStepIndex, steps.length - 1)] || { name: currentStep, color: 'from-blue-500 to-blue-600', icon: '🔄' };
    const currentStepText = currentStepData.name;
    const currentStepColor = currentStepData.color;
    const currentStepIcon = currentStepData.icon;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl border-2 border-blue-200">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-6 relative">
                        <div className={`animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 bg-gradient-to-r ${currentStepColor}`}></div>
                        <div className="absolute inset-0 flex items-center justify-center text-2xl">
                            {currentStepIcon}
                        </div>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800 mb-4">AI Threat Analysis in Progress</h3>
                    <p className="text-slate-600 mb-6 flex items-center justify-center gap-2">
                        <span className="text-lg">{currentStepIcon}</span>
                        {currentStepText}
                    </p>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 rounded-full h-4 mb-4 overflow-hidden">
                        <div
                            className={`bg-gradient-to-r ${currentStepColor} h-4 rounded-full transition-all duration-500 ease-out relative`}
                            style={{ width: `${Math.min(displayProgress, 100)}%` }}
                        >
                            {/* Animated shimmer effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                        </div>
                    </div>

                    <div className="flex justify-between text-sm text-slate-500 mb-4">
                        <span>Analyzing threats...</span>
                        <span>{Math.round(displayProgress)}%</span>
                    </div>

                    {/* Step Indicators */}
                    <div className="flex justify-between items-center mb-4">
                        {steps.map((step, index) => (
                            <div key={index} className="flex flex-col items-center">
                                <div className={`w-3 h-3 rounded-full mb-1 transition-all duration-300 ${index <= currentStepIndex
                                    ? `bg-gradient-to-r ${step.color}`
                                    : 'bg-slate-300'
                                    }`}></div>
                                <div className={`text-xs text-center max-w-16 ${index <= currentStepIndex ? 'text-slate-700 font-medium' : 'text-slate-400'
                                    }`}>
                                    {step.name.split(' ')[0]}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Animated dots */}
                    <div className="flex justify-center mt-4 space-x-1">
                        <div className={`w-2 h-2 rounded-full animate-bounce bg-gradient-to-r ${currentStepColor}`}></div>
                        <div className={`w-2 h-2 rounded-full animate-bounce bg-gradient-to-r ${currentStepColor}`} style={{ animationDelay: '0.1s' }}></div>
                        <div className={`w-2 h-2 rounded-full animate-bounce bg-gradient-to-r ${currentStepColor}`} style={{ animationDelay: '0.2s' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AnalysisProgress;
