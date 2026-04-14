import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { challengeService } from '../api/challengeService';

const CreateChallenge = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Skills',
    dailyTarget: 1,
    totalDuration: 20,
    startDate: new Date().toISOString().split('T')[0],
    playlistUrl: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const categories = ['Personal', 'Skills', 'College', 'Spiritual'];
  const totalTasks = formData.dailyTarget * formData.totalDuration;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError('Please enter a challenge title');
      return;
    }

    if (formData.totalDuration < 1 || formData.totalDuration > 90) {
      setError('Duration must be between 1 and 90 days');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await challengeService.createChallenge(formData);
      navigate('/');
    } catch (err) {
      console.error('Error creating challenge:', err);
      setError(err.response?.data?.message || 'Failed to create challenge. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="app-frame">
        <header className="topbar mb-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate('/')} className="icon-button">←</button>
            <div>
              <h1 className="text-2xl font-bold text-white">Create New Challenge</h1>
              <p className="text-sm text-muted">Use one visual system for every plan you start.</p>
            </div>
          </div>
          <div className="pill">Duration 1-90 days</div>
        </header>

        <form onSubmit={handleSubmit} className="panel">
          <div className="mb-6 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-muted">Quick Guidance</p>
              <p className="mt-2 text-sm text-gray-200">Choose a realistic daily target and a duration you can sustain without burnout.</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-muted">Commitment Preview</p>
              <p className="mt-2 text-sm text-gray-200">
                You are committing to <span className="font-semibold text-lime-300">{totalTasks} tasks</span> over{' '}
                <span className="font-semibold text-lime-300">{formData.totalDuration} days</span>.
              </p>
            </div>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-gray-200">Challenge Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Learn React in 20 Days"
              className="input-field"
              maxLength={100}
              required
            />
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-gray-200">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="What is your focus and target result?"
              className="input-field resize-none"
              rows="3"
              maxLength={500}
            />
            <p className="mt-1 text-right text-xs text-muted">{formData.description.length}/500</p>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-gray-200">Category *</label>
            <select name="category" value={formData.category} onChange={handleChange} className="input-field" required>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">Daily Target *</label>
              <input
                type="number"
                name="dailyTarget"
                value={formData.dailyTarget}
                onChange={handleChange}
                min="0.5"
                step="0.5"
                className="input-field"
                required
              />
              <p className="mt-1 text-xs text-muted">Use 0.5 steps (1, 1.5, 2...)</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">Duration (Days) *</label>
              <input
                type="number"
                name="totalDuration"
                value={formData.totalDuration}
                onChange={handleChange}
                min="1"
                max="90"
                className="input-field"
                required
              />
              <p className="mt-1 text-xs text-muted">Between 1 and 90 days</p>
            </div>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-gray-200">Start Date *</label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="input-field"
              required
            />
          </div>

          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-200">YouTube Playlist URL</label>
            <input
              type="url"
              name="playlistUrl"
              value={formData.playlistUrl}
              onChange={handleChange}
              placeholder="https://youtube.com/playlist?list=..."
              className="input-field"
            />
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 md:flex-row">
            <button type="button" onClick={() => navigate('/')} className="btn-secondary flex-1" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Creating...' : 'Create Challenge'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateChallenge;
