import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Settings, 
  Package, 
  Truck, 
  User, 
  Map, 
  BarChart3, 
  LogOut, 
  Gift,
  LayoutDashboard,
  Menu,
  PanelLeftClose
} from 'lucide-react';
import { logoutUser } from '../api/auth';
import { useApp } from '../context/AppContext';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { appName, appLogo } = useApp();
  const userName = localStorage.getItem('user_name') || 'Admin Utama';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    if (confirm('Apakah Anda yakin ingin keluar dari sistem?')) {
      await logoutUser();
      navigate('/login');
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, active: true },
    { name: 'Pengaturan', path: '/admin/settings', icon: Settings, active: true },
    { name: 'Donasi Masuk', path: '/admin/donation-requests', icon: Package, active: true },
    { name: 'Kendaraan', path: '/admin/vehicles', icon: Truck, active: true },
    { name: 'Driver', path: '/admin/drivers', icon: User, active: true },
    { name: 'Rute Pickup', path: '/admin/pickup-routes', icon: Map, active: true },
    { name: 'Laporan', path: '/admin/reports', icon: BarChart3, active: true },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F9FC] text-slate-800 font-sans">
      
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-[#0B2346] border-b border-slate-700 z-20">
        <div className="flex items-center space-x-2">
          {appLogo ? (
            <img src={appLogo} alt={appName} className="w-6 h-6 object-contain rounded-md" />
          ) : (
            <Gift className="w-6 h-6 text-white" />
          )}
          <span className="font-bold text-lg tracking-wider text-white uppercase">{appName}</span>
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
        fixed inset-y-0 left-0 transform md:relative md:translate-x-0 transition-all duration-300 ease-in-out
        bg-[#0B2346] border-r border-[#123564]/30 flex flex-col justify-between z-30
        ${sidebarCollapsed ? 'md:w-0 md:overflow-hidden md:border-r-0' : 'w-64'}
        ${mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full'} md:flex
      `}>
        <div>
          {/* Logo */}
          <div className="hidden md:flex items-center space-x-3 p-6 border-b border-[#123564]/50">
            {appLogo ? (
              <img src={appLogo} alt={appName} className="w-8 h-8 object-contain rounded-lg" />
            ) : (
              <Gift className="w-8 h-8 text-white" />
            )}
            <span className="font-extrabold text-xl tracking-wider text-white uppercase">{appName}</span>
          </div>

          {/* User Profile Snapshot */}
          <div className="p-6 flex items-center space-x-3 border-b border-[#123564]/20 bg-[#123564]/20">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-sm text-white">{userName}</p>
              <p className="text-xs text-indigo-300 font-medium">Administrator</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {navItems.map((item, idx) => {
              const isActive = location.pathname === item.path;
              const IconComponent = item.icon;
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
                      ? 'bg-[#123564] text-white shadow-sm' 
                      : item.active 
                        ? 'text-slate-300 hover:bg-[#123564]/40 hover:text-white' 
                        : 'text-slate-500 cursor-not-allowed'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <IconComponent className="w-5 h-5" />
                    <span>{item.name}</span>
                  </div>
                  {item.label && (
                    <span className="text-[10px] bg-[#123564]/60 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700/30">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="p-4 border-t border-[#123564]/30 bg-black/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-950/30 hover:text-rose-200 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-x-hidden min-h-screen">
        {/* Top Navbar */}
        <header className="hidden md:flex items-center justify-between p-4 border-b border-[#EEF2F7] bg-white sticky top-0 z-10">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            title={sidebarCollapsed ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
          >
            {sidebarCollapsed ? <Menu className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
          </button>
          <div />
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
