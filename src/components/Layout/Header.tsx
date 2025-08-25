import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { LogOut, User, TrendingUp } from 'lucide-react';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-700 hover:text-white';
  };

  return (
    <header className="bg-blue-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <TrendingUp className="h-8 w-8 text-white mr-2" />
              <h1 className="text-white text-xl font-bold">Paper Trading</h1>
            </div>
            <nav className="hidden md:block ml-10">
              <div className="flex space-x-4">
                <button
                  onClick={() => navigate('/dashboard')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard')}`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/trading')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/trading')}`}
                >
                  Trading
                </button>
                <button
                  onClick={() => navigate('/portfolio')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/portfolio')}`}
                >
                  Portfolio
                </button>
                <button
                  onClick={() => navigate('/orders')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/orders')}`}
                >
                  Orders
                </button>
              </div>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-white">
              <User className="h-5 w-5 mr-2" />
              <span className="text-sm">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;