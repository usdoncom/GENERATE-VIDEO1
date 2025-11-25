import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CreateVideoPage from './pages/CreateVideoPage';
import HistoryPage from './pages/HistoryPage';
import VideoDetailPage from './pages/VideoDetailPage';
import { User } from './types';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<string>('login');
  const [pageParams, setPageParams] = useState<any>({});

  useEffect(() => {
    // Check initial session
    const currentUser = storageService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setCurrentPage('login');
  };

  const handleNavigate = (page: string, params?: any) => {
    setCurrentPage(page);
    if (params) setPageParams(params);
    window.scrollTo(0, 0);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />
      
      <main className="container mx-auto">
        {currentPage === 'dashboard' && (
          <DashboardPage user={user} onNavigate={handleNavigate} />
        )}
        {currentPage === 'create' && (
          <CreateVideoPage user={user} onNavigate={handleNavigate} />
        )}
        {currentPage === 'history' && (
          <HistoryPage user={user} onNavigate={handleNavigate} />
        )}
        {currentPage === 'video' && (
           <VideoDetailPage id={pageParams.id} onNavigate={handleNavigate} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-12 mb-20 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            © 2025 IMG2VID AI PRO – Built with ❤️ and Google Veo AI
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;