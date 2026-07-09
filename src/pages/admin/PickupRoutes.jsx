import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPickupRoutes } from '../../api/routes';
import { 
  Plus, 
  Map, 
  Filter, 
  Calendar, 
  Loader2, 
  AlertTriangle,
  Eye,
  Check,
  Truck,
  User,
  AlertCircle
} from 'lucide-react';

const PickupRoutes = () => {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter States
  const [routeDate, setRouteDate] = useState('');
  const [status, setStatus] = useState('');

  const loadRoutes = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        route_date: routeDate || undefined,
        status: status || undefined,
      };
      const response = await fetchPickupRoutes(params);
      if (response.success && response.data) {
        setRoutes(response.data);
      }
    } catch (err) {
      setError('Gagal memuat daftar rute penjemputan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoutes();
  }, [routeDate, status]);

  const handleResetFilters = () => {
    setRouteDate('');
    setStatus('');
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-100 border-slate-200 text-slate-600';
      case 'dijadwalkan':
        return 'bg-[#DCEBFF] border-[#2E90FA]/30 text-[#175CD3]';
      case 'dalam_perjalanan':
        return 'bg-indigo-50 border-indigo-200 text-indigo-700';
      case 'selesal':
      case 'selesai':
        return 'bg-[#DDF8EC] border-[#17B26A]/30 text-[#0F8A5F]';
      case 'dibatalkan':
        return 'bg-[#FEE4E2] border-[#E5484D]/30 text-[#B42318]';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-700';
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Rute Penjemputan</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola dan jadwalkan rute penjemputan armada harian.</p>
        </div>
        <button
          onClick={() => navigate('/admin/pickup-routes/generate')}
          className="px-4 py-2.5 bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Rute Baru</span>
        </button>
      </div>

      {/* Filter Card */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
          <Filter className="w-5 h-5 text-[#0B2346]" />
          <h2 className="text-sm font-semibold text-[#1F2937]">Penyaringan Rute</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Status Rute</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            >
              <option value="">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="dijadwalkan">Dijadwalkan</option>
              <option value="dalam_perjalanan">Dalam Perjalanan</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </div>

          {/* Tanggal Rute */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tanggal Rute</label>
            <input
              type="date"
              value={routeDate}
              onChange={(e) => setRouteDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            />
          </div>

          <div className="flex items-end justify-start sm:justify-end">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl border border-[#D1D5DB] text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
            <span className="text-slate-500 text-sm">Memuat daftar rute...</span>
          </div>
        ) : error ? (
          <div className="p-12 text-center text-rose-600 font-medium flex items-center justify-center space-x-2">
            <AlertCircle className="w-5 h-5 text-rose-500" />
            <span>{error}</span>
          </div>
        ) : routes.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <p className="text-lg font-semibold">Tidak Ada Rute Pickup</p>
            <p className="text-sm mt-1 text-slate-400">Belum ada rute penjemputan yang dibuat untuk parameter filter terpilih.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4 pl-6">Kode Rute</th>
                  <th className="p-4">Tanggal Rute</th>
                  <th className="p-4">Kendaraan Assigned</th>
                  <th className="p-4">Driver Assigned</th>
                  <th className="p-4 text-center">Jumlah Stops</th>
                  <th className="p-4 text-center">Beban Muatan (Used/Max)</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center pr-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {routes.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F7F9FC]/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[#0B2346] tracking-tight">
                      {r.route_code}
                    </td>
                    <td className="p-4 text-slate-600">
                      {formatDate(r.route_date)}
                    </td>
                    <td className="p-4 font-semibold text-slate-800">
                      <div className="flex items-center space-x-1">
                        <Truck className="w-3.5 h-3.5 text-slate-400" />
                        <span>{r.vehicle?.vehicle_name || 'Tidak ada'}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-mono mt-0.5">{r.vehicle?.plate_number}</div>
                    </td>
                    <td className="p-4 text-slate-600">
                      <div className="flex items-center space-x-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{r.driver?.name || 'Driver belum ditugaskan'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-700">
                      {r.total_stops} titik
                    </td>
                    <td className="p-4 text-center">
                      <div className="text-slate-800 font-bold">
                        {r.used_capacity_points} pt <span className="text-slate-400 font-normal">/ {r.total_capacity_points} pt</span>
                      </div>
                      <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1 mx-auto">
                        <div 
                          className="bg-[#0B2346] h-full" 
                          style={{ width: `${Math.min((r.used_capacity_points / r.total_capacity_points) * 100, 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="p-4 text-center pr-6">
                      <button
                        onClick={() => navigate(`/admin/pickup-routes/${r.id}`)}
                        className="p-2 rounded-lg border border-[#D1D5DB] text-[#0B2346] hover:bg-[#0B2346] hover:text-white transition-all flex items-center justify-center mx-auto space-x-1"
                        title="Lihat Detail Rute"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-xs font-semibold px-1">Detail</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PickupRoutes;
