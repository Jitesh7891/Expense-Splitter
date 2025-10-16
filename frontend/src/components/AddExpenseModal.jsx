import React, { useState } from 'react';
import { apiClient } from '../api/apiClient';

export default function AddExpenseModal({ user, groupId, members, onClose, onExpenseAdded }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(user._id);
  const [sharedBy, setSharedBy] = useState(members.map(m => m.userId));
  const [error, setError] = useState('');

  const handleShareChange = (memberId) => {
    setSharedBy(prev =>
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sharedBy.length === 0) {
        setError('Expense must be shared by at least one person.');
        return;
    }
    setError('');
    try {
        await apiClient({
            endpoint: `/groups/${groupId}/expenses`,
            method: 'POST',
            user: user,
            body: {
                description,
                amountInCents: Math.round(parseFloat(amount) * 100),
                paidBy,
                sharedBy,
            }
        });
        onExpenseAdded(); 
        onClose();
    } catch(err) {
        setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New Expense</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} required className="mt-1 w-full px-3 py-2 border rounded-md" />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">Amount ($)</label>
              <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">Paid by</label>
              <select value={paidBy} onChange={e => setPaidBy(e.target.value)} className="mt-1 w-full px-3 py-2 border rounded-md bg-white">
                {members.map(m => <option key={m.userId} value={m.userId}>{m.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Shared between</label>
            <div className="mt-2 grid grid-cols-2 gap-2 border p-3 rounded-md">
              {members.map(m => (
                <label key={m.userId} className="flex items-center space-x-2">
                  <input type="checkbox" checked={sharedBy.includes(m.userId)} onChange={() => handleShareChange(m.userId)} className="h-4 w-4 rounded" />
                  <span>{m.name}</span>
                </label>
              ))}
            </div>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Add Expense</button>
          </div>
        </form>
      </div>
    </div>
  );
}