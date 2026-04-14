import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { challengeService } from '../api/challengeService';
import { formatDate, getCurrentDayNumber, getDaysRemaining, hasStarted } from '../utils/dateHelpers';
import { calculateAdjustedTarget, isOnTrack } from '../utils/redistributionLogic';
import CheckInForm from '../components/CheckInForm';
import CompletionModal from '../components/CompletionModal';
import ProgressCalendar from '../components/ProgressCalendar';

const ChallengeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchChallenge();
  }, [id]);

  const fetchChallenge = async () => {
    try {
      setLoading(true);
      const result = await challengeService.getChallenge(id);
      setChallenge(result.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching challenge:', err);
      setError('Failed to load challenge details');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckInSuccess = (result) => {
    setChallenge(result.data);
    if (result.isCompleted) setShowCompletionModal(true);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this challenge? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleting(true);
      await challengeService.deleteChallenge(id);
      navigate('/');
    } catch (err) {
      console.error('Error deleting challenge:', err);
      alert('Failed to delete challenge');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="app-shell">
        <div className="app-frame flex min-h-[300px] items-center justify-center">
          <p className="text-muted">Loading challenge...</p>
        </div>
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="app-shell">
        <div className="app-frame flex min-h-[300px] flex-col items-center justify-center text-center">
          <p className="mb-2 text-2xl font-bold text-white">Challenge not found</p>
          <p className="mb-5 text-sm text-muted">{error}</p>
          <button onClick={() => navigate('/')} className="btn-primary">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const started = hasStarted(challenge.startDate);
  const currentDay = started ? getCurrentDayNumber(challenge.startDate) : 0;
  const daysRemaining = getDaysRemaining(challenge.endDate);
  const onTrack = isOnTrack(challenge);
  const adjustedTarget = calculateAdjustedTarget(challenge);
  const canCheckIn = started && currentDay <= challenge.totalDuration && challenge.status === 'active';
  const alreadyCheckedInToday = challenge.checkIns.some((checkIn) => checkIn.day === currentDay);

  return (
    <div className="app-shell">
      <div className="app-frame">
        <header className="topbar mb-6">
          <div className="flex items-start gap-3">
            <button onClick={() => navigate('/')} className="icon-button">←</button>
            <div>
              <h1 className="text-2xl font-bold text-white">{challenge.title}</h1>
              {challenge.description && <p className="mt-1 text-sm text-muted">{challenge.description}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="badge badge-info">{challenge.category}</span>
                {challenge.status === 'completed' && <span className="badge badge-success">Completed</span>}
                {challenge.status !== 'completed' && (
                  <span className={onTrack ? 'badge badge-success' : 'badge badge-warning'}>
                    {onTrack ? 'On track' : 'Behind schedule'}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button onClick={handleDelete} disabled={deleting} className="btn-danger">
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </header>

        <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="stat-card"><p className="text-xs text-muted">Current Day</p><p className="mt-2 text-3xl font-bold text-white">{started ? `${currentDay}/${challenge.totalDuration}` : 'Not started'}</p></div>
          <div className="stat-card"><p className="text-xs text-muted">Days Remaining</p><p className="mt-2 text-3xl font-bold text-lime-300">{daysRemaining}</p></div>
          <div className="stat-card"><p className="text-xs text-muted">Current Streak</p><p className="mt-2 text-3xl font-bold text-amber-300">{challenge.currentStreak}</p></div>
          <div className="stat-card"><p className="text-xs text-muted">Today's Target</p><p className="mt-2 text-3xl font-bold text-blue-300">{adjustedTarget}</p></div>
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            {canCheckIn && !alreadyCheckedInToday && (
              <CheckInForm challenge={challenge} onCheckInSuccess={handleCheckInSuccess} />
            )}

            {alreadyCheckedInToday && challenge.status === 'active' && (
              <div className="panel border-lime-300/30 bg-lime-300/10">
                <p className="font-semibold text-lime-200">Already checked in today.</p>
                <p className="text-sm text-lime-100/80">Come back tomorrow to continue your streak.</p>
              </div>
            )}

            {challenge.status === 'completed' && (
              <div className="panel text-center">
                <p className="text-4xl">🏆</p>
                <p className="mt-2 text-xl font-semibold text-white">Challenge Completed</p>
                <p className="text-sm text-muted">{challenge.completionRate}% completion with {challenge.checkIns.length} check-ins.</p>
              </div>
            )}

            <ProgressCalendar challenge={challenge} />
          </div>

          <aside className="space-y-5">
            <div className="panel">
              <h3 className="mb-4 text-lg font-semibold text-white">Challenge Details</h3>
              <div className="space-y-2 text-sm">
                <p className="flex justify-between"><span className="text-muted">Start</span><span>{formatDate(challenge.startDate)}</span></p>
                <p className="flex justify-between"><span className="text-muted">End</span><span>{formatDate(challenge.endDate)}</span></p>
                <p className="flex justify-between"><span className="text-muted">Daily Target</span><span>{challenge.dailyTarget}</span></p>
                <p className="flex justify-between"><span className="text-muted">Total Tasks</span><span>{challenge.totalTasksTarget}</span></p>
                <p className="flex justify-between"><span className="text-muted">Longest Streak</span><span>{challenge.longestStreak}</span></p>
                <p className="flex justify-between"><span className="text-muted">Completion</span><span>{challenge.completionRate}%</span></p>
              </div>
              {challenge.playlistUrl && (
                <a href={challenge.playlistUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-lime-300 hover:text-lime-200">
                  Open Playlist
                </a>
              )}
            </div>

            <div className="panel">
              <h3 className="mb-4 text-lg font-semibold text-white">Recent Check-ins</h3>
              <div className="max-h-96 space-y-3 overflow-y-auto">
                {challenge.checkIns.slice().reverse().slice(0, 10).map((checkIn) => (
                  <div key={checkIn._id || `${checkIn.day}-${checkIn.date}`} className="rounded-xl border border-white/10 p-3">
                    <p className="mb-1 text-sm font-semibold text-white">Day {checkIn.day}</p>
                    <p className="mb-2 text-xs text-muted">{formatDate(checkIn.date)}</p>
                    {checkIn.proofImageUrl && (
                      <img
                        src={checkIn.proofImageUrl}
                        alt={`Day ${checkIn.day}`}
                        className="mb-2 h-28 w-full cursor-pointer rounded-lg object-cover"
                        onClick={() => window.open(checkIn.proofImageUrl, '_blank')}
                      />
                    )}
                    {checkIn.note && <p className="text-xs text-gray-200">{checkIn.note}</p>}
                  </div>
                ))}
                {challenge.checkIns.length === 0 && <p className="text-sm text-muted">No check-ins yet</p>}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showCompletionModal && (
        <CompletionModal challenge={challenge} onClose={() => setShowCompletionModal(false)} />
      )}
    </div>
  );
};

export default ChallengeDetail;
