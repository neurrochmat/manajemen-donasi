import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Truck, User } from 'lucide-react';
import { logoutUser } from '../api/auth';

const DriverLayout = () => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('user_name') || 'Driver';

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error(err);
    } finally {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col font-sans">
      {/* Header bar */}
      <header className="bg-[#0B2346] text-white py-3.5 px-4 shadow-md sticky top-0 z-40">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm tracking-tight">Driver Panel</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 text-xs text-slate-300">
              <User className="w-3.5 h-3.5" />
              <span className="font-medium max-w-[80px] truncate">{userName}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-all active:scale-95"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 w-full max-w-md mx-auto p-4 pb-12">
        <Outlet />
      </main>
    </div>
  );
};

export default DriverLayout;
