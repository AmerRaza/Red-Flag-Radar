import { useState } from 'react';

const STORAGE_KEY = 'red-flag-radar-onboarded';

const steps = [
  {
    icon: (
      <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="22" stroke="#3F6E64" strokeWidth="2" fill="#DCE8E4" />
        <path d="M24 14v10l7 4" stroke="#3F6E64" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Track patterns over time',
    description: 'Log moments as they happen. The shape emerges gradually — not from any single event.',
  },
  {
    icon: (
      <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="22" stroke="#B1503A" strokeWidth="2" fill="#FDF6F4" />
        <circle cx="24" cy="24" r="8" fill="#B1503A" opacity="0.3"/>
        <circle cx="24" cy="24" r="4" fill="#B1503A"/>
      </svg>
    ),
    title: 'Name what you notice',
    description: 'Tag patterns like gaslighting or guilt-tripping. Use the scripts when you need them.',
  },
  {
    icon: (
      <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="22" stroke="#3F6E64" strokeWidth="2" fill="#DCE8E4" />
        <path d="M16 24l5 5 11-11" stroke="#3F6E64" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'This is your journal',
    description: 'Everything stays on your device. No accounts, no cloud. This is for you alone.',
  },
];

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      setIsExiting(true);
      setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, 'true');
        onComplete();
      }, 300);
    }
  };

  const handleSkip = () => {
    setIsExiting(true);
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, 'true');
      onComplete();
    }, 300);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#F7F4EE] flex flex-col transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Skip button */}
      <div className="flex justify-end p-4">
        <button
          onClick={handleSkip}
          className="text-sm text-[#655C54] px-4 py-2 rounded-lg hover:bg-[#E4DDCE] transition-colors"
          style={{ minHeight: '44px' }}
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 max-w-md mx-auto text-center">
        <div className="mb-8 transition-transform duration-300" style={{ transform: 'scale(1)' }}>
          {steps[step].icon}
        </div>

        <h2
          className="text-2xl font-semibold mb-3 text-[#262220]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          {steps[step].title}
        </h2>

        <p className="text-[#655C54] leading-relaxed mb-12 max-w-sm">
          {steps[step].description}
        </p>

        {/* Dots */}
        <div className="flex gap-2 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-6 bg-[#3F6E64]' : 'w-1.5 bg-[#D9D4CC]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom action */}
      <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <button
          onClick={handleNext}
          className="w-full py-4 rounded-xl bg-[#3F6E64] text-white font-semibold text-sm hover:bg-[#345D54] transition-colors"
          style={{ fontFamily: 'inherit', minHeight: '52px' }}
        >
          {step < steps.length - 1 ? 'Next' : "Let's go"}
        </button>
      </div>
    </div>
  );
}

export function shouldShowOnboarding(): boolean {
  return !localStorage.getItem(STORAGE_KEY);
}
