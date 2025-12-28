import { useLanguage } from '@/contexts/LanguageContext';

interface StepProgressProps {
  currentStep: number;
  totalSteps: number;
  steps: Array<{
    title: string;
    description: string;
  }>;
}

export default function StepProgress({ currentStep, totalSteps, steps }: StepProgressProps) {
  const { t } = useLanguage();
  
  // Replace placeholders in translation string
  const stepIndicator = t('addContest.stepIndicator')
    .replace('{step}', currentStep.toString())
    .replace('{total}', totalSteps.toString());
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          {t('addContest.title')}
        </h2>
        <span className="text-sm text-gray-500">
          {stepIndicator}
        </span>
      </div>
      
      <div className="flex items-center space-x-4">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const isLast = stepNumber === totalSteps;
          
          return (
            <div key={stepNumber} className="flex items-center flex-1">
              <div className="flex items-center">
                {/* Step Circle */}
                <div className={`
                  flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-200
                  ${isActive 
                    ? 'bg-orange-500 border-orange-500 text-white' 
                    : isCompleted 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'bg-white border-gray-300 text-gray-400'
                  }
                `}>
                  {isCompleted ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <span className="text-xs font-semibold">{stepNumber}</span>
                  )}
                </div>
                
                {/* Step Title */}
                <div className="ml-3">
                  <p className={`
                    text-sm font-medium transition-colors duration-200
                    ${isActive ? 'text-orange-600' : isCompleted ? 'text-green-600' : 'text-gray-500'}
                  `}>
                    {step.title}
                  </p>
                </div>
              </div>
              
              {/* Connecting Line */}
              {!isLast && (
                <div className={`
                  flex-1 h-0.5 mx-4 transition-colors duration-200
                  ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}
                `} />
              )}
            </div>
          );
        })}
      </div>
      
      {/* Progress Bar */}
      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${totalSteps > 1 ? ((currentStep - 1) / (totalSteps - 1)) * 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
}
