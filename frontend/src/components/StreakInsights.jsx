import React, { useMemo, useState } from 'react';

const FILTER_OPTIONS = [
  { label: 'Last 1 week', days: 7 },
  { label: 'Past 1 month', days: 30 },
  { label: 'Past 3 months', days: 90 }
];
const CALENDAR_DAYS = 84; // 12 weeks

const normalizeDateKey = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().split('T')[0];
};

const buildActivityMap = (challenges) => {
  const map = new Map();

  challenges.forEach((challenge) => {
    challenge.checkIns?.forEach((checkIn) => {
      const key = normalizeDateKey(checkIn.date);
      map.set(key, (map.get(key) || 0) + 1);
    });
  });

  return map;
};

const calculateStreaks = (activityMap) => {
  const activeDates = [...activityMap.keys()].sort();
  if (activeDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Longest streak
  let longestStreak = 1;
  let running = 1;
  for (let idx = 1; idx < activeDates.length; idx++) {
    const prev = new Date(activeDates[idx - 1]);
    const curr = new Date(activeDates[idx]);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      running += 1;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 1;
    }
  }

  // Current streak (up to today)
  let currentStreak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (activityMap.has(cursor.toISOString().split('T')[0])) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { currentStreak, longestStreak };
};

const StreakInsights = ({ challenges = [] }) => {
  const [rangeDays, setRangeDays] = useState(30);
  const activityMap = buildActivityMap(challenges);
  const { currentStreak, longestStreak } = calculateStreaks(activityMap);

  const chartData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const points = [];
    let runningStreak = 0;

    for (let offset = rangeDays - 1; offset >= 0; offset--) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const key = date.toISOString().split('T')[0];
      const count = activityMap.get(key) || 0;
      runningStreak = count > 0 ? runningStreak + 1 : 0;
      points.push({ key, count, streak: runningStreak });
    }

    return points;
  }, [activityMap, rangeDays]);

  const calendarData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const points = [];
    for (let offset = CALENDAR_DAYS - 1; offset >= 0; offset--) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const key = date.toISOString().split('T')[0];
      points.push({ key, count: activityMap.get(key) || 0 });
    }
    return points;
  }, [activityMap]);

  const getContributionLevel = (count) => {
    if (!count) return 'contrib-0';
    if (count === 1) return 'contrib-1';
    if (count === 2) return 'contrib-2';
    if (count === 3) return 'contrib-3';
    return 'contrib-4';
  };

  const graphWidth = 520;
  const graphHeight = 180;
  const paddingX = 14;
  const paddingY = 16;
  const maxY = Math.max(...chartData.map((point) => point.streak), 1);
  const stepX = chartData.length > 1 ? (graphWidth - paddingX * 2) / (chartData.length - 1) : 0;

  const linePath = chartData.map((point, idx) => {
    const x = paddingX + idx * stepX;
    const y = graphHeight - paddingY - ((point.streak / maxY) * (graphHeight - paddingY * 2));
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <section className="panel">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">Streak</h2>
          <p className="text-sm text-muted">Daily consistency trend</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-4xl leading-none">
          🔥
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-xs text-muted">Current Streak</p>
            <p className="mt-1 text-2xl font-bold text-lime-300">{currentStreak}d</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-xs text-muted">Longest Streak</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{longestStreak}d</p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase tracking-wide text-muted">View</label>
          <select
            className="input-field min-w-[170px]"
            value={rangeDays}
            onChange={(event) => setRangeDays(Number(event.target.value))}
          >
            {FILTER_OPTIONS.map((option) => (
              <option key={option.days} value={option.days}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="streak-graph-wrap">
        <div className="streak-graph-grid" />
        <svg viewBox={`0 0 ${graphWidth} ${graphHeight}`} className="streak-line-svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="streakLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#bef264" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <path d={linePath} fill="none" stroke="url(#streakLine)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div className="streak-axis">
          <span>{FILTER_OPTIONS.find((option) => option.days === rangeDays)?.label || 'Range'}</span>
          <span>Max streak: {maxY}d</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-muted">Check-ins in range</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {chartData.reduce((sum, point) => sum + point.count, 0)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-muted">Active days</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {chartData.filter((point) => point.count > 0).length}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-muted">Breaks</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {chartData.filter((point) => point.count === 0).length}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs uppercase tracking-wide text-muted">Contribution Calendar</p>
        <div className="github-calendar">
          {calendarData.map((day) => (
            <span
              key={day.key}
              className={`contrib-cell ${getContributionLevel(day.count)}`}
              title={`${day.key}: ${day.count} check-in${day.count === 1 ? '' : 's'}`}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted">
          <span>Less</span>
          <span className="contrib-cell contrib-0" />
          <span className="contrib-cell contrib-1" />
          <span className="contrib-cell contrib-2" />
          <span className="contrib-cell contrib-3" />
          <span className="contrib-cell contrib-4" />
          <span>More</span>
        </div>
      </div>
    </section>
  );
};

export default StreakInsights;
