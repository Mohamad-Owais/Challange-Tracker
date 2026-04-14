import React, { useState } from 'react';
import { challengeService } from '../api/challengeService';

const CheckInForm = ({ challenge, onCheckInSuccess }) => {
  const [proofImage, setProofImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setProofImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!proofImage) {
      setError('Please upload a proof image');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const formData = new FormData();
      formData.append('proofImage', proofImage);
      if (note) formData.append('note', note);

      const result = await challengeService.checkIn(challenge._id, formData);
      setProofImage(null);
      setImagePreview(null);
      setNote('');
      if (onCheckInSuccess) onCheckInSuccess(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <h3 className="mb-4 text-xl font-semibold text-white">Daily Check-In</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-200">Upload Proof Image *</label>

          {!imagePreview ? (
            <div className="rounded-2xl border-2 border-dashed border-white/20 p-8 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="proof-image"
              />
              <label htmlFor="proof-image" className="cursor-pointer">
                <p className="text-sm text-gray-200">Click to upload screenshot or photo</p>
                <p className="mt-1 text-xs text-muted">PNG/JPG up to 5MB</p>
              </label>
            </div>
          ) : (
            <div className="relative">
              <img src={imagePreview} alt="Preview" className="h-64 w-full rounded-xl object-cover" />
              <button
                type="button"
                onClick={() => {
                  setProofImage(null);
                  setImagePreview(null);
                }}
                className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white"
              >
                x
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-200">Optional Note (280 max)</label>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, 280))}
            placeholder="What did you work on today?"
            className="input-field resize-none"
            rows="3"
          />
          <p className="mt-1 text-right text-xs text-muted">{note.length}/280</p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading || !proofImage} className="btn-primary w-full">
          {loading ? 'Submitting...' : 'Submit Check-In'}
        </button>
      </form>
    </div>
  );
};

export default CheckInForm;
