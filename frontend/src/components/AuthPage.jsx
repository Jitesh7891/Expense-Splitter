import React, { useState } from 'react';
import { apiClient } from '../api/apiClient';

export default function AuthPage({ onLogin }) {
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isSigningUp ? '/users/signup' : '/users/signin';
    const body = isSigningUp ? { name, email } : { email };
    try {
      const data = await apiClient({ endpoint, method: 'POST', body });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-8 bg-white rounded-xl shadow-lg border border-gray-200">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">{isSigningUp ? 'Create Account' : 'Sign In'}</h2>
      <p className="text-center text-gray-500 mb-8">to manage your shared expenses</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        {isSigningUp && (
          <div>
            <label className="text-sm font-medium text-gray-700">Name</label>
            <input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        )}
        <div>
          <label className="text-sm font-medium text-gray-700">Email Address</label>
          <input type="email" placeholder="email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 transition-colors">
          {isSigningUp ? 'Sign Up' : 'Sign In'}
        </button>
      </form>
      <p className="text-center text-sm text-gray-600 mt-6">
        {isSigningUp ? 'Already have an account?' : "Don't have an account?"}
        <button onClick={() => setIsSigningUp(!isSigningUp)} className="font-semibold text-blue-600 hover:underline ml-1">
          {isSigningUp ? 'Sign In' : 'Sign Up'}
        </button>
      </p>
    </div>
  );
}