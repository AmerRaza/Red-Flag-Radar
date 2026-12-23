import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPerson, createEntry, updateEntry, getEntry } from '../db';
import { TACTICS, getTacticById } from '../data/tactics';
import { getAISuggestion } from '../utils/aiLocal';
import { isVoiceSupported, startRecording, stopRecording } from '../utils/voiceMemo';

export default function EntryFormView() {
  const navigate = useNavigate();
  const { personId, entryId } = useParams<{ personId: string; entryId?: string }>();
  const [person, setPerson] = useState<any>(null);
  const [formData, setFormData] = useState({
    freeTextDescription: '',
    flagType: 'red' as 'red' | 'green' | 'none',
    tacticTag: '' as string,
    outcome: '' as 'Acknowledged' | 'Denied' | 'Escalated' | 'Just dropped' | '',
    feeling: '',
    impact: '' as '' | 'low' | 'medium' | 'high',
    date: new Date().toISOString().split('T')[0],
  });
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [safetyAlert, setSafetyAlert] = useState(false);
  const [originalCreatedAt, setOriginalCreatedAt] = useState<string | null>(null);
  const [showReflection, setShowReflection] = useState(false);
  const [reflectionAnswers, setReflectionAnswers] = useState<string[]>(['', '', '', '']);
  const [reflectionStep, setReflectionStep] = useState(0);

  useEffect(() => {
    if (personId) {
      loadPerson();
    }
    if (entryId) {
      loadEntry();
    }
  }, [personId, entryId]);

  const loadPerson = async () => {
    const personData = await getPerson(personId!);
    setPerson(personData);
  };

  const loadEntry = async () => {
    const entryData = await getEntry(entryId!);
    if (entryData) {
      setOriginalCreatedAt(entryData.createdAt);
      setFormData({
        freeTextDescription: entryData.freeTextDescription,
        flagType: entryData.flagType,
        tacticTag: entryData.tacticTag || '',
        outcome: entryData.outcome || '',
        feeling: entryData.feeling,
        impact: (entryData.impact as any) || '',
        date: entryData.date.split('T')[0],
      });
    }
  };

  // Safety-tier keyword detection
  useEffect(() => {
    const safetyKeywords = ['afraid', 'hit', 'threatened', "won't let me leave", 'took my phone', 'took my keys', 'took my money', 'scared', 'fear', 'abuse', 'violent'];
    const text = formData.freeTextDescription.toLowerCase();
    const hasSafetyConcern = safetyKeywords.some(keyword => text.includes(keyword));
    setSafetyAlert(hasSafetyConcern);
  }, [formData.freeTextDescription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const entryData = {
      personId: personId!,
      date: formData.date,
      freeTextDescription: formData.freeTextDescription,
      flagType: formData.flagType,
      tacticTag: formData.flagType === 'red' ? formData.tacticTag || null : null,
      outcome: formData.flagType === 'red' ? formData.outcome || null : null,
      feeling: formData.feeling,
      impact: (formData.impact || null) as 'low' | 'medium' | 'high' | null,
    };

    if (entryId) {
      await updateEntry({ ...entryData, id: entryId, createdAt: originalCreatedAt || new Date().toISOString() });
    } else {
      await createEntry(entryData);
    }

    navigate(`/person/${personId}`);
  };

  const handleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
      setIsRecording(false);
      setRecordingDuration(0);
    } else {
      setIsRecording(true);
      startRecording(
        (transcript) => setFormData(prev => ({ ...prev, freeTextDescription: prev.freeTextDescription ? prev.freeTextDescription + ' ' + transcript : transcript })),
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

  const reflectionQuestions = formData.tacticTag ? (REFLECTION_QUESTIONS[formData.tacticTag] || DEFAULT_QUESTIONS) : DEFAULT_QUESTIONS;

  const handleStartReflection = () => {
    setShowReflection(true);
    setReflectionStep(0);
    setReflectionAnswers(['', '', '', '']);
  };

  const handleReflectionNext = () => {
    if (reflectionStep < reflectionQuestions.length - 1) {
      setReflectionStep(reflectionStep + 1);
    } else {
      const reflectionText = reflectionQuestions
        .map((q, i) => `${q}\n→ ${reflectionAnswers[i] || 'Not answered'}`)
        .join('\n\n');
      const combinedText = formData.freeTextDescription.trim() + '\n\n--- Reflection ---\n' + reflectionText;
      setFormData({ ...formData, freeTextDescription: combinedText });
      setShowReflection(false);
      setReflectionStep(0);
    }
  };

  const handleAiSuggestion = async () => {
    if (!formData.freeTextDescription.trim()) return;
    
    setLoadingAi(true);
    try {
      const suggestion = await getAISuggestion(formData.freeTextDescription);
      setAiSuggestion(suggestion);
    } catch (error) {
      console.error('AI suggestion failed:', error);
    } finally {
      setLoadingAi(false);
    }
  };

  const applyAiSuggestion = () => {
    if (aiSuggestion?.tactic) {
      setFormData({ ...formData, tacticTag: aiSuggestion.tactic });
      setAiSuggestion(null);
    }
  };

  if (!person) {
    return (
      <div className="min-h-screen bg-paper p-4 flex items-center justify-center">
        <p className="text-ink/60">Loading...</p>
      </div>
    );
  }

  const isRed = formData.flagType === 'red';
  const isGreen = formData.flagType === 'green';

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 bg-paper/95 backdrop-blur-sm border-b border-ink/10 safe-top z-30">
        <div className="max-w-lg mx-auto px-4 py-4">
          <button
            onClick={() => navigate(`/person/${personId}`)}
            className="text-ink/60 font-medium tap-target mb-2 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Cancel
          </button>
          <h1 className="text-2xl font-fraunces font-semibold">
            {entryId ? 'Edit entry' : 'Log entry'}
          </h1>
          <p className="text-ink/60 text-sm">{person.name}</p>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Date */}
          <div>
            <label htmlFor="date" className="block text-sm font-medium mb-2">
              Date
            </label>
            <input
              type="date"
              id="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-ink/20 bg-paper focus:outline-none focus:ring-2 focus:ring-teal/50 tap-target"
            />
          </div>

          {/* What happened */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              What happened?
            </label>
            {showReflection ? (
              <div className="space-y-4">
                <div className="bg-teal/10 border border-teal/30 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-teal">
                      Step {reflectionStep + 1} of {reflectionQuestions.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowReflection(false)}
                      className="text-xs text-ink/60 hover:text-ink"
                    >
                      Skip
                    </button>
                  </div>
                  <p className="text-sm font-medium">{reflectionQuestions[reflectionStep]}</p>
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
                  className="w-full px-4 py-3 rounded-lg border border-ink/20 bg-paper focus:outline-none focus:ring-2 focus:ring-teal/50 min-h-24"
                />
                <div className="flex gap-2">
                  {reflectionStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setReflectionStep(reflectionStep - 1)}
                      className="flex-1 py-3 px-4 border border-ink/20 rounded-lg font-medium text-sm"
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReflectionNext}
                    className="flex-1 py-3 px-4 bg-teal text-white rounded-lg font-medium text-sm"
                  >
                    {reflectionStep < reflectionQuestions.length - 1 ? 'Next' : 'Done'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <textarea
                  id="description"
                  value={formData.freeTextDescription}
                  onChange={(e) => setFormData({ ...formData, freeTextDescription: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-ink/20 bg-paper focus:outline-none focus:ring-2 focus:ring-teal/50 tap-target min-h-32 pr-12"
                  placeholder="Describe what happened..."
                  required
                />
                {isVoiceSupported() && (
                  <button
                    type="button"
                    onClick={handleVoiceInput}
                    className={`absolute right-3 bottom-3 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isRecording
                        ? 'bg-red-flag text-white animate-pulse'
                        : 'bg-teal/10 text-teal hover:bg-teal/20'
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
            )}
            {isRecording && !showReflection && (
              <div className="flex items-center gap-2 mt-1.5">
                <div className="w-2 h-2 rounded-full bg-red-flag animate-pulse" />
                <span className="text-xs text-red-flag font-medium">
                  Recording... {formatDuration(recordingDuration)}
                </span>
              </div>
            )}
          </div>

          {/* Safety alert */}
          {safetyAlert && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-900">
                <strong>Note:</strong> This entry includes language that may indicate safety concerns. 
                This is different from the relationship patterns this app tracks. 
                If you feel unsafe, consider reaching out to a domestic violence hotline or advocate.
              </p>
              <a
                href="https://www.thehotline.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-amber-700 underline mt-2 inline-block"
              >
                National Domestic Violence Hotline →
              </a>
            </div>
          )}

          {/* Flag type */}
          <div>
            <label className="block text-sm font-medium mb-3">
              How would you categorize this?
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, flagType: 'red', tacticTag: '', outcome: '' })}
                className={`py-3 px-2 sm:px-4 rounded-lg border-2 tap-target font-medium text-xs sm:text-sm whitespace-nowrap transition-colors ${
                  isRed ? 'border-red-flag bg-red-flag/10 text-red-flag' : 'border-ink/20 bg-paper'
                }`}
              >
                Red flag
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, flagType: 'green', tacticTag: '', outcome: '' })}
                className={`py-3 px-2 sm:px-4 rounded-lg border-2 tap-target font-medium text-xs sm:text-sm whitespace-nowrap transition-colors ${
                  isGreen ? 'border-green-flag bg-green-flag/10 text-green-flag' : 'border-ink/20 bg-paper'
                }`}
              >
                Green flag
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, flagType: 'none', tacticTag: '', outcome: '' })}
                className={`py-3 px-2 sm:px-4 rounded-lg border-2 tap-target font-medium text-xs sm:text-sm whitespace-nowrap transition-colors ${
                  formData.flagType === 'none' ? 'border-teal bg-teal/10 text-teal' : 'border-ink/20 bg-paper'
                }`}
              >
                Just a note
              </button>
            </div>
          </div>

          {/* Red flag specific fields */}
          {isRed && (
            <>
              <div>
                <label htmlFor="tactic" className="block text-sm font-medium mb-2">
                  Pattern (optional)
                </label>
                <select
                  id="tactic"
                  value={formData.tacticTag}
                  onChange={(e) => setFormData({ ...formData, tacticTag: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-ink/20 bg-paper focus:outline-none focus:ring-2 focus:ring-teal/50 tap-target"
                >
                  <option value="">Not sure</option>
                  {TACTICS.map(tactic => (
                    <option key={tactic.id} value={tactic.id}>{tactic.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="outcome" className="block text-sm font-medium mb-2">
                  What happened when you raised it?
                </label>
                <select
                  id="outcome"
                  value={formData.outcome}
                  onChange={(e) => setFormData({ ...formData, outcome: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-lg border border-ink/20 bg-paper focus:outline-none focus:ring-2 focus:ring-teal/50 tap-target"
                >
                  <option value="">Select outcome</option>
                  <option value="Acknowledged">Acknowledged</option>
                  <option value="Denied">Denied</option>
                  <option value="Escalated">Escalated</option>
                  <option value="Just dropped">Just dropped it</option>
                </select>
              </div>

              {/* AI suggestion */}
              {formData.freeTextDescription && (
                <div className="space-y-2">
                  {!aiSuggestion ? (
                    <button
                      type="button"
                      onClick={handleAiSuggestion}
                      disabled={loadingAi}
                      className="w-full py-3 px-4 rounded-lg border border-teal/30 text-teal tap-target font-medium disabled:opacity-50"
                    >
                      {loadingAi ? 'Analyzing...' : '✨ Get AI pattern suggestion'}
                    </button>
                  ) : (
                    <div className="bg-teal/10 border border-teal/30 rounded-lg p-4">
                      <p className="text-sm mb-2">
                        <strong>Suggestion:</strong> This may resemble{' '}
                        <em>{getTacticById(aiSuggestion.tactic)?.name}</em>
                      </p>
                      {aiSuggestion.reasoning && (
                        <p className="text-xs text-ink/60 mb-3">{aiSuggestion.reasoning}</p>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={applyAiSuggestion}
                          className="flex-1 py-2 px-4 bg-teal text-white rounded-lg tap-target font-medium text-sm"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => setAiSuggestion(null)}
                          className="flex-1 py-2 px-4 border border-ink/20 rounded-lg tap-target font-medium text-sm"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}
                  {!showReflection && (
                    <button
                      type="button"
                      onClick={handleStartReflection}
                      className="w-full py-3 px-4 rounded-lg border border-ink/20 text-ink/60 tap-target font-medium text-sm hover:bg-ink/5"
                    >
                      🪞 Guide me through this
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {/* Feeling */}
          <div>
            <label htmlFor="feeling" className="block text-sm font-medium mb-2">
              How did this make you feel? (optional)
            </label>
            <input
              type="text"
              id="feeling"
              value={formData.feeling}
              onChange={(e) => setFormData({ ...formData, feeling: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-ink/20 bg-paper focus:outline-none focus:ring-2 focus:ring-teal/50 tap-target"
              placeholder="e.g., confused, hurt, relieved"
            />
          </div>

          {/* Impact */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Impact on you (optional)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { value: 'low', label: 'Low', hint: 'Low impact — no need to over-worry' },
                { value: 'medium', label: 'Medium', hint: 'Noticeable impact' },
                { value: 'high', label: 'High', hint: 'High impact — worth attention' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, impact: formData.impact === opt.value ? '' : opt.value })}
                  className={`py-3 px-3 rounded-lg border-2 tap-target text-sm font-medium transition-colors ${
                    formData.impact === opt.value
                      ? opt.value === 'high'
                        ? 'border-red-flag bg-red-flag/10 text-red-flag'
                        : opt.value === 'medium'
                          ? 'border-amber-500 bg-amber-50 text-amber-700'
                          : 'border-green-flag bg-green-flag/10 text-green-flag'
                      : 'border-ink/20 bg-paper text-ink/70'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink/60 mt-2">
              {formData.impact === 'low'
                ? 'Low impact — probably not something to worry about right now.'
                : formData.impact === 'medium'
                  ? 'Medium impact — worth noticing if it repeats.'
                  : formData.impact === 'high'
                    ? 'High impact — take it seriously and take care of yourself.'
                    : 'If impact is low, it may be irrelevant and not worth extra worry.'}
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-teal text-white py-4 rounded-lg font-medium tap-target mt-6"
          >
            {entryId ? 'Save changes' : 'Save entry'}
          </button>
        </form>
      </div>
    </div>
  );
}
