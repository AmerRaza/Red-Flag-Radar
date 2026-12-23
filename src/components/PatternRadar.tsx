import { useEffect, useState } from 'react';
import { getTacticCounts } from '../db';
import { TACTICS } from '../data/tactics';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';

interface PatternRadarProps {
  personId: string;
  refreshKey?: number;
}

// Short axis labels so the radar stays legible on very narrow screens.
const RADAR_LABELS: Record<string, string> = {
  gaslighting: 'Gaslighting',
  goalposts: 'Goalposts',
  lovebomb: 'Love-Bomb',
  bandwagon: 'Bandwagon',
  toneshift: 'Tone Shift',
  guilt: 'Guilt-Trip',
  silent: 'Silent',
  unauthorized: 'Unauthorized',
  'boundary-break': 'Boundary',
  untagged: 'Untagged',
};

export default function PatternRadar({ personId, refreshKey }: PatternRadarProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [personId, refreshKey]);

  const loadData = async () => {
    const counts = await getTacticCounts(personId);
    const chartData = [
      ...TACTICS.filter(t => t.id !== 'unsure').map(tactic => ({
        tactic: RADAR_LABELS[tactic.id] || tactic.name,
        value: counts[tactic.id] || 0,
      })),
      ...(counts['untagged'] ? [{ tactic: RADAR_LABELS.untagged, value: counts['untagged'] }] : []),
    ];
    setData(chartData);
    setLoading(false);
  };

  const hasData = data.some(d => d.value > 0);

  if (loading) {
    return (
      <div className="rounded-xl p-6 flex items-center justify-center h-64">
        <p className="text-ink/60">Loading...</p>
      </div>
    );
  }

  if (!hasData) {
    return (
      <div className="rounded-xl p-6 flex items-center justify-center h-64">
        <p className="text-ink/60 text-center">
          No red-flag entries yet.<br />
          Log entries to see patterns emerge.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden">
      <ResponsiveContainer width="100%" height={250}>
        <RadarChart data={data} outerRadius="50%">
          <PolarGrid stroke="#262220" strokeOpacity={0.1} />
          <PolarAngleAxis
            dataKey="tactic"
            tick={{ fill: '#262220', fontSize: 9.5 }}
            tickLine={false}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 'dataMax']}
            tick={false}
            tickLine={false}
            axisLine={false}
          />
          <Radar
            name="Patterns"
            dataKey="value"
            stroke="#3F6E64"
            fill="#3F6E64"
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
