import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Gift, Map, Truck, BarChart3, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';

const AuthLayout = () => {
  const { appName, appLogo } = useApp();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F9FC] font-sans antialiased">
      {/* Left Panel: Information & Branding (Visible on desktop/tablet) */}
      <div className="hidden md:flex md:w-1/2 bg-[#0B2346] text-white p-12 lg:p-16 flex-col justify-between relative overflow-hidden">
        {/* Decorative subtle background overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#18477D]/30 via-transparent to-transparent opacity-60 pointer-events-none" />
        
        {/* Header Logo */}
        <Link to="/" className="flex items-center space-x-3 z-10 self-start">
          <div className="w-10 h-10 rounded-xl bg-[#0D7377] flex items-center justify-center text-white shadow-md shadow-[#0D7377]/10">
            {appLogo ? (
              <img src={appLogo} alt={appName} className="w-6 h-6 object-contain rounded-md" />
            ) : (
              <Gift className="w-5.5 h-5.5" />
            )}
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white block leading-tight">
              {appName}
            </span>
            <span className="text-[10px] text-slate-300 font-medium tracking-wide uppercase">
              Sistem Manajemen Internal
            </span>
          </div>
        </Link>
 
        {/* Center Content */}
        <div className="z-10 max-w-lg space-y-8 my-auto">
          <div className="space-y-4">
            <h1 className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight text-white">
              Kelola dan Salurkan Kebaikan Secara Terintegrasi
            </h1>
            <p className="text-slate-300 text-sm lg:text-base leading-relaxed">
              Selamat datang di portal operasional staf {appName}. Gunakan akun Anda untuk mengelola permohonan donasi, memetakan rute kurir lapangan, dan menyusun rekap laporan berkala.
            </p>
          </div>
 
          {/* List of features */}
          <div className="space-y-4 pt-4 border-t border-[#123564]/50">
            {/* Feature 1 */}
            <div className="flex items-start space-x-3.5">
              <div className="p-2 rounded-lg bg-[#123564]/50 text-[#0D7377] mt-0.5">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Manajemen Armada & Driver</h4>
                <p className="text-xs text-slate-400 mt-0.5">Atur status aktif armada kendaraan dan penugasan driver harian.</p>
              </div>
            </div>
 
            {/* Feature 2 */}
            <div className="flex items-start space-x-3.5">
              <div className="p-2 rounded-lg bg-[#123564]/50 text-[#0D7377] mt-0.5">
                <Map className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Optimasi Rute Otomatis</h4>
                <p className="text-xs text-slate-400 mt-0.5">Penyusunan rute penjemputan terpola berdasarkan kedekatan wilayah.</p>
              </div>
            </div>
 
            {/* Feature 3 */}
            <div className="flex items-start space-x-3.5">
              <div className="p-2 rounded-lg bg-[#123564]/50 text-[#0D7377] mt-0.5">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Rekapitulasi Laporan</h4>
                <p className="text-xs text-slate-400 mt-0.5">Pantau metrik donasi masuk dan ekspor data ke format PDF & Excel.</p>
              </div>
            </div>
          </div>
        </div>
 
        {/* Footer */}
        <div className="z-10 flex items-center space-x-2 text-xs text-slate-400">
          <Heart className="w-4 h-4 text-emerald-500 fill-emerald-500" />
          <span>Sistem Manajemen {appName} &copy; {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Right Panel: Outlet containing Login Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

