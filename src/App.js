import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DailyPlanner from './components/DailyPlanner';
import QuickLinks from './components/QuickLinks';
import Login from './components/Login';

function AppContent() {
  const { user, loading } = useAuth();

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!user) {
    return <Login />;
  }

  // Show main app if authenticated
  return (
    <div className="min-h-screen bg-[#0e1016] px-4 md:px-12 py-6">
      <div className="max-w-[1600px] mx-auto h-screen flex flex-col lg:flex-row gap-10 items-stretch">
        {/* Daily Planning Section - 70% width */}
        <div className="flex-[7] min-w-0 flex flex-col">
          <DailyPlanner />
        </div>
        {/* Quick Links Section - 30% width */}
        <div className="flex-[3] min-w-0 flex flex-col">
          <QuickLinks />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App; 