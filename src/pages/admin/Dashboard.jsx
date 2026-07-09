import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDashboardSummary } from '../../api/dashboard';
import {
  LayoutDashboard,
  Gift,
  Truck,
  User,
  Map,
  Settings,
  BarChart3,
  Inbox,
  CheckCircle2,
  XCircle,
  Activity,
  ArrowUpRight,
  Loader2,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Package,
  Smartphone,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchDashboardSummary();
      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.message || 'Gagal memuat ringkasan dashboard.');
      }
    } catch (err) {
      setError('Gagal menghubungkan ke server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const formatRelativeTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit yang lalu`;
    if (diffHours < 24) return `${diffHours} jam yang lalu`;

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-rose-600" />;
      default:
        return <Inbox className="w-4 h-4 text-blue-600" />;
    }
  };

  const getActivityBg = (type) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-50';
      case 'warning':
        return 'bg-amber-50';
      case 'error':
        return 'bg-rose-50';
      default:
        return 'bg-blue-50';
    }
  };

  const quickActions = [
    { name: 'Donasi Masuk', path: '/admin/donation-requests', desc: 'Verifikasi & kelola request publik', icon: Gift, color: 'text-indigo-600 bg-indigo-50 border-indigo-100 hover:bg-indigo-100/50' },
    { name: 'Buat Rute Pickup', path: '/admin/pickup-routes/generate', desc: 'Generate rute kurir lapangan', icon: Map, color: 'text-emerald-600 bg-emerald-50 border-emerald-100 hover:bg-emerald-100/50' },
    { name: 'Kelola Kendaraan', path: '/admin/vehicles', desc: 'Atur kapasitas & status armada', icon: Truck, color: 'text-amber-600 bg-amber-50 border-amber-100 hover:bg-amber-100/50' },
    { name: 'Kelola Driver', path: '/admin/drivers', desc: 'Atur penugasan driver aktif', icon: User, color: 'text-blue-600 bg-blue-50 border-blue-100 hover:bg-blue-100/50' },
    { name: 'Lihat Laporan', path: '/admin/reports', desc: 'Ekspor laporan operasional', icon: BarChart3, color: 'text-purple-600 bg-purple-50 border-purple-100 hover:bg-purple-100/50' },
    { name: 'Pengaturan Sistem', path: '/admin/settings', desc: 'Ubah default pembobotan poin', icon: Settings, color: 'text-slate-600 bg-slate-50 border-slate-100 hover:bg-slate-100/50' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Hero / Header Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Dashboard Admin</h1>
          <p className="text-sm text-slate-500 mt-1">Ringkasan harian operasional dan status sistem pengumpulan donasi barang.</p>
        </div>
        <div className="flex items-center space-x-2 self-start sm:self-center px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Sistem Online</span>
        </div>
      </div>

      {loading ? (
        /* Loading / Skeleton State */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-3 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl"></div>
                  <div className="w-12 h-3.5 bg-slate-100 rounded"></div>
                </div>
                <div className="w-24 h-6 bg-slate-100 rounded"></div>
                <div className="w-32 h-3 bg-slate-100 rounded"></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4 animate-pulse">
              <div className="w-36 h-4 bg-slate-100 rounded pb-3"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-3 py-2">
                  <div className="w-8 h-8 bg-slate-100 rounded-full"></div>
                  <div className="space-y-2 flex-1">
                    <div className="w-2/3 h-3.5 bg-slate-100 rounded"></div>
                    <div className="w-1/3 h-3 bg-slate-100 rounded"></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4 animate-pulse">
                <div className="w-36 h-4 bg-slate-100 rounded pb-3"></div>
                <div className="grid grid-cols-2 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-16 bg-slate-100 rounded-xl"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Terjadi Kesalahan</p>
            <p className="text-xs text-rose-700/80 mt-0.5">{error}</p>
          </div>
          <button
            onClick={loadDashboard}
            className="px-3 py-1.5 bg-white border border-rose-200 hover:bg-rose-100/30 text-rose-800 font-bold text-xs rounded-lg transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        /* Real Dashboard Content */
        <div className="space-y-6">
          
          {/* Row 1: Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Permintaan Masuk */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100/50">
                  <Inbox className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">Hari Ini</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mt-4">{data.total_requests_today}</h3>
              <p className="text-[11px] text-slate-400 font-medium mt-1">Total formulir donasi baru masuk</p>
            </div>

            {/* Pickup Terjadwal */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100/50">
                  <Map className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">Hari Ini</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mt-4">{data.total_pickup_scheduled_today}</h3>
              <p className="text-[11px] text-slate-400 font-medium mt-1">Total stops pickup terjadwal</p>
            </div>

            {/* Donasi Selesai */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100/50">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">Hari Ini</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mt-4">{data.total_completed_today}</h3>
              <p className="text-[11px] text-slate-400 font-medium mt-1">Donasi sukses dikumpulkan</p>
            </div>

            {/* Donasi Gagal */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl border border-rose-100/50">
                  <XCircle className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">Hari Ini</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mt-4">{data.total_failed_today}</h3>
              <p className="text-[11px] text-slate-400 font-medium mt-1">Donasi gagal diselesaikan</p>
            </div>

          </div>

          {/* Row 2: Double Grid (Activities vs Methods/Pickup stats) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left: Recent Activities */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-[#0B2346]" />
                  <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aktivitas Operasional Terbaru</h2>
                </div>
                <button
                  onClick={() => navigate('/admin/donation-requests')}
                  className="text-[#0B2346] hover:text-[#1e5aa3] font-bold text-xs flex items-center space-x-0.5 transition-colors"
                >
                  <span>Lihat Semua</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-[#EEF2F7] max-h-[360px] overflow-y-auto pr-1">
                {data.recent_activities.map((activity, idx) => (
                  <div key={idx} className="flex items-start space-x-3 py-3 first:pt-0 last:pb-0 hover:bg-slate-50/30 rounded-lg px-2 -mx-2 transition-colors">
                    <div className={`p-2 rounded-lg ${getActivityBg(activity.icon_type)} mt-0.5`}>
                      {getActivityIcon(activity.icon_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 leading-normal">{activity.description}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[10px] text-slate-400 font-bold">{activity.request_code}</span>
                        <span className="text-[10px] text-slate-300">•</span>
                        <span className="text-[10px] text-slate-400 font-medium">{formatRelativeTime(activity.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {data.recent_activities.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 space-y-3">
                    <Inbox className="w-8 h-8 text-slate-300" />
                    <p className="text-xs text-slate-400 italic">Belum ada aktivitas operasional hari ini.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Methods & Pickup summary */}
            <div className="space-y-6">
              
              {/* Method Summary */}
              <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-[#EEF2F7] pb-3">
                  Metode Donasi Masuk Hari Ini
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Diantar Langsung */}
                  <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Diantar Langsung</p>
                      <h4 className="text-base font-bold text-[#0B2346] mt-0.5">{data.donation_methods_today.diantar_langsung}</h4>
                    </div>
                    <div className="p-2 bg-slate-100 text-slate-500 rounded-lg">
                      <Package className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Ojek Online */}
                  <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Ojek Online</p>
                      <h4 className="text-base font-bold text-[#0B2346] mt-0.5">{data.donation_methods_today.ojek_online}</h4>
                    </div>
                    <div className="p-2 bg-slate-100 text-slate-500 rounded-lg">
                      <Smartphone className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Ekspedisi */}
                  <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Ekspedisi</p>
                      <h4 className="text-base font-bold text-[#0B2346] mt-0.5">{data.donation_methods_today.ekspedisi}</h4>
                    </div>
                    <div className="p-2 bg-slate-100 text-slate-500 rounded-lg">
                      <Truck className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Pickup */}
                  <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Layanan Pickup</p>
                      <h4 className="text-base font-bold text-[#0B2346] mt-0.5">{data.donation_methods_today.pickup}</h4>
                    </div>
                    <div className="p-2 bg-slate-100 text-slate-500 rounded-lg">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>

                </div>
              </div>

              {/* Pickup Summary Stats */}
              <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-[#EEF2F7] pb-3">
                  Ringkasan Pickup Hari Ini
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Rute Aktif */}
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                      <Map className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Rute Aktif</p>
                      <h4 className="text-sm font-bold text-slate-800">{data.active_routes_today} rute</h4>
                    </div>
                  </div>

                  {/* Driver Bertugas */}
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Driver Jalan</p>
                      <h4 className="text-sm font-bold text-slate-800">{data.active_drivers_today} driver</h4>
                    </div>
                  </div>

                  {/* Kendaraan Aktif */}
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Armada Jalan</p>
                      <h4 className="text-sm font-bold text-slate-800">{data.active_vehicles_today} unit</h4>
                    </div>
                  </div>

                  {/* Total Stops */}
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Total Stops</p>
                      <h4 className="text-sm font-bold text-slate-800">{data.total_pickup_stops_today} stop</h4>
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>

          {/* Quick Actions Panel */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Aksi Cepat</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => navigate(action.path)}
                  className={`p-4 border text-left rounded-2xl flex items-start space-x-3.5 transition-all active:scale-[0.98] ${action.color}`}
                >
                  <div className="p-2 rounded-xl bg-white/80 border border-inherit/40 shadow-sm mt-0.5">
                    <action.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 flex items-center space-x-0.5">
                      <span>{action.name}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-60" />
                    </h4>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5 leading-normal">{action.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default Dashboard;
