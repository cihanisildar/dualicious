interface StepProps {
  number: number;
  title: string;
  description: string;
  isActive: boolean;
  isCompleted: boolean;
  isLast?: boolean;
}

export default function Step({ number, title, description, isActive, isCompleted, isLast = false }: StepProps) {
  return (
    <div className="flex items-start">
      <div className="flex flex-col items-center">
        {/* Step Circle */}
        <div className={`
          flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-200
          ${isActive 
            ? 'bg-orange-500 border-orange-500 text-white' 
            : isCompleted 
              ? 'bg-green-500 border-green-500 text-white' 
              : 'bg-white border-gray-300 text-gray-400'
          }
        `}>
          {isCompleted ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          ) : (
            <span className="text-sm font-semibold">{number}</span>
          )}
        </div>
        
        {/* Connecting Line */}
        {!isLast && (
          <div className={`
            w-0.5 h-8 mt-2 transition-colors duration-200
            ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}
          `} />
        )}
      </div>
      
      {/* Step Content */}
      <div className="ml-4 pb-8">
        <h3 className={`
          text-lg font-semibold transition-colors duration-200
          ${isActive ? 'text-orange-600' : isCompleted ? 'text-green-600' : 'text-gray-500'}
        `}>
          {title}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          {description}
        </p>
      </div>
    </div>
  );
}


