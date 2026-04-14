import React from 'react';
import { getMotivationalMessage } from '../utils/redistributionLogic';

const CompletionModal = ({ challenge, onClose }) => {
  if (!challenge) return null;

  const message = getMotivationalMessage(challenge);
  const perfectStreak = challenge.missedDays?.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121419] p-6">
        <div className="mb-6 text-center">
          <div className="mb-3 text-5xl">{perfectStreak ? '🏆' : '🎉'}</div>
          <h2 className="text-3xl font-bold text-white">Challenge Complete!</h2>
          <p className="mt-1 text-muted">{challenge.title}</p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <p className="text-xs text-muted">Total Days</p>
            <p className="mt-1 text-2xl font-bold text-white">{challenge.totalDuration}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <p className="text-xs text-muted">Completed</p>
            <p className="mt-1 text-2xl font-bold text-lime-300">{challenge.checkIns.length}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <p className="text-xs text-muted">Longest Streak</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{challenge.longestStreak}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <p className="text-xs text-muted">Completion</p>
            <p className="mt-1 text-2xl font-bold text-blue-300">{challenge.completionRate}%</p>
          </div>
        </div>

        <div className="mb-5 rounded-xl border border-lime-300/20 bg-lime-300/10 p-4 text-center text-sm text-gray-100">
          {message}
        </div>

        {challenge.missedDays?.length > 0 && (
          <p className="mb-5 text-center text-xs text-muted">
            Missed days: {challenge.missedDays.join(', ')}. You still finished strong.
          </p>
        )}

        <button onClick={onClose} className="btn-primary w-full">Awesome! Close</button>
      </div>
    </div>
  );
};

export default CompletionModal;
