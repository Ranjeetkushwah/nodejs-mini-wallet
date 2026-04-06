import { useState } from 'react';
import { walletApi } from '../services/walletApi';
import '../App.css';
import React from 'react'

export default function WalletForm({ onWalletCreated, currentUser }) {
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);

  // Auto-fill userId when currentUser changes, but allow editing
  React.useEffect(() => {
    if (currentUser?.userId) {
      setUserId(currentUser.userId);
    }
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await walletApi.createWallet(userId);
      onWalletCreated(result.data);
      setSuccess('Wallet created successfully! 💰');
      setUserId('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-md border border-purple-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          💳 Create New Wallet
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Set up your digital wallet for seamless transactions
        </p>
      </div>

      {currentUser && (
        <div className="bg-gray-50 p-4 rounded-lg mb-4 border border-gray-200">
          <p className="text-sm text-gray-700 m-0">
            <strong>Creating wallet for:</strong> {currentUser.name} ({currentUser.email})
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700 mb-1">
            User ID *
          </label>
          <input
            type="text"
            placeholder="Enter user ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onFocus={() => setFocusedInput('userId')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`px-4 py-3 text-base border-2 border-gray-200 rounded-lg transition-all duration-300 outline-none font-inherit bg-gray-50 focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:ring-opacity-20 focus:bg-white ${focusedInput === 'userId' ? 'border-purple-500 ring-2 ring-purple-500 ring-opacity-20 bg-white' : ''
              }`}
          />
          {currentUser && (
            <small className="text-gray-500 text-xs">
              User ID pre-filled from selected user (you can edit if needed)
            </small>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`px-8 py-3.5 text-base font-semibold text-white border-0 rounded-lg cursor-pointer transition-all duration-300 mt-2 btn-hover-lift ${loading
              ? 'bg-gray-400 cursor-not-allowed transform-none'
              : 'bg-green-600 hover:bg-green-700 hover:-translate-y-0.5 hover:shadow-lg'
            }`}
        >
          {loading ? '⏳ Creating Wallet...' : '💰 Create Wallet'}
        </button>
      </form>

      {error && (
        <div className="text-red-500 text-sm mt-2 p-3 bg-red-50 rounded-lg border border-red-200 animate-slide-up">
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="text-green-600 text-sm mt-2 p-3 bg-green-50 rounded-lg border border-green-200 animate-slide-up">
          ✅ {success}
        </div>
      )}
    </div>
  );
}
