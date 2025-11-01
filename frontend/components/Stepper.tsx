//Stepper

import React from 'react';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface StepIconProps {
  icon: React.ReactNode;
  isCompleted: boolean;
  isCurrent: boolean;
}

const StepIcon: React.FC<StepIconProps> = ({ icon, isCompleted, isCurrent }) => {
  if (isCompleted) {
    return (
      <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600">
        <CheckCircleIcon className="h-6 w-6 text-white" />
      </div>
    );
  }
  if (isCurrent) {
    return (
      <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-600 bg-white">
        <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
      </div>
    );
  }
  return (
    <div className="group relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-300 bg-white group-hover:border-gray-400">
      <span className="text-gray-400 group-hover:text-gray-600">{icon}</span>
    </div>
  );
};


interface StepperProps {
  currentStep: number;
  steps: { name: string; icon: React.ReactNode }[];
}

const Stepper: React.FC<StepperProps> = ({ currentStep, steps }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-start">
        {steps.map((step, stepIdx) => (
          <li key={step.name} className="relative flex-1">
            <div className="flex flex-col items-center gap-y-2">
              <StepIcon
                icon={step.icon}
                isCompleted={stepIdx < currentStep - 1}
                isCurrent={stepIdx === currentStep - 1}
              />
              <p className={`text-sm font-medium text-center ${stepIdx < currentStep ? 'text-indigo-600' : 'text-gray-500'}`}>{step.name}</p>
            </div>
            {stepIdx < steps.length - 1 && (
              <div className="absolute left-1/2 top-5 -ml-px mt-0.5 h-0.5 w-full -translate-x-1/2" aria-hidden="true">
                <div className={`h-full w-full ${stepIdx < currentStep - 1 ? 'bg-indigo-600' : 'bg-gray-200'}`} />
              </div>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Stepper;