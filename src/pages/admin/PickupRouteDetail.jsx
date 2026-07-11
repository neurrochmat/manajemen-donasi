import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchPickupRouteDetail, assignPickupRoute } from '../../api/routes';
import { fetchVehicles } from '../../api/vehicles';
import { fetchDrivers } from '../../api/drivers';
import RouteMapPreview from '../../components/RouteMapPreview';
import { 
  ArrowLeft, 
  MapPin, 
  Truck, 
  User, 
  Calendar, 
  Loader2, 
  AlertTriangle,
  Package,
  Clock,
  Compass,
  Map as MapIcon
} from 'lucide-react';

const PickupRouteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form & assign states
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverUserId, setSelectedDriverUserId] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const loadRouteDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchPickupRouteDetail(id);
      if (response.success && response.data) {
        const routeData = response.data;
        setRoute(routeData);
        
        // Prefill values
        setSelectedVehicleId(routeData.vehicle_id || '');
        setSelectedDriverUserId(routeData.driver_user_id || '');

        if (routeData.status === 'draft') {
          try {
            const [vRes, dRes] = await Promise.all([
              fetchVehicles(),
              fetchDrivers()
            ]);
            setVehicles((vRes.data || []).filter(v => v.status === 'aktif'));
            setDrivers((dRes.data || []).filter(d => d.is_active));
          } catch (optErr) {
            console.error('Failed to load active vehicles/drivers:', optErr);
          }
        }
      }
    } catch (err) {
      setError('Gagal memuat detail rute penjemputan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRouteDetail();
  }, [id]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (actionLoading) return;

    setActionLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const response = await assignPickupRoute(id, {
        vehicle_id: selectedVehicleId ? parseInt(selectedVehicleId, 10) : null,
        driver_user_id: selectedDriverUserId ? parseInt(selectedDriverUserId, 10) : null
      });

      if (response.success) {
        setActionSuccess('Rute berhasil ditugaskan & dijadwalkan!');
        // Reload detail to update status and UI
        await loadRouteDetail();
        // Clear message after timeout
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setActionError(err.response.data.message);
      } else {
        setActionError('Gagal menugaskan & mempublikasikan rute.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-100 border-slate-200 text-slate-600';
      case 'dijadwalkan':
        return 'bg-[#DCEBFF] border-[#2E90FA]/30 text-[#175CD3]';
      case 'dalam_perjalanan':
        return 'bg-indigo-50 border-indigo-200 text-indigo-700';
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
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
        <span className="text-slate-500 text-sm">Memuat detail rute...</span>
      </div>
    );
  }

  if (error || !route) {
    return (
      <div className="p-8 text-center bg-white border border-[#EEF2F7] rounded-2xl shadow-sm max-w-lg mx-auto">
        <AlertTriangle className="w-12 h-12 text-[#E5484D] mx-auto mb-4" />
        <p className="font-semibold text-slate-800">Gagal Memuat Detail Rute</p>
        <p className="text-sm text-slate-500 mt-1">{error || 'Rute penjemputan tidak ditemukan.'}</p>
        <button 
          onClick={() => navigate('/admin/pickup-routes')}
          className="mt-6 px-4 py-2 bg-[#0B2346] text-white rounded-xl text-sm font-semibold hover:bg-[#123564]"
        >
          Kembali ke Daftar Rute
        </button>
      </div>
    );
  }

  const utilizationPercentage = Math.min((route.used_capacity_points / route.total_capacity_points) * 100, 100) || 0;

  return (
    <div className="space-y-6">
      
      {/* Title & Back */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/admin/pickup-routes')}
          className="p-2.5 rounded-xl border border-[#D1D5DB] bg-white text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">{route.route_code}</h1>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(route.status)}`}>
              {route.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Tanggal Rute: {formatDate(route.route_date)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Configuration Cards */}
        <div className="space-y-6">
          {/* Card: Vehicle & Driver info */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3 flex items-center gap-1.5">
              <Truck className="w-5 h-5 text-[#0B2346]" /> Penugasan Armada
            </h2>
            
            {route.status === 'draft' ? (
              <form onSubmit={handleAssign} className="space-y-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Kendaraan (Aktif)</label>
                  <select
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-xs text-slate-700 focus:border-[#245C99] outline-none"
                  >
                    <option value="">Pilih Kendaraan...</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.vehicle_name} ({v.plate_number}) - Kapasitas {v.capacity_points} pt
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Driver (Aktif)</label>
                  <select
                    value={selectedDriverUserId}
                    onChange={(e) => setSelectedDriverUserId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-xs text-slate-700 focus:border-[#245C99] outline-none"
                  >
                    <option value="">Pilih Driver...</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  {actionError && (
                    <p className="text-[11px] text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{actionError}</p>
                  )}
                  {actionSuccess && (
                    <p className="text-[11px] text-emerald-600 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">{actionSuccess}</p>
                  )}
                  <button
                    type="submit"
                    disabled={actionLoading || !selectedVehicleId || !selectedDriverUserId}
                    className="w-full py-2.5 rounded-xl bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-xs transition-all flex items-center justify-center space-x-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                    <span>Tugaskan & Publikasikan Rute</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Kendaraan</p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">{route.vehicle?.vehicle_name || 'Tidak ada'}</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{route.vehicle?.plate_number}</p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Driver Penanggung Jawab</p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">{route.driver?.name || 'Belum ditugaskan'}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{route.driver?.phone || '-'}</p>
                </div>
              </div>
            )}
          </div>

          {/* Card: Capacity Utilization */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3 flex items-center gap-1.5">
              <Package className="w-5 h-5 text-[#0B2346]" /> Utilisasi Kapasitas
            </h2>

            <div className="space-y-3">
              <div className="flex justify-between items-baseline text-slate-700">
                <span className="text-xs font-semibold">Total Muatan Poin</span>
                <span className="text-lg font-extrabold text-[#0B2346]">
                  {route.used_capacity_points} pt <span className="text-slate-400 font-normal text-xs">/ {route.total_capacity_points} pt</span>
                </span>
              </div>

              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-[#0B2346] h-full transition-all duration-300" 
                  style={{ width: `${utilizationPercentage}%` }}
                />
              </div>
              
              <p className="text-[11px] text-slate-400 leading-normal">
                Persentase muatan terisi sebesar <strong>{utilizationPercentage.toFixed(1)}%</strong> dari total batas bobot volume kendaraan.
              </p>
            </div>
          </div>

          {/* Card: Kantor Info */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3 flex items-center gap-1.5">
              <Compass className="w-5 h-5 text-[#0B2346]" /> Titik Awal Kantor
            </h2>
            <div className="space-y-2 text-xs">
              <p className="text-slate-500">Rute dihitung mulai dari lokasi Kantor:</p>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl font-mono text-[#0B2346]">
                Lat: {route.depot_latitude}<br/>
                Long: {route.depot_longitude}
              </div>
              {route.optimization_notes && (
                <p className="text-[11px] text-slate-400 italic mt-2">
                  Keterangan: {route.optimization_notes}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Stops Progression Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3">Daftar Titik Penjemputan Terurut</h2>

            <div className="relative pl-6 border-l border-slate-200 space-y-6 pt-2">
              
              {/* Kantor Starter Stop representation */}
              <div className="relative">
                <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-[#0B2346] border-2 border-white shadow-sm flex items-center justify-center" />
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#0B2346] uppercase tracking-wider">Start - Lokasi Kantor</div>
                  <div className="text-xs text-slate-400">Koordinat awal keberangkatan armada kendaraan.</div>
                </div>
              </div>

              {/* Stops list loops */}
              {route.stops.map((stop, index) => (
                <div key={stop.id} className="relative">
                  {/* Bullet */}
                  <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-indigo-600 border-2 border-white shadow-sm flex items-center justify-center text-[8px] font-bold text-white">
                    {stop.stop_order}
                  </div>

                  {/* Body Content */}
                  <div className="bg-slate-50/50 border border-[#EEF2F7] rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-xs text-[#0B2346]">{stop.request_code}</span>
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase">
                          {stop.stop_status}
                        </span>
                      </div>
                      
                      {stop.time_window && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 capitalize">
                          <Clock className="w-3 h-3" /> Slot {stop.time_window}
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-semibold text-slate-800">{stop.donor_name}</div>
                    <div className="text-xs text-slate-500 leading-normal flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                      <span>{stop.address_text}</span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Destination stop representation */}
              <div className="relative pt-2">
                <div className="absolute -left-[31px] top-2 w-4 h-4 rounded-full bg-emerald-600 border-2 border-white shadow-sm flex items-center justify-center" />
                <div className="space-y-1">
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">End - Kembali Ke Kantor</div>
                  <div className="text-xs text-slate-400">Armada kembali untuk membongkar muatan barang donasi yang dikumpulkan.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Map Preview */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3 flex items-center gap-1.5">
          <MapIcon className="w-5 h-5 text-[#0B2346]" /> Preview Rute di Peta
        </h2>
        <RouteMapPreview
          depotLatitude={route.depot_latitude}
          depotLongitude={route.depot_longitude}
          stops={route.stops}
        />
      </div>
    </div>
  );
};

export default PickupRouteDetail;
