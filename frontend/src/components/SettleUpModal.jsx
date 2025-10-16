import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/apiClient';

export default function SettleUpModal({ groupId, members, user, onClose }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettlement = async () => {
      try {
        const data = await apiClient({ endpoint: `/groups/${groupId}/settle`, user });
        setPayments(data.payments);
      } catch (error) {
        console.error("Failed to fetch settlement:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettlement();
  }, [groupId, user]);
  
  const findMemberName = (id) => members.find(m => m.userId === id)?.name || 'Unknown';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Settle Up Plan</h2>
        {loading ? <p>Calculating payments...</p> : (
            <ul className="space-y-4">
                {payments.length > 0 ? payments.map((p, index) => (
                    <li key={index} className="flex items-center justify-between p-3 bg-gray-100 rounded-md">
                        <span className="font-medium text-red-600">{findMemberName(p.from)}</span>
                        <span className="text-gray-500 mx-2">&rarr;</span>
                        <span className="font-medium text-green-600">{findMemberName(p.to)}</span>
                        <span className="font-bold text-gray-800">{(p.amountInCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
                    </li>
                )) : <p className="text-gray-600">All debts are settled!</p>}
            </ul>
        )}
        <div className="flex justify-end mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
        </div>
      </div>
    </div>
  );
}