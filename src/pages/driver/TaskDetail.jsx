import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  fetchDriverTaskDetail, 
  revealStopContact, 
  updateStopStatus 
} from '../../api/driver';
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  ExternalLink, 
  Check, 
  X, 
  Play, 
  Loader2, 
  AlertTriangle,
  Eye,
  Clock,
  Compass
} from 'lucide-react';

const getWhatsAppLink = (phone) => {
  if (!phone) return '#';
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  }
  return `https://wa.me/${cleaned}`;
};

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Failure Modal / Dialog state
  const [failingStopId, setFailingStopId] = useState(null);
  const [failureReason, setFailureReason] = useState('');
  const [modalError, setModalError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchDriverTaskDetail(id);
      if (response.success && response.data) {
        setRoute(response.data);
      }
    } catch (err) {
      setError('Gagal memuat rincian tugas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleReveal = async (stopId) => {
    try {
      const response = await revealStopContact(stopId);
      if (response.success && response.data) {
        // Update local state dynamically
        setRoute(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            stops: prev.stops.map(stop => 
              stop.id === stopId 
                ? { ...stop, donor_phone: response.data.donor_phone, contact_visible_to_driver: true }
                : stop
            )
          };
        });
      }
    } catch (err) {
      alert('Gagal membuka nomor kontak donatur.');
    }
  };

  const handleUpdateStatus = async (stopId, status, extra = {}) => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      const response = await updateStopStatus(stopId, {
        stop_status: status,
        ...extra
      });
      if (response.success) {
        // Reload detail rute to refresh all stops and parent route status
        const detailRes = await fetchDriverTaskDetail(id);
        if (detailRes.success && detailRes.data) {
          setRoute(detailRes.data);
        }
        setFailingStopId(null);
        setFailureReason('');
        setModalError('');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Gagal mengubah status tugas.';
      if (status === 'gagal') {
        setModalError(errMsg);
      } else {
        alert(errMsg);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenMaps = (lat, lng) => {
    if (lat === null || lng === null) {
      alert('Koordinat donatur tidak valid.');
      return;
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const getStopStatusBadge = (status) => {
    switch (status) {
      case 'menunggu':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'dalam_perjalanan':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 animate-pulse';
      case 'selesai':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'gagal':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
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
      <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 text-center text-rose-600 font-medium max-w-sm mx-auto shadow-sm space-y-4 mt-8">
        <AlertTriangle className="w-10 h-10 mx-auto" />
        <p>{error || 'Rute penjemputan tidak ditemukan.'}</p>
        <button
          onClick={() => navigate('/driver/tasks')}
          className="w-full py-2 bg-[#0B2346] text-white rounded-xl text-xs font-semibold hover:bg-[#123564]"
        >
          Kembali ke Daftar Tugas
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative">
      
      {/* Title & Back bar */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate('/driver/tasks')}
          className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-md font-bold text-slate-800">{route.route_code}</h1>
          <p className="text-[10px] text-slate-400 mt-0.5">Kendaraan: {route.vehicle?.vehicle_name || 'Carry'} ({route.vehicle?.plate_number})</p>
        </div>
      </div>

      {/* Timeline points */}
      <div className="bg-white border border-[#EEF2F7] rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1">
          <Compass className="w-4 h-4 text-[#0B2346]" /> Titik Penjemputan ({route.stops.length})
        </h2>

        <div className="relative pl-5 border-l border-slate-200 space-y-5 pt-1 pb-1">
          {route.stops.map((stop, index) => {
            const isMenunggu = stop.stop_status === 'menunggu';
            const isOtw = stop.stop_status === 'dalam_perjalanan';
            const isCompleted = ['selesai', 'gagal'].includes(stop.stop_status);

            return (
              <div key={stop.id} className="relative">
                {/* Index bullet */}
                <div className={`absolute -left-[29px] top-1 w-4.5 h-4.5 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-[9px] font-bold text-white ${
                  isOtw ? 'bg-indigo-600 animate-bounce' : isCompleted ? 'bg-slate-500' : 'bg-slate-300'
                }`}>
                  {stop.stop_order}
                </div>

                {/* Card Container */}
                <div className={`border rounded-xl p-4 space-y-3 transition-all ${
                  isOtw ? 'bg-indigo-50/20 border-indigo-400 shadow-sm' : 'bg-white border-[#EEF2F7]'
                }`}>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-xs text-[#0B2346] tracking-tight">{stop.request_code}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${getStopStatusBadge(stop.stop_status)}`}>
                      {stop.stop_status}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-800">{stop.donor_name}</div>
                    <div className="text-xs text-slate-500 flex items-start gap-1 leading-normal">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
                      <span>{stop.address_text}</span>
                    </div>
                  </div>

                  {/* Contact Number & Masking */}
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-2.5 rounded-lg flex-wrap gap-2">
                    <div className="flex items-center space-x-1.5 text-xs text-slate-700 font-semibold font-mono">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{stop.donor_phone}</span>
                    </div>

                    {stop.contact_visible_to_driver ? (
                      <a
                        href={getWhatsAppLink(stop.donor_phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded text-[10px] font-bold flex items-center space-x-1 active:scale-95 transition-all shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        <span>Chat WA</span>
                      </a>
                    ) : (
                      <button
                        onClick={() => handleReveal(stop.id)}
                        className="px-2 py-1 bg-white border border-[#D1D5DB] rounded text-[10px] font-semibold text-slate-700 hover:bg-slate-50 flex items-center space-x-1 active:scale-95 transition-all"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Minta Kontak WA</span>
                      </button>
                    )}
                  </div>

                  {/* Actions buttons container */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-1.5">
                    {/* Google Maps Nav */}
                    <button
                      onClick={() => handleOpenMaps(stop.latitude, stop.longitude)}
                      className="flex-1 py-1.5 border border-[#D1D5DB] hover:bg-slate-50 rounded-lg text-[11px] font-semibold text-slate-700 flex items-center justify-center space-x-1 active:scale-95 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka Google Maps</span>
                    </button>

                    {/* Menunggu -> OtW */}
                    {isMenunggu && (
                      <button
                        onClick={() => handleUpdateStatus(stop.id, 'dalam_perjalanan')}
                        disabled={actionLoading}
                        className="flex-1 py-1.5 bg-[#0B2346] hover:bg-[#123564] text-white rounded-lg text-[11px] font-semibold flex items-center justify-center space-x-1 active:scale-95 transition-all"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Mulai Perjalanan</span>
                      </button>
                    )}

                    {/* OtW -> Selesai / Gagal */}
                    {isOtw && (
                      <div className="flex flex-1 gap-2">
                        <button
                          onClick={() => handleUpdateStatus(stop.id, 'selesai')}
                          disabled={actionLoading}
                          className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center space-x-1 active:scale-95 transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Selesai</span>
                        </button>
                        <button
                          onClick={() => setFailingStopId(stop.id)}
                          disabled={actionLoading}
                          className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center space-x-1 active:scale-95 transition-all"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Gagal</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {stop.failure_reason && (
                    <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl">
                      <strong>Alasan Gagal:</strong> {stop.failure_reason}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Failure Dialog Modal */}
      {failingStopId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <h3 className="text-sm font-bold text-slate-800">Catat Kegagalan Pickup</h3>
              <button 
                onClick={() => { setFailingStopId(null); setFailureReason(''); setModalError(''); }}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alasan Penjemputan Gagal</label>
              <textarea
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                placeholder="Contoh: Donatur tidak ada di tempat setelah dihubungi berkali-kali..."
                required
                rows={4}
                className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-xs text-slate-700 focus:border-[#245C99] outline-none resize-none"
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => { setFailingStopId(null); setFailureReason(''); setModalError(''); }}
                className="flex-1 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => handleUpdateStatus(failingStopId, 'gagal', { failure_reason: failureReason })}
                disabled={actionLoading || !failureReason.trim()}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1"
              >
                {actionLoading && <Loader2 className="w-3 h-3 animate-spin mr-1" />}
                <span>Simpan Gagal</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetail;
