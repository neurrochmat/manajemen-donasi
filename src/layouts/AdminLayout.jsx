import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { logoutUser } from '../api/auth';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = localStorage.getItem('user_name') || 'Admin Utama';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    if (confirm('Apakah Anda yakin ingin keluar dari sistem?')) {
      await logoutUser();
      navigate('/login');
    }
  };

  const navItems = [
    { name: 'Pengaturan', path: '/admin/settings', icon: '⚙️', active: true },
    { name: 'Donasi Masuk', path: '#', icon: '📦', active: false, label: 'Fase 3' },
    { name: 'Kendaraan', path: '#', icon: '🚚', active: false, label: 'Fase 4' },
    { name: 'Driver', path: '#', icon: '👤', active: false, label: 'Fase 4' },
    { name: 'Rute Pickup', path: '#', icon: '🗺️', active: false, label: 'Fase 5' },
    { name: 'Laporan', path: '#', icon: '📊', active: false, label: 'Fase 8' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#080c14] text-slate-100 font-sans">
      
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-[#0d1424] border-b border-slate-800/80 z-20">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🎁</span>
          <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">DONASI BARANG</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-colors"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 transform md:relative md:translate-x-0 transition-transform duration-300 ease-in-out
        w-64 bg-[#0c1222] border-r border-slate-800/50 flex flex-col justify-between z-30
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:flex
      `}>
        <div>
          {/* Logo */}
          <div className="hidden md:flex items-center space-x-3 p-6 border-b border-slate-800/50">
            <span className="text-3xl animate-bounce">🎁</span>
            <span className="font-extrabold text-xl tracking-wider bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">DONASI</span>
          </div>

          {/* User Profile Snapshot */}
          <div className="p-6 flex items-center space-x-3 border-b border-slate-800/20 bg-slate-900/10">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-sm text-slate-200">{userName}</p>
              <p className="text-xs text-indigo-400 font-medium">Administrator</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {navItems.map((item, idx) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (item.active) {
                      navigate(item.path);
                      setMobileMenuOpen(false);
                    }
                  }}
                  className={`
                    w-full flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-all duration-200 group
                    ${isActive 
                      ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white shadow-lg shadow-indigo-600/10' 
                      : item.active 
                        ? 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200' 
                        : 'text-slate-600 cursor-not-allowed'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <span className={`text-base ${isActive ? 'scale-110' : 'group-hover:scale-110 transition-transform'}`}>{item.icon}</span>
                    <span>{item.name}</span>
                  </div>
                  {item.label && (
                    <span className="text-[10px] bg-slate-800/80 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700/50">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="p-4 border-t border-slate-800/30 bg-slate-950/20">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-colors"
          >
            <span>🚪</span>
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-x-hidden min-h-screen">
        {/* Top Navbar */}
        <header className="hidden md:flex items-center justify-end p-4 border-b border-slate-800/30 bg-[#090e18]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center space-x-4">
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold animate-pulse">
              System Online
            </span>
          </div>
        </header>

        {/* Content Wrapper */}
        <div className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto relative">
          <Outlet />
        </div>
      </main>

      {/* Overlay for mobile menu */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-25 md:hidden"
        />
      )}
    </div>
  );
};

export default AdminLayout;
