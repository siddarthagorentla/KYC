//Stepper

import React from 'react';
import {motion} from 'framer-motion';
import {CheckCircle, Circle} from 'lucide-react';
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
      <div className="mb-8">
          <nav aria-label="Progress">
              <ol role="list" className="flex items-start relative">
                  {/* Progress Bar Background */}
                  <div
                      className="absolute top-5 left-0 w-full h-1 bg-gradient-to-r from-gray-200 via-gray-200 to-gray-200 rounded-full"/>

                  {/* Animated Progress Bar */}
                  <motion.div
                      className="absolute top-5 left-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-full shadow-lg shadow-purple-500/50"
                      initial={{width: 0}}
                      animate={{width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`}}
                      transition={{duration: 0.6, ease: "easeInOut"}}
                  />

                  {steps.map((step, index) => {
                      const stepNumber = index + 1;
                      const isCompleted = stepNumber < currentStep;
                      const isCurrent = stepNumber === currentStep;

                      return (
                          <li key={step.name} className="flex-1">
                              <motion.div
                                  className="flex flex-col items-center relative z-10"
                                  initial={{scale: 0.8, opacity: 0}}
                                  animate={{scale: 1, opacity: 1}}
                                  transition={{delay: index * 0.1, duration: 0.3}}
                              >
                                  {/* Step Circle */}
                                  <motion.div
                                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                                          isCompleted
                                              ? 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50'
                                              : isCurrent
                                                  ? 'bg-white border-4 border-purple-600 text-purple-600 shadow-lg shadow-purple-500/30'
                                                  : 'bg-white border-2 border-gray-300 text-gray-400'
                                      }`}
                                      whileHover={{scale: 1.1}}
                                      whileTap={{scale: 0.95}}
                                  >
                                      {isCompleted ? (
                                          <motion.div
                                              initial={{scale: 0}}
                                              animate={{scale: 1}}
                                              transition={{type: "spring", stiffness: 500, damping: 30}}
                                          >
                                              <CheckCircleIcon className="w-6 h-6"/>
                                          </motion.div>
                                      ) : (
                                          <span className="text-sm font-bold">{step.icon}</span>
                                      )}
                                  </motion.div>

                                  {/* Step Label */}
                                  <motion.span
                                      className={`mt-2 text-sm font-medium transition-all duration-300 ${
                                          isCurrent
                                              ? 'text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 font-bold'
                                              : isCompleted
                                                  ? 'text-purple-600'
                                                  : 'text-gray-400'
                                      }`}
                                      initial={{y: 10, opacity: 0}}
                                      animate={{y: 0, opacity: 1}}
                                      transition={{delay: index * 0.1 + 0.2, duration: 0.3}}
                                  >
                                      {step.name}
                                  </motion.span>

                                  {/* Current Step Glow Effect */}
                                  {isCurrent && (
                                      <motion.div
                                          className="absolute top-0 w-10 h-10 rounded-full bg-purple-600/20 blur-xl"
                                          animate={{
                                              scale: [1, 1.5, 1],
                                              opacity: [0.3, 0.6, 0.3],
                                          }}
                                          transition={{
                                              duration: 2,
                                              repeat: Infinity,
                                              ease: "easeInOut",
                                          }}
                                      />
                                  )}
                              </motion.div>
                              {index < steps.length - 1 && (
                                  <div className="absolute left-1/2 top-5 -ml-px mt-0.5 h-0.5 w-full -translate-x-1/2"
                                       aria-hidden="true">
                                      <div
                                          className={`h-full w-full ${index < currentStep - 1 ? 'bg-indigo-600' : 'bg-gray-200'}`}/>
                                  </div>
                              )}
                          </li>
                      );
                  })}
              </ol>
          </nav>
      </div>
  );
};

export default Stepper;