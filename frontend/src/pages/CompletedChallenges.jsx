import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { challengeService } from '../api/challengeService';
import { formatDate } from '../utils/dateHelpers';

const CompletedChallenges = () => {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      const result = await challengeService.getAllChallenges();
      setChallenges(result.data.filter((challenge) => challenge.status === 'completed'));
    } catch (err) {
      console.error('Error fetching challenges:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="app-frame">
        <header className="topbar mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="icon-button">←</button>
            <div>
              <h1 className="text-2xl font-bold text-white">Completed Challenges</h1>
              <p className="text-sm text-muted">All badges in one place with the same visual system.</p>
            </div>
          </div>
          <span className="pill">{challenges.length} completed</span>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, idx) => (
              <div key={idx} className="stat-card animate-pulse">
                <div className="mb-3 h-20 rounded bg-slate-700"></div>
                <div className="mb-2 h-4 w-3/4 rounded bg-slate-700"></div>
                <div className="h-3 w-1/2 rounded bg-slate-700"></div>
              </div>
            ))}
          </div>
        ) : challenges.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {challenges.map((challenge) => (
              <button
                key={challenge._id}
                type="button"
                className="stat-card text-left transition hover:-translate-y-0.5"
                onClick={() => navigate(`/challenge/${challenge._id}`)}
              >
                <div className="mb-4 rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                  <div className="text-4xl">🏅</div>
                  <p className="mt-2 text-xs uppercase tracking-wide text-muted">{challenge.category}</p>
                </div>
                <h3 className="mb-3 font-semibold text-white line-clamp-2">{challenge.title}</h3>
                <div className="space-y-1 text-sm text-muted">
                  <p>Completed: {formatDate(challenge.updatedAt)}</p>
                  <p>Duration: {challenge.totalDuration} days</p>
                  <p>Check-ins: {challenge.checkIns.length}/{challenge.totalDuration}</p>
                  <p className="text-lime-300">Completion: {challenge.completionRate}%</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="panel py-16 text-center">
            <p className="mb-2 text-2xl font-bold text-white">No completed challenges yet</p>
            <p className="mb-6 text-sm text-muted">Finish one challenge to see it here.</p>
            <button onClick={() => navigate('/')} className="btn-primary">Back to Dashboard</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompletedChallenges;
