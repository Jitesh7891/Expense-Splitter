import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import AuthPage from './components/AuthPage';
import GroupLobby from './components/GroupLobby';
import GroupDashboard from './components/GroupDashboard';
import PersonalSettlementPage from './components/PersonalSettlementPage';

export default function App() {
  const { user, login, logout, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState('lobby');
  const [currentGroupId, setCurrentGroupId] = useState(null);

  const navigateTo = (view) => {
    setCurrentGroupId(null);
    setCurrentView(view);
  };

  const handleSelectGroup = (groupId) => {
    setCurrentGroupId(groupId);
    setCurrentView('dashboard');
  };

  const renderContent = () => {
    if (!user) {
      return <AuthPage onLogin={login} />;
    }
    
    switch (currentView) {
      case 'dashboard':
        return <GroupDashboard user={user} groupId={currentGroupId} onBack={() => navigateTo('lobby')} />;
      case 'personalSettlement':
        return <PersonalSettlementPage user={user} onBack={() => navigateTo('lobby')} />;
      case 'lobby':
      default:
        return <GroupLobby user={user} onSelectGroup={handleSelectGroup} onNavigateToSettlement={() => navigateTo('personalSettlement')} />;
    }
  };

  if (isLoading) {
    return <div className="h-screen bg-gray-100 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <h1 className="text-2xl font-bold text-gray-900">💸 Expense Splitter</h1>
            {user && (
              <div className="flex items-center space-x-4">
                <span className="text-gray-600 hidden sm:block">Welcome, {user.name}</span>
                <button onClick={logout} className="px-3 py-2 bg-red-500 text-white text-sm font-semibold rounded-md hover:bg-red-600 transition-colors">Logout</button>
              </div>
            )}
          </div>
        </div>
      </nav>
      <main className="max-w-7xlmx-auto p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
    </div>
  );
}