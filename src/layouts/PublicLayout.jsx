import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Gift, Heart, Phone, Mail, MapPin, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PublicLayout = () => {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { appName, appLogo } = useApp();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    // Scroll to top on route change
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col font-inter antialiased">
      {/* Navbar */}
      <nav 
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/80 py-3.5' 
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-[#0D7377] flex items-center justify-center text-white shadow-md shadow-[#0D7377]/10 transition-transform group-hover:scale-105 duration-200">
              {appLogo ? (
                <img src={appLogo} alt={appName} className="w-6 h-6 object-contain rounded-md" />
              ) : (
                <Gift className="w-5.5 h-5.5" />
              )}
            </div>
            <div>
              <span className="font-jakarta font-bold text-lg tracking-tight text-[#0B2346] block leading-tight">
                {appName}
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">
                Peduli & Berbagi
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`text-sm font-medium transition-colors ${
                location.pathname === '/' 
                  ? 'text-[#0D7377] font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Beranda
            </Link>
            <a 
              href="/#cara-kerja" 
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cara Kerja
            </a>
            <a 
              href="/#metode" 
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Metode Donasi
            </a>
            <Link 
              to="/donasi" 
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#0D7377] hover:bg-[#0b6366] text-white transition-all duration-200 shadow-sm hover:shadow active:scale-[0.98]"
            >
              Donasikan Sekarang
            </Link>
            <Link 
              to="/login" 
              className="text-sm font-semibold text-[#0B2346] hover:text-[#0D7377] transition-colors border-l border-slate-200 pl-6"
            >
              Masuk Staff
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200 shadow-lg py-4 px-6 space-y-4 flex flex-col transition-all duration-300">
            <Link 
              to="/" 
              className={`text-base font-medium py-1 ${
                location.pathname === '/' ? 'text-[#0D7377] font-bold' : 'text-slate-600'
              }`}
            >
              Beranda
            </Link>
            <a 
              href="/#cara-kerja" 
              className="text-base font-medium text-slate-600 py-1"
            >
              Cara Kerja
            </a>
            <a 
              href="/#metode" 
              className="text-base font-medium text-slate-600 py-1"
            >
              Metode Donasi
            </a>
            <hr className="border-slate-100" />
            <Link 
              to="/donasi" 
              className="w-full text-center py-3 text-base font-semibold rounded-xl bg-[#0D7377] text-white block"
            >
              Donasikan Sekarang
            </Link>
            <Link 
              to="/login" 
              className="w-full text-center py-2.5 text-base font-semibold text-[#0B2346] border border-slate-200 rounded-xl block"
            >
              Masuk Staff
            </Link>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0B2346] text-slate-300 pt-16 pb-12 border-t border-[#123564]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-12 border-b border-slate-800">
            {/* Brand column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#0D7377] flex items-center justify-center text-white">
                  {appLogo ? (
                    <img src={appLogo} alt={appName} className="w-5 h-5 object-contain rounded-md" />
                  ) : (
                    <Gift className="w-5 h-5" />
                  )}
                </div>
                <span className="font-jakarta font-bold text-lg tracking-tight text-white">
                  {appName}
                </span>
              </div>
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                Platform penyaluran donasi barang yang dikelola secara transparan dan terjadwal. Kami membantu menghubungkan niat baik Anda dengan kebutuhan operasional sosial nyata di lapangan.
              </p>
              <div className="flex items-center space-x-2 text-xs text-[#0D7377] bg-[#0D7377]/10 w-fit px-3 py-1 rounded-full font-medium">
                <Heart className="w-3.5 h-3.5 fill-[#0D7377]" />
                <span>Bantu Sesama, Kurangi Limbah</span>
              </div>
            </div>

            {/* Quick links */}
            <div className="md:col-span-3 space-y-4">
              <h4 className="font-jakarta font-bold text-white text-sm tracking-wider uppercase">
                Navigasi
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">Beranda</Link>
                </li>
                <li>
                  <a href="/#cara-kerja" className="hover:text-white transition-colors">Cara Kerja</a>
                </li>
                <li>
                  <a href="/#metode" className="hover:text-white transition-colors">Metode Pengiriman</a>
                </li>
                <li>
                  <Link to="/donasi" className="hover:text-[#0D7377] text-emerald-400 font-medium transition-colors">
                    Mulai Donasi
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contacts info */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="font-jakarta font-bold text-white text-sm tracking-wider uppercase">
                Hubungi Kami
              </h4>
              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-[#0D7377] shrink-0 mt-0.5" />
                  <span className="text-slate-400 leading-relaxed">
                    Depot Donasi Utama, Jl. Raya Pemuda No. 102, Jakarta Timur, Indonesia
                  </span>
                </li>
                <li className="flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-[#0D7377] shrink-0" />
                  <span className="text-slate-400">+62 812-3456-7890 (WA)</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Mail className="w-4 h-4 text-[#0D7377] shrink-0" />
                  <span className="text-slate-400">info@donasibarang.or.id</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright line */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>&copy; {new Date().getFullYear()} {appName}. Hak Cipta Dilindungi.</p>
            <div className="flex space-x-6">
              <span className="hover:text-slate-400 cursor-pointer">Kebijakan Privasi</span>
              <span className="hover:text-slate-400 cursor-pointer">Syarat & Ketentuan</span>
              <Link to="/login" className="hover:text-slate-400">Panel Staff</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
