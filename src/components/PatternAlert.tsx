import { useState, useEffect } from 'react';
import { getEntriesByPersonSorted, type Entry } from '../db';
import { getTacticById } from '../data/tactics';
import CalmSuggestion from './CalmSuggestion';

interface PatternAlertProps {
  personId: string;
  refreshKey?: number;
  personName?: string;
  personIntro?: string;
}

interface TacticCount {
  tacticId: string;
  count: number;
  name: string;
  tell: string;
  script: string;
}

function detectPatterns(entries: Entry[]): TacticCount[] {
  const redEntries = entries.filter(e => e.flagType === 'red' && e.tacticTag && e.tacticTag !== 'unsure');
  
  const counts: Record<string, number> = {};
  redEntries.forEach(entry => {
    if (entry.tacticTag) {
      counts[entry.tacticTag] = (counts[entry.tacticTag] || 0) + 1;
    }
  });

  return Object.entries(counts)
    .filter(([_, count]) => count >= 3) // Show patterns with 3+ occurrences
    .map(([tacticId, count]) => {
      const tactic = getTacticById(tacticId);
      return {
        tacticId,
        count,
        name: tactic?.name || tacticId,
        tell: tactic?.tell || '',
        script: tactic?.script || '',
      };
    })
    .sort((a, b) => b.count - a.count);
}

function getAlertLevel(count: number): { label: string; color: string; bgColor: string; icon: string } {
  if (count >= 7) {
    return { label: 'Critical Pattern', color: '#8B0000', bgColor: '#FDF2F2', icon: '🚨' };
  } else if (count >= 5) {
    return { label: 'Strong Pattern', color: '#B1503A', bgColor: '#FDF6F4', icon: '⚠️' };
  } else if (count >= 3) {
    return { label: 'Emerging Pattern', color: '#B8860B', bgColor: '#FDF8E8', icon: '👀' };
  }
  return { label: 'Noticed', color: '#655C54', bgColor: '#F7F4EE', icon: '📝' };
}

export default function PatternAlert({ personId, refreshKey, personName = '', personIntro = '' }: PatternAlertProps) {
  const [patterns, setPatterns] = useState<TacticCount[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadPatterns();
  }, [personId, refreshKey]);

  const loadPatterns = async () => {
    const allEntries = await getEntriesByPersonSorted(personId);
    setEntries(allEntries);
    const detected = detectPatterns(allEntries);
    setPatterns(detected);
  };

  const getLatestEntry = (tacticId: string) => {
    return entries.find(e => e.tacticTag === tacticId && e.flagType === 'red');
  };

  const visiblePatterns = patterns.filter(p => !dismissed.has(p.tacticId));

  if (visiblePatterns.length === 0) return null;

  return (
    <div className="space-y-3">
      {visiblePatterns.map(pattern => {
        const alert = getAlertLevel(pattern.count);
        return (
          <div
            key={pattern.tacticId}
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: alert.bgColor, borderColor: alert.color + '30' }}
          >
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg">{alert.icon}</span>
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{ color: alert.color, backgroundColor: alert.color + '15' }}
                    >
                      {alert.label}
                    </span>
                  </div>
                  <div className="font-semibold text-sm" style={{ color: alert.color }}>
                    {pattern.name}
                  </div>
                  <div className="text-xs mt-1" style={{ color: alert.color + 'CC' }}>
                    {pattern.tell}
                  </div>
                  <div className="text-xs mt-2 font-medium" style={{ color: alert.color }}>
                    Appeared {pattern.count} {pattern.count === 1 ? 'time' : 'times'}
                  </div>
                </div>
                <button
                  onClick={() => setDismissed(new Set([...dismissed, pattern.tacticId]))}
                  className="w-6 h-6 flex items-center justify-center rounded-full opacity-50 hover:opacity-100 transition-opacity"
                  style={{ color: alert.color }}
                  aria-label="Dismiss"
                >
                  ✕
                </button>
              </div>

              {pattern.script && (
                <div
                  className="mt-3 p-2.5 rounded-lg text-xs italic"
                  style={{ backgroundColor: alert.color + '10', color: alert.color }}
                >
                  Suggested response: "{pattern.script}"
                </div>
              )}

              {pattern.count >= 5 && (
                <div
                  className="mt-3 text-xs font-medium"
                  style={{ color: alert.color }}
                >
                  {pattern.count >= 7
                    ? 'This is a consistent, deliberate pattern. Your documentation proves it.'
                    : 'When the same tactic appears this often, it\'s no longer a mistake — it\'s a strategy.'}
                </div>
              )}

              {(pattern.tacticId === 'boundary-break' || pattern.tacticId === 'unauthorized') && (
                <div className="mt-3">
                  <CalmSuggestion
                    situation={getLatestEntry(pattern.tacticId)?.freeTextDescription || `Repeated ${pattern.name} pattern detected ${pattern.count} times`}
                    tactic={pattern.tacticId}
                    personName={personName}
                    personIntro={personIntro}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
