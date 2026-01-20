// components/ProgressBar.tsx
import React from 'react';

const ProgressBar = ({ currentStep, totalSteps }: { currentStep: number, totalSteps: number }) => {
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      {Array.from({ length: totalSteps }).map((_, idx) => {
        const stepNum = idx + 1;
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;

        return (
          <div key={idx} className="flex items-center">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                isActive ? 'w-8 bg-blue-600' : 
                isCompleted ? 'w-2 bg-blue-400' : 'w-2 bg-slate-200'
              }`} 
            />
            {idx < totalSteps - 1 && <div className="w-2" />}
          </div>
        );
      })}
    </div>
  );
};

export default ProgressBar;