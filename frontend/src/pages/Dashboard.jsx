import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { challengeService } from '../api/challengeService';
import StatsOverview from '../components/StatsOverview';
import ChallengeCard from '../components/ChallengeCard';
import StreakInsights from '../components/StreakInsights';

const Dashboard = () => {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [challengesData, statsData] = await Promise.all([
        challengeService.getAllChallenges(),
        challengeService.getDashboardStats()
      ]);

      setChallenges(challengesData.data || []);
      setStats(statsData.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load challenges. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeChallenges = challenges.filter((challenge) => challenge.status === 'active');
  const completedChallenges = challenges.filter((challenge) => challenge.status === 'completed');

  return (
    <div className="app-shell">
      <div className="app-frame">
        <header className="topbar mb-6">
          <div className="flex items-center gap-3">
            <img src="/logo-full.svg" alt="Challenge Tracker logo" className="h-10 w-auto" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="nav-link nav-link-active">Dashboard</span>
            <Link to="/completed" className="nav-link">Completed</Link>
            <Link to="/create" className="btn-primary">+ New Challenge</Link>
          </div>
        </header>

        <div>
          <main className="space-y-6">
            <StatsOverview stats={stats} loading={loading} />

            {error && (
              <div className="panel border-red-500/40 text-red-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <section className="chart-card xl:col-span-8">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">Active Challenges</h2>
                  <span className="badge badge-info">{activeChallenges.length} running</span>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {[...Array(2)].map((_, idx) => (
                      <div key={idx} className="stat-card animate-pulse">
                        <div className="mb-3 h-4 w-1/2 rounded bg-slate-700"></div>
                        <div className="mb-2 h-3 w-10/12 rounded bg-slate-700"></div>
                        <div className="h-3 w-7/12 rounded bg-slate-700"></div>
                      </div>
                    ))}
                  </div>
                ) : activeChallenges.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {activeChallenges.map((challenge) => (
                      <ChallengeCard key={challenge._id} challenge={challenge} />
                    ))}
                  </div>
                ) : (
                  <div className="panel text-center">
                    <p className="mb-3 text-lg font-semibold text-white">No active challenges yet</p>
                    <p className="mb-4 text-sm text-muted">Create your first challenge and start your streak.</p>
                    <Link to="/create" className="btn-primary">Create Challenge</Link>
                  </div>
                )}
              </section>

              <div className="xl:col-span-4">
                <StreakInsights challenges={challenges} />
              </div>
            </div>

            {completedChallenges.length > 0 && (
              <section className="panel">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">Completed Challenges</h2>
                  <Link to="/completed" className="btn-secondary">View All</Link>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {completedChallenges.slice(0, 4).map((challenge) => (
                    <button
                      key={challenge._id}
                      type="button"
                      onClick={() => navigate(`/challenge/${challenge._id}`)}
                      className="stat-card text-left transition hover:-translate-y-0.5"
                    >
                      <p className="mb-2 text-sm text-muted">{challenge.category}</p>
                      <p className="mb-3 font-semibold text-white">{challenge.title}</p>
                      <p className="text-sm text-muted">{challenge.checkIns.length}/{challenge.totalDuration} days</p>
                      <p className="mt-2 text-sm text-lime-300">{challenge.completionRate}% complete</p>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
