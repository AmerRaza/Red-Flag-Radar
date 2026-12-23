import { useState } from 'react';
import { TACTICS, getTacticById } from '../data/tactics';
import { OUTCOMES } from '../data/constants';
import { haptic } from '../utils/haptics';
import { getAISuggestion } from '../utils/aiLocal';
import { isVoiceSupported, startRecording, stopRecording } from '../utils/voiceMemo';

const INK = '#262220';

type FlagType = 'red' | 'green' | 'none';

interface AddEntryModalProps {
  onClose: () => void;
  onSave: (entryData: any) => void;
}

const REFLECTION_QUESTIONS: Record<string, string[]> = {
  gaslighting: [
    "What specifically did you hear or see that's being denied?",
    "Did anyone else witness this? Would they confirm your version?",
    "How did you feel when your memory was questioned?",
  ],
  goalposts: [
    "What was the original condition you were asked to meet?",
    "What new condition appeared after you met it?",
    "How many times has the target moved?",
  ],
  unauthorized: [
    "What was the agreed budget or scope?",
    "How much was actually spent or done without approval?",
    "What specific boundary was crossed?",
  ],
  'boundary-break': [
    "What was the boundary you clearly set beforehand?",
    "How did they cross it? Be specific.",
    "Did they acknowledge the boundary before breaking it?",
  ],
  bandwagon: [
    "Who specifically is 'everyone'? Can they name names?",
    "Did you ask for specific examples or names?",
    "Was this pressure or genuine feedback?",
  ],
  toneshift: [
    "What was the original issue about?",
    "How big was the reaction compared to the issue?",
    "Did you feel safe expressing yourself after that?",
  ],
  guilt: [
    "What did they say they sacrificed or gave up?",
    "Does their sacrifice actually relate to your current request?",
    "Did they skip your point entirely?",
  ],
  silent: [
    "How long has the silence lasted?",
    "Have you tried reaching out? What happened?",
    "Is this the first time or part of a pattern?",
  ],
  lovebomb: [
    "How intense was the affection initially?",
    "When did it change? What triggered the shift?",
    "Do you feel like you're walking on eggshells now?",
  ],
};

const DEFAULT_QUESTIONS = [
  "What exactly happened? Walk through it step by step.",
  "How did it make you feel in the moment?",
  "What boundary, if any, was crossed?",
  "Is this the first time, or has it happened before?",
];

export default function AddEntryModal({ onClose, onSave }: AddEntryModalProps) {
  const [text, setText] = useState('');
  const [flagType, setFlagType] = useState<FlagType>('red');
  const [tactic, setTactic] = useState('');
  const [outcome, setOutcome] = useState(OUTCOMES[0] as string);
  const [feeling, setFeeling] = useState('');
  const [impact, setImpact] = useState<'' | 'low' | 'medium' | 'high'>('');
  const [suggestion, setSuggestion] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [showReflection, setShowReflection] = useState(false);
  const [reflectionAnswers, setReflectionAnswers] = useState<string[]>(['', '', '', '']);
  const [reflectionStep, setReflectionStep] = useState(0);

  const isRed = flagType === 'red';
  const isGreen = flagType === 'green';

  const reflectionQuestions = tactic ? (REFLECTION_QUESTIONS[tactic] || DEFAULT_QUESTIONS) : DEFAULT_QUESTIONS;

  async function getSuggestion() {
    if (!text.trim()) return;
    setLoading(true);
    setError(false);
    setSuggestion(null);
    try {
      const data = await getAISuggestion(text);
      setSuggestion(data);
      if (data.tactic && TACTICS.find(t => t.id === data.tactic)) {
        setTactic(data.tactic);
      }
    } catch (e) {
      setError(true);
    }
    setLoading(false);
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
      setIsRecording(false);
      setRecordingDuration(0);
    } else {
      setIsRecording(true);
      startRecording(
        (transcript) => setText(prev => prev ? prev + ' ' + transcript : transcript),
        (seconds) => setRecordingDuration(seconds),
        () => {
          setIsRecording(false);
          setRecordingDuration(0);
        }
      );
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartReflection = () => {
    if (isRed && text.trim()) {
      setShowReflection(true);
      setReflectionStep(0);
      setReflectionAnswers(['', '', '', '']);
    }
  };

  const handleReflectionNext = () => {
    if (reflectionStep < reflectionQuestions.length - 1) {
      setReflectionStep(reflectionStep + 1);
    } else {
      const reflectionText = reflectionQuestions
        .map((q, i) => `${q}\n→ ${reflectionAnswers[i] || 'Not answered'}`)
        .join('\n\n');
      const combinedText = text.trim() + '\n\n--- Reflection ---\n' + reflectionText;
      setText(combinedText);
      setShowReflection(false);
      setReflectionStep(0);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    haptic('success');
    onSave({
      freeTextDescription: text.trim(),
      flagType: flagType,
      tacticTag: isRed ? (tactic || null) : null,
      outcome: isRed ? (outcome || null) : null,
      feeling: feeling.trim(),
      impact: (impact || null) as 'low' | 'medium' | 'high' | null,
      date: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-[rgba(38,34,32,0.5)] flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FFFFFF] rounded-t-2xl sm:rounded-2xl w-full sm:w-[480px] max-h-[92dvh] overflow-y-auto shadow-2xl"
        style={{ fontFamily: "'Inter', sans-serif", color: INK, paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-3 border-b border-[#E4DDCE] sticky top-0 bg-white z-10">
          <div className="font-fraunces font-semibold text-lg" style={{ fontFamily: "'Fraunces', serif" }}>
            Log an entry
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F7F4EE] transition-colors text-[#655C54]"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Guided Reflection Mode */}
        {showReflection ? (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-[#3F6E64]">
                Step {reflectionStep + 1} of {reflectionQuestions.length}
              </div>
              <button
                onClick={() => setShowReflection(false)}
                className="text-xs text-[#655C54] hover:text-[#262220]"
              >
                Skip reflection
              </button>
            </div>

            <div className="bg-[#DCE8E4] border border-[#3F6E64]/30 rounded-xl p-4">
              <div className="text-sm font-medium text-[#262220] leading-relaxed">
                {reflectionQuestions[reflectionStep]}
              </div>
            </div>

            <textarea
              value={reflectionAnswers[reflectionStep]}
              onChange={(e) => {
                const newAnswers = [...reflectionAnswers];
                newAnswers[reflectionStep] = e.target.value;
                setReflectionAnswers(newAnswers);
              }}
              rows={3}
              placeholder="Be as specific as you can..."
              className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64] resize-vertical"
              style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '80px' }}
              autoFocus
            />

            <div className="flex gap-3">
              {reflectionStep > 0 && (
                <button
                  onClick={() => setReflectionStep(reflectionStep - 1)}
                  className="flex-1 py-3 rounded-xl border border-[#E4DDCE] bg-transparent text-[#655C54] font-medium text-sm"
                  style={{ fontFamily: 'inherit', minHeight: '48px' }}
                >
                  Back
                </button>
              )}
              <button
                onClick={handleReflectionNext}
                className="flex-1 py-3 rounded-xl border-none bg-[#3F6E64] text-white font-semibold text-sm"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                {reflectionStep < reflectionQuestions.length - 1 ? 'Next' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          /* Normal Form */
          <div className="p-5 space-y-4">
            {/* Flag Type Selector */}
            <div>
              <label className="text-xs font-medium text-[#655C54] block mb-2">How would you categorize this?</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => { setFlagType('red'); setTactic(''); setOutcome(''); }}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-3 px-2 sm:px-3 rounded-xl border-2 text-sm font-medium whitespace-nowrap transition-all ${
                    isRed
                      ? 'border-[#B1503A] bg-[#FDF6F4] text-[#B1503A]'
                      : 'border-[#E4DDCE] bg-transparent text-[#655C54] hover:border-[#B1503A]/50'
                  }`}
                  style={{ minHeight: '48px' }}
                >
                  <span aria-hidden="true">🔴</span>
                  <span>Red flag</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setFlagType('green'); setTactic(''); setOutcome(''); }}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-3 px-2 sm:px-3 rounded-xl border-2 text-sm font-medium whitespace-nowrap transition-all ${
                    isGreen
                      ? 'border-[#5E7C4F] bg-[#F4F7F2] text-[#5E7C4F]'
                      : 'border-[#E4DDCE] bg-transparent text-[#655C54] hover:border-[#5E7C4F]/50'
                  }`}
                  style={{ minHeight: '48px' }}
                >
                  <span aria-hidden="true">🟢</span>
                  <span>Green flag</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setFlagType('none'); setTactic(''); setOutcome(''); }}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-3 px-2 sm:px-3 rounded-xl border-2 text-sm font-medium whitespace-nowrap transition-all ${
                    flagType === 'none'
                      ? 'border-[#3F6E64] bg-[#DCE8E4] text-[#3F6E64]'
                      : 'border-[#E4DDCE] bg-transparent text-[#655C54] hover:border-[#3F6E64]/50'
                  }`}
                  style={{ minHeight: '48px' }}
                >
                  <span aria-hidden="true">📝</span>
                  <span>Note</span>
                </button>
              </div>
            </div>

            {/* What happened with voice */}
            <div>
              <label className="text-xs font-medium text-[#655C54] block mb-1.5">What happened (plain facts)</label>
              <div className="relative">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={3}
                  placeholder="Describe what was said or done, as plainly as you can."
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64] resize-vertical"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '100px' }}
                />
                {isVoiceSupported() && (
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={`absolute right-3 bottom-3 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isRecording
                        ? 'bg-[#B1503A] text-white animate-pulse'
                        : 'bg-[#DCE8E4] text-[#3F6E64] hover:bg-[#D0E0DC]'
                    }`}
                    title={isRecording ? 'Stop recording' : 'Record voice'}
                  >
                    {isRecording ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
              {isRecording && (
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#B1503A] animate-pulse" />
                  <span className="text-xs text-[#B1503A] font-medium">
                    Recording... {formatDuration(recordingDuration)}
                  </span>
                </div>
              )}
            </div>

            {/* AI Suggestion - only for red flags */}
            {isRed && (
              <button
                onClick={getSuggestion}
                disabled={!text.trim() || loading}
                className="w-full py-3 rounded-xl text-sm font-medium text-[#3F6E64] bg-[#DCE8E4] border border-[#3F6E64]/30 cursor-pointer disabled:opacity-40 hover:bg-[#D0E0DC] transition-colors"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                {loading ? 'Thinking…' : '✨ Get AI pattern suggestion'}
              </button>
            )}

            {/* Guided Reflection - only for red flags with text */}
            {isRed && text.trim() && !showReflection && (
              <button
                onClick={handleStartReflection}
                className="w-full py-3 rounded-xl text-sm font-medium text-[#655C54] bg-[#F7F4EE] border border-[#E4DDCE] cursor-pointer hover:bg-[#EFEAE0] transition-colors"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                🪞 Guide me through this
              </button>
            )}

            {error && !suggestion && (
              <div className="text-xs text-[#B1503A] p-3 rounded-lg bg-[#FDF2F0]">
                Couldn't reach the AI suggestion right now — using local pattern matching instead.
              </div>
            )}

            {suggestion && !error && (
              <div className="bg-[#DCE8E4] border border-[#3F6E64]/30 rounded-xl p-4 text-sm">
                <div className="font-semibold text-[#262220]">
                  {suggestion.tactic === 'unsure'
                    ? 'No clear match'
                    : `Resembles: ${getTacticById(suggestion.tactic)?.name}`}
                  {typeof suggestion.confidence === 'number' && (
                    <span className="text-[#655C54] font-normal ml-1">
                      · {Math.round(suggestion.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
                <div className="text-[#655C54] mt-2 leading-relaxed">{suggestion.reasoning}</div>
                <div className="text-[#655C54] text-xs italic mt-2 opacity-75">
                  This is a suggestion, not a verdict — one moment is never proof on its own.
                </div>
              </div>
            )}

            {/* Red flag specific fields */}
            {isRed && (
              <>
                <div>
                  <label className="text-xs font-medium text-[#655C54] block mb-1.5">Tag it yourself (or adjust the suggestion)</label>
                  <select
                    value={tactic}
                    onChange={(e) => setTactic(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64]"
                    style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23655C54' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '40px' }}
                  >
                    <option value="">No tag / not sure</option>
                    {TACTICS.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#655C54] block mb-1.5">How did it end?</label>
                  <select
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64]"
                    style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23655C54' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '40px' }}
                  >
                    {OUTCOMES.map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-medium text-[#655C54] block mb-1.5">How did you feel after? (one word is fine)</label>
              <input
                value={feeling}
                onChange={(e) => setFeeling(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64]"
                placeholder="e.g. drained, relieved, heard"
                style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px' }}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#655C54] block mb-1.5">Impact on you (optional)</label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                ] as const).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setImpact(impact === opt.value ? '' : opt.value)}
                    className="py-2.5 px-2 rounded-xl border text-sm font-medium transition-colors"
                    style={{
                      borderColor: impact === opt.value ? (opt.value === 'high' ? '#B1503A' : opt.value === 'medium' ? '#D97706' : '#4A7A5C') : '#E4DDCE',
                      backgroundColor: impact === opt.value ? (opt.value === 'high' ? '#FDF2F0' : opt.value === 'medium' ? '#FFFBEB' : '#EDF5F1') : '#F7F4EE',
                      color: impact === opt.value ? (opt.value === 'high' ? '#B1503A' : opt.value === 'medium' ? '#92400E' : '#4A7A5C') : '#655C54',
                      minHeight: '44px',
                      fontFamily: 'inherit',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-[#655C54] mt-1.5">
                {impact === 'low' ? 'Low impact — probably not worth extra worry.' : impact === 'medium' ? 'Medium impact — notice if it repeats.' : impact === 'high' ? 'High impact — worth attention and care.' : 'Low impact can be a sign to let it go.'}
              </div>
            </div>
          </div>
        )}

        {/* Actions - Sticky bottom */}
        {!showReflection && (
          <div className="sticky bottom-0 bg-white p-5 pt-3 border-t border-[#E4DDCE] flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3.5 rounded-xl border border-[#E4DDCE] bg-transparent text-[#655C54] font-medium text-sm cursor-pointer hover:bg-[#F7F4EE] transition-colors"
              style={{ fontFamily: 'inherit', minHeight: '48px' }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!text.trim()}
              className="flex-1 py-3.5 rounded-xl border-none bg-[#3F6E64] text-white font-semibold text-sm cursor-pointer disabled:opacity-40 hover:bg-[#345D54] transition-colors"
              style={{ fontFamily: 'inherit', minHeight: '48px' }}
            >
              Save entry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
