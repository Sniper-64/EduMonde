import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  currentAnswer: string | string[] | number;
  onAnswer: (answer: string | string[] | number) => void;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
  isFirst: boolean;
  isLast: boolean;
  totalQuestions: number;
  onGoHome?: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  currentAnswer,
  onAnswer,
  onNext,
  onBack,
  onSkip,
  isFirst,
  isLast,
  totalQuestions,
  onGoHome,
}) => {
  const [localAnswer, setLocalAnswer] = useState<string | string[] | number>(currentAnswer);

  useEffect(() => {
    setLocalAnswer(currentAnswer);
  }, [currentAnswer, question.id]);

  const handleOptionClick = (optionId: string) => {
    if (question.type === 'single') {
      setLocalAnswer(optionId);
      onAnswer(optionId);
    } else if (question.type === 'multi') {
      const currentSelections = Array.isArray(localAnswer) ? localAnswer : [];
      let newSelections: string[];
      
      if (currentSelections.includes(optionId)) {
        newSelections = currentSelections.filter(id => id !== optionId);
      } else if (question.maxSelections && currentSelections.length >= question.maxSelections) {
        newSelections = [...currentSelections.slice(1), optionId];
      } else {
        newSelections = [...currentSelections, optionId];
      }
      
      setLocalAnswer(newSelections);
      onAnswer(newSelections);
    }
  };

  const handleTextChange = (value: string) => {
    setLocalAnswer(value);
    onAnswer(value);
  };

  const isOptionSelected = (optionId: string): boolean => {
    if (question.type === 'single') {
      return localAnswer === optionId;
    } else if (question.type === 'multi') {
      return Array.isArray(localAnswer) && localAnswer.includes(optionId);
    }
    return false;
  };

  const canContinue = (): boolean => {
    if (!question.required) return true;
    if (question.type === 'text') return typeof localAnswer === 'string' && localAnswer.trim().length > 0;
    if (question.type === 'single') return typeof localAnswer === 'string' && localAnswer.length > 0;
    if (question.type === 'multi') return Array.isArray(localAnswer) && localAnswer.length > 0;
    return true;
  };

  const progressPercent = Math.round((question.step / totalQuestions) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl mx-auto px-4"
    >
      {/* Logo Header */}
      <div className="flex items-center justify-center mb-8">
        <button
          onClick={onGoHome}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-10 h-10 bg-[#32b5f7] rounded-xl flex items-center justify-center">
            <i className="fa-solid fa-graduation-cap text-white text-lg" />
          </div>
          <span className="text-xl font-bold text-gray-900">EduMonde</span>
        </button>
      </div>

      {/* Progress Header */}
      <div className="flex justify-between items-end mb-2.5">
        <div>
          <h2 className="text-xs font-semibold text-[#32b5f7] uppercase tracking-wider mb-1">
            Diagnostic Progress
          </h2>
          <p className="text-sm font-semibold text-gray-600">
            Step {question.step} of {totalQuestions}
          </p>
        </div>
        <div className="text-sm font-bold text-[#32b5f7]">
          {progressPercent}% Complete
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-gray-200 rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-[#32b5f7] rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl p-8 md:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        {/* Question Title */}
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
          {question.title}
        </h1>
        <p className="text-sm text-gray-500 mb-8">
          {question.subtitle}
        </p>

        {/* Options */}
        <div className="space-y-3">
          {question.type === 'text' ? (
            <textarea
              value={typeof localAnswer === 'string' ? localAnswer : ''}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder={question.placeholder}
              className="w-full min-h-[160px] p-4 text-sm border border-gray-200 rounded-2xl resize-none focus:outline-none focus:border-[#32b5f7] focus:ring-2 focus:ring-[#32b5f7]/20 transition-all"
            />
          ) : (
            question.options?.map((option) => {
              const isSelected = isOptionSelected(option.id);
              const iconClass = option.icon || 'fa-solid fa-circle';
              
              return (
                <motion.div
                  key={option.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleOptionClick(option.id)}
                  className={`flex items-start p-5 border rounded-2xl cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#32b5f7] bg-[#e0f2fe] shadow-[0_0_0_3px_rgba(50,181,247,0.15)]'
                      : 'border-gray-200 hover:border-[#32b5f7] hover:bg-[#f0f9ff]'
                  }`}
                >
                  {/* Icon Box */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mr-4 flex-shrink-0 transition-colors ${
                    isSelected ? 'bg-[#32b5f7] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <i className={`${iconClass} text-lg`} />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-[15px] font-semibold mb-1 ${
                      isSelected ? 'text-[#0369a1]' : 'text-gray-900'
                    }`}>
                      {option.label}
                    </h3>
                    {option.description && (
                      <p className={`text-[13px] leading-relaxed ${
                        isSelected ? 'text-[#0369a1]/80' : 'text-gray-500'
                      }`}>
                        {option.description}
                      </p>
                    )}
                  </div>

                  {/* Checkmark for selected */}
                  {isSelected && (
                    <div className="ml-3 flex-shrink-0">
                      <div className="w-6 h-6 rounded-full bg-[#32b5f7] flex items-center justify-center">
                        <i className="fa-solid fa-check text-white text-xs" />
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>

        {/* Multi-select hint */}
        {question.type === 'multi' && question.maxSelections && (
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1.5">
            <i className="fa-solid fa-hand-pointer" />
            Select up to {question.maxSelections} options
            {Array.isArray(localAnswer) && localAnswer.length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-[#32b5f7]/10 text-[#32b5f7] rounded-full font-medium">
                {localAnswer.length} selected
              </span>
            )}
          </p>
        )}

        {/* Info Box - Why We Ask */}
        {question.whyWeAsk && (
          <div className="mt-6 p-4 bg-[#f0f9ff] rounded-xl flex gap-3">
            <i className="fa-solid fa-circle-info text-[#32b5f7] mt-0.5" />
            <div>
              <h4 className="text-xs font-semibold text-[#0369a1] mb-1">
                Why we ask this:
              </h4>
              <p className="text-xs text-[#0c4a6e] leading-relaxed">
                {question.whyWeAsk}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="flex gap-3">
            {/* Back Button */}
            {!isFirst && (
              <button
                onClick={onBack}
                className="flex-1 py-3.5 px-4 rounded-xl text-[15px] font-semibold text-gray-500 bg-white border border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-300 transition-all"
              >
                <i className="fa-solid fa-chevron-left text-sm" />
                Back
              </button>
            )}

            {/* Skip Button */}
            <button
              onClick={onSkip}
              className="flex-1 py-3.5 px-4 rounded-xl text-[15px] font-semibold text-gray-400 bg-white border border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-500 transition-all"
            >
              Skip
              <i className="fa-solid fa-forward text-sm" />
            </button>

            {/* Continue Button */}
            <button
              onClick={onNext}
              disabled={!canContinue()}
              className={`flex-[1.5] py-3.5 px-4 rounded-xl text-[15px] font-semibold text-white flex items-center justify-center gap-2 transition-all ${
                canContinue()
                  ? 'bg-[#32b5f7] hover:bg-[#2196d9] hover:shadow-lg hover:shadow-[#32b5f7]/30'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {isLast ? 'Finish' : 'Continue'}
              <i className={`fa-solid ${isLast ? 'fa-check' : 'fa-chevron-right'} text-sm`} />
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-6">
        <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5 mb-4">
          <i className="fa-solid fa-shield-halved" />
          Your responses are encrypted and used only for program matching
        </p>
        <div className="flex items-center justify-center gap-6 text-xs text-gray-400">
          <a href="#" className="hover:text-gray-600 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-gray-600 transition-colors">Need Help?</a>
          <a href="#" className="hover:text-gray-600 transition-colors">How it Works</a>
        </div>
      </div>
    </motion.div>
  );
};
