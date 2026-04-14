import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, getCurrentDayNumber, getDaysRemaining, hasStarted } from '../utils/dateHelpers';
import { calculateAdjustedTarget, isOnTrack } from '../utils/redistributionLogic';

const ChallengeCard = ({ challenge }) => {
  const navigate = useNavigate();

  if (!challenge) return null;

  const started = hasStarted(challenge.startDate);
  const currentDay = started ? getCurrentDayNumber(challenge.startDate) : 0;
  const daysRemaining = getDaysRemaining(challenge.endDate);
  const onTrack = isOnTrack(challenge);
  const adjustedTarget = calculateAdjustedTarget(challenge);
  const checkedInToday = started && challenge.checkIns.some((checkIn) => checkIn.day === currentDay);
  const progress = Math.min((challenge.checkIns.length / challenge.totalDuration) * 100, 100);

  return (
    <div
      className="stat-card cursor-pointer transition hover:-translate-y-0.5"
      onClick={() => navigate(`/challenge/${challenge._id}`)}
    >
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">{challenge.title}</h3>
          <p className="mt-1 text-xs uppercase tracking-wide text-muted">{challenge.category}</p>
        </div>
        <span className={onTrack ? 'badge badge-success' : 'badge badge-warning'}>
          {onTrack ? 'On track' : 'Catch up'}
        </span>
      </div>

      {challenge.description && (
        <p className="mb-4 text-sm text-muted line-clamp-2">{challenge.description}</p>
      )}

      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between text-xs text-muted">
          <span>Progress</span>
          <span>{challenge.checkIns.length}/{challenge.totalDuration} days</span>
        </div>
        <div className="h-2 rounded-full bg-slate-700">
          <div
            className={onTrack ? 'h-2 rounded-full bg-lime-300' : 'h-2 rounded-full bg-amber-400'}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-white/10 p-3">
          <p className="text-xs text-muted">Current Day</p>
          <p className="mt-1 font-semibold text-white">
            {started ? `${currentDay}/${challenge.totalDuration}` : 'Not started'}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 p-3">
          <p className="text-xs text-muted">Remaining</p>
          <p className="mt-1 font-semibold text-white">{daysRemaining} days</p>
        </div>
        <div className="rounded-xl border border-white/10 p-3">
          <p className="text-xs text-muted">Streak</p>
          <p className="mt-1 font-semibold text-white">{challenge.currentStreak} days</p>
        </div>
        <div className="rounded-xl border border-white/10 p-3">
          <p className="text-xs text-muted">Target</p>
          <p className="mt-1 font-semibold text-white">{adjustedTarget} tasks</p>
        </div>
      </div>

      <div className="mt-4 border-t border-white/10 pt-3 text-sm">
        {!started && <span className="text-muted">Starts {formatDate(challenge.startDate)}</span>}
        {started && checkedInToday && <span className="text-lime-300">Checked in today</span>}
        {started && !checkedInToday && (
          <button
            className="text-lime-300 hover:text-lime-200"
            onClick={(event) => {
              event.stopPropagation();
              navigate(`/challenge/${challenge._id}`);
            }}
          >
            Check in today
          </button>
        )}
      </div>
    </div>
  );
};

export default ChallengeCard;
