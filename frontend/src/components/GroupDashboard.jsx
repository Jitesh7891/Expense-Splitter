import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/apiClient';
import AddExpenseModal from './AddExpenseModal';
import SettleUpModal from './SettleUpModal';

function AddMemberForm({ user, groupId, onMemberAdded }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const userToAdd = await apiClient({ endpoint: `/users?email=${email}`, user });
      await apiClient({
        endpoint: `/groups/${groupId}/members`,
        method: 'POST',
        user: user,
        body: {
          userId: userToAdd._id,
          name: userToAdd.name,
          email: userToAdd.email,
        }
      });
      
      setSuccess(`${userToAdd.name} was added successfully!`);
      setEmail('');
      onMemberAdded();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleAddMember} className="mt-6 pt-6 border-t border-gray-200">
      <label className="block text-sm font-medium text-gray-700 mb-2">Add New Member</label>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter member's email address"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-transparent transition-shadow"
          />
          {error && <p className="text-red-600 text-sm mt-2 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          {success && <p className="text-green-700 text-sm mt-2 bg-green-50 px-3 py-2 rounded-lg">{success}</p>}
        </div>
        <button 
          type="submit" 
          className="px-6 py-3 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors whitespace-nowrap shadow-sm"
        >
          Add Member
        </button>
      </div>
    </form>
  );
}

export default function GroupDashboard({ user, groupId, onBack }) {
    const [balances, setBalances] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [members, setMembers] = useState([]);
    const [groupName, setGroupName] = useState('');
    const [showAddExpense, setShowAddExpense] = useState(false);
    const [showSettleUp, setShowSettleUp] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [balanceData, expenseData] = await Promise.all([
                apiClient({ endpoint: `/groups/${groupId}/balance`, user }),
                apiClient({ endpoint: `/groups/${groupId}/expenses`, user }),
            ]);
            
            setGroupName(balanceData.groupName || 'Group Details');
            setBalances(balanceData.balances);
            setExpenses(expenseData);
            
            const memberList = Object.entries(balanceData.balances).map(([id, data]) => ({ userId: id, name: data.name, email: data.email }));
            setMembers(memberList);
        } catch (error) {
            console.error("Failed to fetch group data:", error);
        } finally {
            setLoading(false);
        }
    }, [user, groupId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="inline-block h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600 font-medium">Loading group details...</p>
            </div>
          </div>
        );
    }
    
    const findMemberName = (id) => members.find(m => m.userId === id)?.name || 'Unknown';

    return (
        <div className="space-y-6">
            <button 
              onClick={onBack} 
              className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
            >
              <span className="mr-2">←</span> Back to Groups
            </button>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Group Members</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {members.map(member => (
                    <div key={member.userId} className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                      <p className="font-semibold text-gray-900 truncate mb-1">{member.name}</p>
                      <p className="text-xs text-gray-600 truncate">{member.email}</p>
                    </div>
                  ))}
                </div>
                <AddMemberForm user={user} groupId={groupId} onMemberAdded={fetchData} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Balances</h2>
                    <ul className="space-y-4">
                        {balances && Object.entries(balances).map(([id, { name, balanceInCents }]) => (
                            <li key={id} className="flex justify-between items-center p-3 rounded-xl bg-gray-50">
                                <span className="font-medium text-gray-900">{name}</span>
                                <span className={`font-bold text-lg ${balanceInCents >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {(balanceInCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <button 
                      onClick={() => setShowSettleUp(true)} 
                      className="w-full mt-6 px-4 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors shadow-sm"
                    >
                      💸 Settle Up
                    </button>
                </div>

                <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Expenses</h2>
                        <button 
                          onClick={() => setShowAddExpense(true)} 
                          className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                        >
                          + Add Expense
                        </button>
                    </div>
                    <ul className="space-y-3">
                        {expenses.length > 0 ? expenses.map(e => (
                             <li key={e._id} className="p-5 border border-gray-200 rounded-xl bg-gradient-to-br from-gray-50 to-white">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="font-semibold text-gray-900 text-lg">{e.description}</p>
                                    <p className="font-bold text-xl text-gray-900">{(e.amountInCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</p>
                                </div>
                                <div className="flex flex-col gap-1 text-sm text-gray-600">
                                  <p>Paid by <span className="font-medium text-gray-900">{findMemberName(e.paidBy)}</span></p>
                                  <p>Split between <span className="font-medium text-gray-900">{e.sharedBy.map(id => findMemberName(id)).join(', ')}</span></p>
                                </div>
                            </li>
                        )) : (
                          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                            <p className="text-gray-500 font-medium">No expenses logged yet</p>
                            <p className="text-gray-400 text-sm mt-1">Click "Add Expense" to get started</p>
                          </div>
                        )}
                    </ul>
                </div>
            </div>

            {showAddExpense && <AddExpenseModal user={user} groupId={groupId} members={members} onClose={() => setShowAddExpense(false)} onExpenseAdded={fetchData} />}
            {showSettleUp && <SettleUpModal groupId={groupId} members={members} user={user} onClose={() => setShowSettleUp(false)} />}
        </div>
    );
}