import { useState, useCallback } from 'react';
import { verifyPin } from '../utils/pin';
import { haptic } from '../utils/haptics';

interface LockScreenProps {
  onUnlock: () => void;
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  const handleDigit = useCallback((digit: string) => {
    if (pin.length >= 6) return;
    haptic('light');
    const newPin = pin + digit;
    setPin(newPin);
    setError(false);

    if (newPin.length === 4 || newPin.length === 6) {
      setTimeout(async () => {
        const valid = await verifyPin(newPin);
        if (valid) {
          haptic('success');
          onUnlock();
        } else {
          haptic('error');
          setError(true);
          setShaking(true);
          setTimeout(() => {
            setShaking(false);
            setPin('');
          }, 500);
        }
      }, 100);
    }
  }, [pin, onUnlock]);

  const handleDelete = useCallback(() => {
    haptic('light');
    setPin(p => p.slice(0, -1));
    setError(false);
  }, []);

  const dots = Array.from({ length: 6 }, (_, i) => (
    <div
      key={i}
      className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
        i < pin.length
          ? 'bg-[#3F6E64] border-[#3F6E64] scale-110'
          : 'bg-transparent border-[#E4DDCE]'
      }`}
    />
  ));

  return (
    <div className="fixed inset-0 z-[100] bg-paper flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <div className="mb-8">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="28" fill="#DCE8E4" />
          <circle cx="32" cy="28" r="8" stroke="#3F6E64" strokeWidth="2.5" fill="none" />
          <path d="M20 44c0-6.627 5.373-12 12-12s12 5.373 12 12" stroke="#3F6E64" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      <div className="text-sm text-[#655C54] mb-6">Enter PIN to unlock</div>

      {/* PIN dots */}
      <div className={`flex gap-3 mb-8 ${shaking ? 'animate-shake' : ''}`}>
        {dots}
      </div>

      {error && (
        <div className="text-xs text-[#B1503A] mb-4 animate-fade-in">Incorrect PIN. Try again.</div>
      )}

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-[240px]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            onClick={() => handleDigit(digit)}
            className="h-14 rounded-xl bg-white border border-[#E4DDCE] text-[#262220] text-xl font-medium active:bg-[#DCE8E4] transition-colors"
          >
            {digit}
          </button>
        ))}
        <div />
        <button
          onClick={() => handleDigit('0')}
          className="h-14 rounded-xl bg-white border border-[#E4DDCE] text-[#262220] text-xl font-medium active:bg-[#DCE8E4] transition-colors"
        >
          0
        </button>
        <button
          onClick={handleDelete}
          className="h-14 rounded-xl bg-transparent border border-transparent text-[#655C54] text-sm active:bg-[#F7F4EE] transition-colors"
        >
          <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-12px); }
          40% { transform: translateX(12px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </div>
  );
}
