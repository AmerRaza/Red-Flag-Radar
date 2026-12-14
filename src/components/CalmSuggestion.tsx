import { useState } from 'react';
import { getCalmAdvice, type CalmAdvice } from '../utils/aiLocal';

interface CalmSuggestionProps {
  situation: string;
  tactic: string;
  personName: string;
  personIntro: string;
}

export default function CalmSuggestion({ situation, tactic, personName, personIntro }: CalmSuggestionProps) {
  const [advice, setAdvice] = useState<CalmAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleGenerate = async () => {
    if (advice) {
      setExpanded(!expanded);
      return;
    }
    setLoading(true);
    try {
      const result = await getCalmAdvice(situation, tactic, personName, personIntro);
      setAdvice(result);
      setExpanded(true);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="mt-2">
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="w-full py-2 px-3 rounded-lg bg-[#DCE8E4] border border-[#3F6E64]/30 text-[#3F6E64] text-xs font-medium cursor-pointer hover:bg-[#D0E0DC] transition-colors disabled:opacity-50"
        style={{ fontFamily: 'inherit', minHeight: '36px' }}
      >
        {loading ? 'Thinking...' : expanded ? 'Hide suggestion' : 'How to handle this calmly'}
      </button>

      {expanded && advice && (
        <div className="mt-2 bg-[#F4F8F6] border border-[#3F6E64]/20 rounded-lg p-3 space-y-2.5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-0.5">
              Say this calmly
            </div>
            <div className="text-xs text-[#262220] leading-relaxed italic">
              "{advice.response}"
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-0.5">
              Next step
            </div>
            <div className="text-xs text-[#262220] leading-relaxed">
              {advice.nextStep}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-0.5">
              Stay grounded
            </div>
            <div className="text-xs text-[#3F6E64] leading-relaxed font-medium">
              {advice.mindset}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
