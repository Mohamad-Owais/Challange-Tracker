import React from 'react';

const StatsOverview = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, idx) => (
          <div key={idx} className="stat-card animate-pulse">
            <div className="mb-3 h-3 w-1/3 rounded bg-slate-700"></div>
            <div className="h-8 w-2/3 rounded bg-slate-700"></div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Challenges', value: stats?.totalChallenges || 0, helper: 'all tracked', accent: 'text-lime-300' },
    { label: 'Active', value: stats?.activeChallenges || 0, helper: 'running now', accent: 'text-amber-300' },
    { label: 'Completed', value: stats?.completedChallenges || 0, helper: 'finished', accent: 'text-emerald-300' },
    { label: 'Longest Streak', value: `${stats?.longestStreak || 0}d`, helper: 'best run', accent: 'text-blue-300' }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {statCards.map((stat) => (
        <div key={stat.label} className="stat-card">
          <p className="text-sm text-muted">{stat.label}</p>
          <p className={`mt-2 text-4xl font-bold ${stat.accent}`}>{stat.value}</p>
          <p className="mt-3 text-xs uppercase tracking-wide text-muted">{stat.helper}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsOverview;
