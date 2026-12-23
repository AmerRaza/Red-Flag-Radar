import { useState, useEffect } from 'react';
import { shouldShowNudge, markNudgeShown } from '../db/calibration';

const NUDGES = [
  "Is this a pattern across time, or the same moment from a new angle?",
  "Would this explanation hold up if it happened a fifth time?",
  "What would you tell a friend if they described this to you?",
  "Are you focusing on what happened, or how you wish it had gone?",
  "Does this feel like an exception, or part of a larger pattern?",
];

export default function CalibrationNudge() {
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeText, setNudgeText] = useState('');

  useEffect(() => {
    checkNudge();
  }, []);

  const checkNudge = async () => {
    const shouldShow = await shouldShowNudge();
    if (shouldShow) {
      const randomNudge = NUDGES[Math.floor(Math.random() * NUDGES.length)];
      setNudgeText(randomNudge);
      setShowNudge(true);
    }
  };

  const handleDismiss = async () => {
    await markNudgeShown();
    setShowNudge(false);
  };

  if (!showNudge) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 safe-top">
      <div className="bg-[#E8F0EE] border-b border-teal/30 shadow-sm p-4">
        <div className="max-w-lg mx-auto">
          <p className="text-sm text-ink mb-3">
            <strong>A moment to reflect:</strong> {nudgeText}
          </p>
          <button
            onClick={handleDismiss}
            className="text-sm text-teal font-medium tap-target"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
