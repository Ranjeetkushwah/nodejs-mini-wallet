import { useState } from 'react';
import { userApi } from '../services/userApi';
import '../App.css';

export default function UserForm({ onUserCreated }) {
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await userApi.createUser(userId, email, name);
      onUserCreated(result.data);
      setSuccess('User created successfully! 🎉');
      setUserId('');
      setEmail('');
      setName('');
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
          👤 Create New User
        </h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Join our wallet service and start managing your finances
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700 mb-1">
            User ID *
          </label>
          <input
            type="text"
            placeholder="Enter unique user ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onFocus={() => setFocusedInput('userId')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`px-4 py-3 text-base border-2 border-gray-200 rounded-lg transition-all duration-300 outline-none font-inherit focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:ring-opacity-20 ${focusedInput === 'userId' ? 'border-purple-500 ring-2 ring-purple-500 ring-opacity-20' : ''
              }`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            placeholder="your.email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocusedInput('email')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`px-4 py-3 text-base border-2 border-gray-200 rounded-lg transition-all duration-300 outline-none font-inherit focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:ring-opacity-20 ${focusedInput === 'email' ? 'border-purple-500 ring-2 ring-purple-500 ring-opacity-20' : ''
              }`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setFocusedInput('name')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`px-4 py-3 text-base border-2 border-gray-200 rounded-lg transition-all duration-300 outline-none font-inherit focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:ring-opacity-20 ${focusedInput === 'name' ? 'border-purple-500 ring-2 ring-purple-500 ring-opacity-20' : ''
              }`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`px-8 py-3.5 text-base font-semibold text-white border-0 rounded-lg cursor-pointer transition-all duration-300 mt-2 btn-hover-lift ${loading
              ? 'bg-gray-400 cursor-not-allowed transform-none'
              : 'bg-purple-600 hover:bg-purple-700 hover:-translate-y-0.5 hover:shadow-lg'
            }`}
        >
          {loading ? '⏳ Creating User...' : '🚀 Create User'}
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
