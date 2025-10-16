import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/apiClient';
import CreateGroupModal from './CreateGroupModal';

export default function GroupLobby({ user, onSelectGroup, onNavigateToSettlement }) {
  const [groups, setGroups] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [netBalance, setNetBalance] = useState(null);

  const fetchLobbyData = useCallback(async () => {
    try {
      const [userGroups, balanceData] = await Promise.all([
        apiClient({ endpoint: '/groups', user }),
        apiClient({ endpoint: '/users/me/balance-summary', user })
      ]);
      setGroups(userGroups);
      setNetBalance(balanceData.netBalanceInCents);
    } catch (error) {
      console.error("Failed to fetch lobby data:", error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchLobbyData();
    }
  }, [fetchLobbyData, user]);

  const handleGroupCreated = (newGroup) => {
    fetchLobbyData();
    setShowCreateModal(false);
  };
  
  const formatBalance = (balanceInCents) => {
    if (balanceInCents === null) return '...';
    const amount = (balanceInCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    if (balanceInCents > 0) return { text: `You are owed ${amount}`, color: 'text-green-600', bg: 'bg-green-50' };
    if (balanceInCents < 0) return { text: `You owe ${amount.replace('-', '')}`, color: 'text-red-600', bg: 'bg-red-50' };
    return { text: `You are all settled up`, color: 'text-gray-700', bg: 'bg-gray-50' };
  };

  const overallBalance = formatBalance(netBalance);

  return (
    <div className="space-y-6">
      <div className={`p-8 ${overallBalance.bg} rounded-2xl shadow-sm border border-gray-200`}>
        <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Overall Balance</h2>
        <p className={`text-3xl font-bold ${overallBalance.color} mb-4`}>
          {overallBalance.text}
        </p>
        <button 
          onClick={onNavigateToSettlement} 
          className="px-5 py-2.5 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-sm"
        >
          View Settlement Details
        </button>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-3xl font-bold text-gray-900">Your Groups</h2>
        <button 
          onClick={() => setShowCreateModal(true)} 
          className="px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors shadow-sm"
        >
          + Create Group
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.length > 0 ? (
          groups.map(group => (
            <div 
              key={group._id} 
              onClick={() => onSelectGroup(group._id)} 
              className="p-6 bg-white rounded-2xl shadow-sm cursor-pointer hover:shadow-md transition-all border border-gray-200 hover:border-gray-300"
            >
              <h3 className="text-xl font-bold text-gray-900 truncate">{group.name}</h3>
              <p className="text-gray-500 text-sm mt-2">Click to view details</p>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-sm border-2 border-dashed border-gray-300">
            <div className="max-w-sm mx-auto">
              <h3 className="text-xl font-bold text-gray-700 mb-2">No groups yet</h3>
              <p className="text-gray-500 mb-6">Create your first group to start splitting expenses with friends</p>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors shadow-sm"
              >
                Create Your First Group
              </button>
            </div>
          </div>
        )}
      </div>

      {showCreateModal && <CreateGroupModal user={user} onGroupCreated={handleGroupCreated} onClose={() => setShowCreateModal(false)} />}
    </div>
  );
}