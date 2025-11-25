import React from 'react';
import { LogOut, Video, User as UserIcon, History } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, currentPage, onNavigate }) => {
  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div 
            className="flex-shrink-0 flex items-center cursor-pointer gap-2"
            onClick={() => onNavigate('dashboard')}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
              AI
            </div>
            <span className="font-bold text-xl text-gray-900 tracking-tight">IMG2VID</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => onNavigate('dashboard')}
              className={`text-sm font-medium transition-colors ${currentPage === 'dashboard' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => onNavigate('create')}
              className={`text-sm font-medium transition-colors ${currentPage === 'create' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Create Video
            </button>
            <button 
              onClick={() => onNavigate('history')}
              className={`text-sm font-medium transition-colors ${currentPage === 'history' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              History
            </button>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">Free Plan</p>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu Bar (Bottom fixed for mobile feel) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-3 z-50">
        <button onClick={() => onNavigate('dashboard')} className={`flex flex-col items-center ${currentPage === 'dashboard' ? 'text-blue-600' : 'text-gray-400'}`}>
          <UserIcon size={24} />
          <span className="text-[10px] mt-1">Home</span>
        </button>
        <button onClick={() => onNavigate('create')} className={`flex flex-col items-center ${currentPage === 'create' ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className="bg-blue-600 text-white p-3 rounded-full -mt-8 shadow-lg border-4 border-white">
            <Video size={24} />
          </div>
        </button>
        <button onClick={() => onNavigate('history')} className={`flex flex-col items-center ${currentPage === 'history' ? 'text-blue-600' : 'text-gray-400'}`}>
          <History size={24} />
          <span className="text-[10px] mt-1">History</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;