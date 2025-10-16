import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/apiClient';

export default function PersonalSettlementPage({ user, onBack }) {
  const [settlement, setSettlement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettlementData = async () => {
      try {
        const data = await apiClient({ endpoint: '/users/me/settlement-summary', user });
        setSettlement(data);
      } catch (error) {
        console.error("Failed to fetch settlement summary:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettlementData();
  }, [user]);

  const PaymentList = ({ title, payments, type }) => (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
      <ul className="space-y-3">
        {payments && payments.length > 0 ? (
          payments.map((p, index) => (
            <li key={index} className="flex items-center justify-between p-5 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
              <span className="font-medium text-gray-900">
                {type === 'from' ? `Pay ${p.otherParty.name}` : `${p.otherParty.name} pays you`}
              </span>
              <span className={`font-bold text-xl ${type === 'from' ? 'text-red-600' : 'text-green-600'}`}>
                {(p.amountInCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </span>
            </li>
          ))
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
            <p className="text-gray-500 font-medium">
              {type === 'from' ? "You don't owe anyone " : "No one owes you right now"}
            </p>
          </div>
        )}
      </ul>
    </div>
  );

  return (
    <div className="space-y-6">
      <button 
        onClick={onBack} 
        className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
      >
        <span className="mr-2">←</span> Back to Lobby
      </button>
      
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600 font-medium">Calculating your settlement plan...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <PaymentList title="People You Owe" payments={settlement?.paymentsFromUser} type="from" />
          <PaymentList title="People Who Owe You" payments={settlement?.paymentsToUser} type="to" />
        </div>
      )}
    </div>
  );
}