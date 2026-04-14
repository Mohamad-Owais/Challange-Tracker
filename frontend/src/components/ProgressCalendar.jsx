import React from 'react';
import { formatDateShort } from '../utils/dateHelpers';

const ProgressCalendar = ({ challenge }) => {
  if (!challenge) return null;

  const days = Array.from({ length: challenge.totalDuration }, (_, index) => index + 1);
  const checkedInDays = new Set(challenge.checkIns.map((checkIn) => checkIn.day));
  const missedDays = new Set(challenge.missedDays || []);

  const getDayStateClass = (dayNumber) => {
    if (checkedInDays.has(dayNumber)) return 'bg-lime-300 text-black';
    if (missedDays.has(dayNumber)) return 'bg-amber-400 text-black';
    return 'bg-slate-700 text-slate-300';
  };

  return (
    <div className="panel">
      <h3 className="mb-4 text-xl font-semibold text-white">Progress Calendar</h3>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const checkIn = challenge.checkIns.find((item) => item.day === day);
          return (
            <div
              key={day}
              className={`flex aspect-square items-center justify-center rounded-lg text-sm font-semibold ${getDayStateClass(day)}`}
              title={checkIn ? `Day ${day}: ${formatDateShort(checkIn.date)}` : `Day ${day}`}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-lime-300"></span>Completed</span>
        <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-amber-400"></span>Missed</span>
        <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-slate-700"></span>Upcoming</span>
      </div>
    </div>
  );
};

export default ProgressCalendar;
