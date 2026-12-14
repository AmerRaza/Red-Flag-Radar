import { useState, useEffect } from 'react';
import { getMonthlyStats } from '../db';
import { getTacticById } from '../data/tactics';

interface MonthlyReviewProps {
  personId: string;
}

export default function MonthlyReview({ personId }: MonthlyReviewProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [personId]);

  const loadData = async () => {
    const statsData = await getMonthlyStats(personId);
    setStats(statsData);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 border border-ink/10">
        <p className="text-ink/60">Loading...</p>
      </div>
    );
  }

  const tactic = stats.mostFrequentTactic ? getTacticById(stats.mostFrequentTactic) : null;
  const acknowledged = stats.outcomeRatio['Acknowledged'] || 0;
  const denied = stats.outcomeRatio['Denied'] || 0;
  const escalated = stats.outcomeRatio['Escalated'] || 0;
  const totalOutcomes = acknowledged + denied + escalated;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-6 border border-ink/10">
        <h3 className="font-fraunces font-semibold mb-4">This month's overview</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-ink/60">Entries this month</span>
            <span className="font-semibold">{stats.thisMonthCount}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-ink/60">vs last month</span>
            <span className={`font-semibold ${
              stats.thisMonthCount >= stats.lastMonthCount ? 'text-green-flag' : 'text-red-flag'
            }`}>
              {stats.thisMonthCount >= stats.lastMonthCount ? '+' : ''}
              {stats.thisMonthCount - stats.lastMonthCount}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-ink/60">Red vs Green</span>
            <span className="font-semibold">
              {stats.redVsGreenRatio.red} red / {stats.redVsGreenRatio.green} green
            </span>
          </div>
        </div>
      </div>

      {tactic && (
        <div className="bg-white rounded-xl p-6 border border-ink/10">
          <h3 className="font-fraunces font-semibold mb-4">Most frequent pattern</h3>
          <p className="text-lg font-semibold text-teal mb-2">{tactic.name}</p>
          <p className="text-sm text-ink/60">{tactic.tell}</p>
        </div>
      )}

      {totalOutcomes > 0 && (
        <div className="bg-white rounded-xl p-6 border border-ink/10">
          <h3 className="font-fraunces font-semibold mb-4">When you raised it</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-ink/60">Acknowledged</span>
              <span className="font-semibold text-green-flag">{acknowledged}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ink/60">Denied</span>
              <span className="font-semibold text-red-flag">{denied}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ink/60">Escalated</span>
              <span className="font-semibold text-red-flag">{escalated}</span>
            </div>
          </div>
          {totalOutcomes > 0 && (
            <p className="text-sm text-ink/60 mt-4">
              {Math.round((acknowledged / totalOutcomes) * 100)}% were acknowledged
            </p>
          )}
        </div>
      )}

      {stats.thisMonthCount > 0 && (
        <div className="bg-white rounded-xl p-6 border border-ink/10">
          <h3 className="font-fraunces font-semibold mb-4">Summary</h3>
          <p className="text-ink">
            {tactic
              ? `${tactic.name} came up ${stats.outcomeRatio[tactic.id] || 0} time${(stats.outcomeRatio[tactic.id] || 0) !== 1 ? 's' : ''} this month${stats.lastMonthCount > 0 ? `, up from ${stats.lastMonthCount} last month` : ''}. `
              : ''}
            {totalOutcomes > 0
              ? `${acknowledged} of ${totalOutcomes} red-flag${totalOutcomes !== 1 ? 's' : ''} were acknowledged when you raised ${totalOutcomes !== 1 ? 'them' : 'it'}.`
              : ''}
          </p>
        </div>
      )}

      <button
        onClick={loadData}
        className="w-full py-3 px-4 rounded-lg border border-ink/20 tap-target font-medium"
      >
        Refresh
      </button>
    </div>
  );
}
