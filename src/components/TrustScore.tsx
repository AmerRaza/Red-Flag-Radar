import { useState, useEffect } from 'react';
import { getEntriesByPersonSorted, type Entry } from '../db';

interface TrustScoreProps {
  personId: string;
  refreshKey?: number;
}

interface ScoreData {
  score: number;
  label: string;
  color: string;
  description: string;
  redCount: number;
  greenCount: number;
  totalEntries: number;
}

function calculateTrustScore(entries: Entry[]): ScoreData {
  if (entries.length === 0) {
    return {
      score: 50,
      label: 'Neutral',
      color: '#655C54',
      description: 'No data yet. Start logging to see a trust score.',
      redCount: 0,
      greenCount: 0,
      totalEntries: 0,
    };
  }

  const redEntries = entries.filter(e => e.flagType === 'red');
  const greenEntries = entries.filter(e => e.flagType === 'green');
  const redCount = redEntries.length;
  const greenCount = greenEntries.length;
  const totalEntries = entries.length;

  // Calculate recency weight (recent entries matter more)
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  
  let weightedRed = 0;
  let weightedGreen = 0;

  redEntries.forEach(entry => {
    const daysAgo = (now - new Date(entry.date).getTime()) / dayMs;
    const weight = Math.max(0.5, 1 - (daysAgo / 90)); // Weight decays over 90 days
    weightedRed += weight;
  });

  greenEntries.forEach(entry => {
    const daysAgo = (now - new Date(entry.date).getTime()) / dayMs;
    const weight = Math.max(0.5, 1 - (daysAgo / 90));
    weightedGreen += weight;
  });

  // Calculate score: starts at 50, reds decrease, greens increase
  // Each red takes away more than each green adds (asymmetric because trust is harder to build than break)
  const baseScore = 50;
  const redPenalty = weightedRed * 8; // Each red costs ~8 points
  const greenBonus = weightedGreen * 3; // Each green adds ~3 points
  
  // Outcome bonus: acknowledged reds are less severe
  const acknowledgedReds = redEntries.filter(e => e.outcome === 'Acknowledged').length;
  const acknowledgedBonus = acknowledgedReds * 2;
  
  let score = Math.round(baseScore - redPenalty + greenBonus + acknowledgedBonus);
  score = Math.max(0, Math.min(100, score));

  // Determine label and color
  let label: string;
  let color: string;
  let description: string;

  if (score >= 80) {
    label = 'Strong Trust';
    color = '#5E7C4F';
    description = 'This person consistently shows healthy behavior. Keep documenting to maintain clarity.';
  } else if (score >= 60) {
    label = 'Some Concerns';
    color = '#3F6E64';
    description = 'There are some red flags, but also green flags. Watch for patterns over time.';
  } else if (score >= 40) {
    label = 'Wavering Trust';
    color = '#B8860B';
    description = 'Red flags are outweighing green flags. This pattern deserves attention.';
  } else if (score >= 20) {
    label = 'Low Trust';
    color = '#B1503A';
    description = 'Significant pattern of concerning behavior. Trust your documented evidence.';
  } else {
    label = 'Trust Broken';
    color = '#8B0000';
    description = 'The pattern is clear and consistent. Your documented evidence speaks for itself.';
  }

  return { score, label, color, description, redCount, greenCount, totalEntries };
}

export default function TrustScore({ personId, refreshKey }: TrustScoreProps) {
  const [scoreData, setScoreData] = useState<ScoreData | null>(null);

  useEffect(() => {
    loadScore();
  }, [personId, refreshKey]);

  const loadScore = async () => {
    const entries = await getEntriesByPersonSorted(personId);
    const data = calculateTrustScore(entries);
    setScoreData(data);
  };

  if (!scoreData) return null;

  const circumference = 2 * Math.PI * 40;
  const dashOffset = circumference - (scoreData.score / 100) * circumference;

  return (
    <div className="bg-white border border-[#E4DDCE] rounded-xl p-4">
      <div className="flex items-center gap-4">
        {/* Circular score */}
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#E4DDCE"
              strokeWidth="8"
            />
            {/* Score arc */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={scoreData.color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          {/* Score number */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold" style={{ color: scoreData.color }}>
              {scoreData.score}
            </span>
          </div>
        </div>

        {/* Score info */}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold" style={{ color: scoreData.color }}>
            {scoreData.label}
          </div>
          <div className="text-xs text-[#655C54] mt-1 leading-relaxed">
            {scoreData.description}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex gap-4 mt-4 pt-3 border-t border-[#E4DDCE]">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#B1503A]" />
          <span className="text-xs text-[#655C54]">{scoreData.redCount} red</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#5E7C4F]" />
          <span className="text-xs text-[#655C54]">{scoreData.greenCount} green</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#3F6E64]" />
          <span className="text-xs text-[#655C54]">{scoreData.totalEntries} total</span>
        </div>
      </div>
    </div>
  );
}
