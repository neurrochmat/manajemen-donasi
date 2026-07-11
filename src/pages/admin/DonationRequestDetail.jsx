import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  fetchAdminDonationDetail,
  verifyDonation,
  updateDonationStatus
} from '../../api/donations';
import { 
  ArrowLeft, 
  User, 
  MapPin, 
  Package, 
  FileText, 
  Check, 
  X, 
  AlertTriangle,
  Loader2,
  Calendar,
  Clock,
  Building,
  Truck,
  Image as ImageIcon
} from 'lucide-react';

const DonationRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [requestData, setRequestData] = useState(null);
  
  // Action states
  const [verifyNotes, setVerifyNotes] = useState('');
  const [targetStatus, setTargetStatus] = useState('');
  const [statusReason, setStatusReason] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchAdminDonationDetail(id);
      if (response.success && response.data) {
        setRequestData(response.data);
      }
    } catch (err) {
      setError('Gagal memuat detail permintaan donasi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleVerify = async (action) => {
    if (actionLoading) return;
    setActionLoading(true);
    setActionError('');
    setSuccessMsg('');
    try {
      const response = await verifyDonation(id, {
        action,
        notes: verifyNotes || undefined
      });
      if (response.success) {
        setSuccessMsg(action === 'verify' ? 'Permintaan donasi berhasil diverifikasi.' : 'Permintaan donasi telah ditolak.');
        setVerifyNotes('');
        setRequestData(response.data);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setActionError(err.response.data.message || 'Gagal memproses verifikasi.');
      } else {
        setActionError('Gagal memproses verifikasi.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!targetStatus) return;
    if (actionLoading) return;
    
    setActionLoading(true);
    setActionError('');
    setSuccessMsg('');
    try {
      const response = await updateDonationStatus(id, {
        status: targetStatus,
        reason: statusReason || undefined
      });
      if (response.success) {
        setSuccessMsg('Status berhasil diperbarui.');
        setTargetStatus('');
        setStatusReason('');
        setRequestData(response.data);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setActionError(err.response.data.message || 'Gagal mengubah status.');
      } else {
        setActionError('Gagal mengubah status.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'menunggu_verifikasi':
        return 'bg-[#FFF4CC] border-[#F5B301]/30 text-[#B7791F]';
      case 'terverifikasi':
        return 'bg-[#DCEBFF] border-[#2E90FA]/30 text-[#175CD3]';
      case 'terjadwal':
        return 'bg-[#0B2346]/10 border-[#0B2346]/20 text-[#0B2346]';
      case 'dalam_pengiriman':
        return 'bg-cyan-50 border-cyan-200 text-cyan-700';
      case 'dalam_penjemputan':
        return 'bg-indigo-50 border-indigo-200 text-indigo-700';
      case 'selesai':
        return 'bg-[#DDF8EC] border-[#17B26A]/30 text-[#0F8A5F]';
      case 'gagal':
        return 'bg-[#FEE4E2] border-[#E5484D]/30 text-[#B42318]';
      case 'dibatalkan':
        return 'bg-slate-100 border-slate-200 text-slate-600';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-700';
    }
  };

  const getMethodLabel = (method) => {
    switch (method) {
      case 'pickup': return 'Pickup (Penjemputan Armada)';
      case 'drop_off': return 'Drop Off (Datang Langsung)';
      case 'ojek_online': return 'Ojol (Kurir Ojek Online)';
      case 'ekspedisi': return 'Ekspedisi (Kurir Logistik)';
      default: return method;
    }
  };

  const formatDate = (isoString, time = true) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    const options = {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    };
    if (time) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }
    return date.toLocaleDateString('id-ID', options);
  };

  // State Machine helper
  const getAllowedTargetStatuses = (status) => {
    const transitions = {
      'menunggu_verifikasi': ['terverifikasi', 'dibatalkan', 'gagal'],
      'terverifikasi': ['terjadwal', 'dalam_pengiriman', 'selesai', 'dibatalkan', 'gagal'],
      'terjadwal': ['dalam_penjemputan', 'gagal', 'dibatalkan'],
      'dalam_pengiriman': ['selesai', 'gagal'],
      'dalam_penjemputan': ['selesai', 'gagal'],
      'selesai': [],
      'gagal': [],
      'dibatalkan': [],
    };
    return transitions[status] || [];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
        <span className="text-slate-500 text-sm">Memuat detail permintaan donasi...</span>
      </div>
    );
  }

  if (error || !requestData) {
    return (
      <div className="p-8 text-center bg-white border border-[#EEF2F7] rounded-2xl shadow-sm max-w-lg mx-auto">
        <AlertTriangle className="w-12 h-12 text-[#E5484D] mx-auto mb-4" />
        <p className="font-semibold text-slate-800">Gagal Memuat Detail</p>
        <p className="text-sm text-slate-500 mt-1">{error || 'Permintaan donasi tidak ditemukan.'}</p>
        <button 
          onClick={() => navigate('/admin/donation-requests')}
          className="mt-6 px-4 py-2 bg-[#0B2346] text-white rounded-xl text-sm font-semibold hover:bg-[#123564]"
        >
          Kembali ke Daftar
        </button>
      </div>
    );
  }

  const isFinalState = ['selesai', 'gagal', 'dibatalkan'].includes(requestData.status);
  const allowedTargets = getAllowedTargetStatuses(requestData.status);

  return (
    <div className="space-y-6">
      
      {/* Back & Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/admin/donation-requests')}
          className="p-2.5 rounded-xl border border-[#D1D5DB] bg-white text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">{requestData.request_code}</h1>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(requestData.status)}`}>
              {requestData.status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Diajukan pada: {formatDate(requestData.created_at)}</p>
        </div>
      </div>

      {/* Message Notifications */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-[#DDF8EC] border border-[#17B26A]/30 text-[#0F8A5F] text-sm flex items-center space-x-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {actionError && (
        <div className="p-4 rounded-xl bg-[#FEE4E2] border border-[#E5484D]/30 text-[#B42318] text-sm flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Data Cards */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: Donor Info */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <User className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-sm font-bold text-[#1F2937]">Informasi Donatur</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Nama Donatur</p>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">{requestData.donor_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Nomor WhatsApp</p>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">{requestData.donor_phone}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Email</p>
                <p className="text-sm text-slate-800 mt-0.5">{requestData.donor_email || '-'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Alamat Lengkap</p>
                <p className="text-sm text-slate-800 mt-0.5 leading-relaxed">{requestData.address_text}</p>
              </div>
            </div>
          </div>

          {/* Card: Donation Method Details */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <Building className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-sm font-bold text-[#1F2937]">Detail Metode Donasi</h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Metode yang Dipilih</p>
                <p className="text-sm font-semibold text-[#0B2346] mt-0.5">{getMethodLabel(requestData.donation_method)}</p>
              </div>

              {/* Conditionally render details per method */}
              {requestData.donation_method === 'pickup' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EEF2F7]">
                  <div>
                    <span className="flex items-center text-xs text-slate-400 font-semibold uppercase tracking-wider gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Tanggal Utama Preferred
                    </span>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{formatDate(requestData.pickup_date_preferred, false)}</p>
                  </div>
                  <div>
                    <span className="flex items-center text-xs text-slate-400 font-semibold uppercase tracking-wider gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Tanggal Backup
                    </span>
                    <p className="text-sm text-slate-800 mt-0.5">{formatDate(requestData.pickup_backup_date, false)}</p>
                  </div>
                  <div>
                    <span className="flex items-center text-xs text-slate-400 font-semibold uppercase tracking-wider gap-1">
                      <Clock className="w-3.5 h-3.5" /> Time Window Slot
                    </span>
                    <p className="text-sm text-slate-800 mt-0.5 capitalize">{requestData.time_window}</p>
                  </div>
                  <div>
                    <span className="flex items-center text-xs text-slate-400 font-semibold uppercase tracking-wider gap-1">
                      <Building className="w-3.5 h-3.5" /> Posisi Lantai / Detail
                    </span>
                    <p className="text-sm text-slate-800 mt-0.5">{requestData.floor_position || 'Lantai Dasar / Rumah'}</p>
                  </div>
                  <div className="md:col-span-2">
                    <span className="flex items-center text-xs text-slate-400 font-semibold uppercase tracking-wider gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Koordinat Lokasi (Lat, Long)
                    </span>
                    <p className="text-xs font-mono text-[#0B2346] mt-1 bg-slate-50 p-2 rounded-lg border border-slate-200">
                      {requestData.latitude && requestData.longitude 
                        ? `${requestData.latitude}, ${requestData.longitude}` 
                        : 'Koordinat tidak diisi.'}
                    </p>
                  </div>
                </div>
              )}

              {requestData.donation_method === 'ekspedisi' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EEF2F7]">
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Nama Ekspedisi</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{requestData.expedition_name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Nomor Resi / Tracking</p>
                    <p className="text-sm font-mono font-semibold text-slate-800 mt-0.5">{requestData.tracking_number || '-'}</p>
                  </div>
                </div>
              )}

              {requestData.donation_method === 'ojek_online' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EEF2F7]">
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Nama Kurir / Pengirim</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{requestData.delivery_sender_name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Estimasi Tiba (ETA)</p>
                    <p className="text-sm text-slate-800 mt-0.5">{formatDate(requestData.delivery_eta)}</p>
                  </div>
                </div>
              )}

              {requestData.donation_method === 'drop_off' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EEF2F7]">
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Rencana Tanggal Datang</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{formatDate(requestData.dropoff_date, false)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Estimasi Waktu Tiba</p>
                    <p className="text-sm text-slate-800 mt-0.5">{formatDate(requestData.dropoff_eta)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card: Donation Items Table */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <Package className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-sm font-bold text-[#1F2937]">Daftar Item Barang ({requestData.items.length})</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="p-3 pl-4">Nama Barang</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3 text-center">Jumlah</th>
                    <th className="p-3 text-center">Ukuran</th>
                    <th className="p-3 text-center pr-4">Poin Kapasitas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7]">
                  {requestData.items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3 pl-4 font-semibold text-slate-800">
                        <div>{item.item_name}</div>
                        {item.description && (
                          <div className="text-xs text-slate-400 font-normal mt-0.5">Kondisi: {item.description}</div>
                        )}
                      </td>
                      <td className="p-3 text-slate-500 capitalize">{item.item_category}</td>
                      <td className="p-3 text-center text-slate-700 font-medium">{item.quantity} pcs</td>
                      <td className="p-3 text-center">
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold uppercase">
                          {item.size_category}
                        </span>
                      </td>
                      <td className="p-3 text-center text-[#0B2346] font-extrabold pr-4">{item.capacity_points} pt</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card: Photo Gallery */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <ImageIcon className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-sm font-bold text-[#1F2937]">Foto Barang & Bukti ({requestData.photos.length})</h2>
            </div>

            {requestData.photos.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Tidak ada foto yang diunggah.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {requestData.photos.map((photo) => (
                  <div 
                    key={photo.id} 
                    className="relative rounded-xl border border-[#EEF2F7] overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-all duration-200"
                    onClick={() => setPreviewPhoto(photo)}
                  >
                    <img 
                      src={`/storage/${photo.file_path}`} 
                      alt={photo.file_name} 
                      className="w-full h-32 object-cover hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2 text-[10px] text-white truncate">
                      {photo.file_name}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Actions & Log */}
        <div className="space-y-6">
          
          {/* Card: Actions / Transitions */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <FileText className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-sm font-bold text-[#1F2937]">Aksi Administrasi</h2>
            </div>

            {/* Verification Case */}
            {requestData.status === 'menunggu_verifikasi' ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">Silakan tinjau barang donasi dan alamat pengiriman di samping sebelum memberikan verifikasi.</p>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Catatan Verifikasi / Alasan Penolakan
                  </label>
                  <textarea
                    value={verifyNotes}
                    onChange={(e) => setVerifyNotes(e.target.value)}
                    placeholder="Tulis catatan jika diperlukan..."
                    rows="3"
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    onClick={() => handleVerify('verify')}
                    disabled={actionLoading}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                  >
                    {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>Setujui (Verifikasi)</span>
                  </button>

                  <button
                    onClick={() => handleVerify('reject')}
                    disabled={actionLoading}
                    className="w-full py-2.5 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                  >
                    {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                    <span>Tolak (Reject)</span>
                  </button>
                </div>
              </div>
            ) : isFinalState ? (
              /* Final state - locked */
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 text-slate-500 text-xs space-y-3">
                <div className="flex items-center space-x-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  <AlertTriangle className="w-4 h-4 text-slate-400" />
                  <span>Request Terkunci</span>
                </div>
                <p>Permintaan donasi ini telah mencapai status final ({requestData.status}) dan dikunci dari modifikasi status operasional lanjutan.</p>
                {requestData.status === 'gagal' && requestData.failed_reason && (
                  <div className="bg-[#FEE4E2]/50 p-2.5 rounded-lg border border-[#E5484D]/10 mt-2">
                    <p className="font-semibold text-rose-800 text-[10px] uppercase">Alasan Gagal:</p>
                    <p className="text-rose-700 mt-0.5">{requestData.failed_reason}</p>
                  </div>
                )}
                {requestData.status === 'dibatalkan' && requestData.cancelled_reason && (
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
                    <p className="font-semibold text-slate-700 text-[10px] uppercase">Alasan Batal:</p>
                    <p className="text-slate-600 mt-0.5">{requestData.cancelled_reason}</p>
                  </div>
                )}
              </div>
            ) : (
              /* Allowed Status Transitions Panel */
              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <p className="text-xs text-slate-500">Pilih status operasional selanjutnya untuk permintaan donasi ini.</p>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Pilih Status Baru
                  </label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                  >
                    <option value="">Pilih Status Target...</option>
                    {allowedTargets.map((status) => (
                      <option key={status} value={status} className="capitalize">
                        {status.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Show reason textarea if transitioning to failed, cancelled or completed */}
                {['gagal', 'dibatalkan', 'selesai'].includes(targetStatus) && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      {targetStatus === 'gagal' ? 'Alasan Kegagalan' : targetStatus === 'dibatalkan' ? 'Alasan Pembatalan' : 'Catatan Penyelesaian'}
                    </label>
                    <textarea
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                      placeholder={targetStatus === 'selesai' ? 'Tulis catatan penyelesaian (bila perlu)...' : `Jelaskan alasan status diubah ke ${targetStatus}...`}
                      required={targetStatus !== 'selesai'}
                      rows="3"
                      className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={actionLoading || !targetStatus}
                  className="w-full py-2.5 rounded-xl bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-xs transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                >
                  {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Perbarui Status</span>
                </button>
              </form>
            )}
          </div>

          {/* Card: Verification History / Logs */}
          {requestData.verified_at && (
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
                <Check className="w-5 h-5 text-[#0F8A5F]" />
                <h2 className="text-sm font-bold text-[#1F2937]">Histori Verifikasi</h2>
              </div>
              <div className="text-xs space-y-2">
                <p className="text-slate-500">Diverifikasi oleh admin:</p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="font-semibold text-slate-800">{requestData.verifier?.name || 'Administrator'}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(requestData.verified_at)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Card: Timeline Riwayat Status */}
          {requestData.status_histories && requestData.status_histories.length > 0 && (
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
                <Clock className="w-5 h-5 text-[#245C99]" />
                <h2 className="text-sm font-bold text-[#1F2937]">Timeline Status Donasi</h2>
              </div>

              <div className="relative pl-6 border-l border-slate-200 space-y-6 ml-2.5">
                {requestData.status_histories.map((hist, idx) => {
                  const getTimelineIndicatorColor = (status) => {
                    switch (status) {
                      case 'menunggu_verifikasi': return 'bg-amber-500 ring-amber-100';
                      case 'terverifikasi': return 'bg-blue-500 ring-blue-100';
                      case 'terjadwal': return 'bg-slate-700 ring-slate-100';
                      case 'dalam_pengiriman':
                      case 'dalam_penjemputan': return 'bg-indigo-500 ring-indigo-100';
                      case 'selesai': return 'bg-emerald-500 ring-emerald-100';
                      case 'gagal': return 'bg-rose-500 ring-rose-100';
                      case 'dibatalkan': return 'bg-slate-400 ring-slate-100';
                      default: return 'bg-slate-400 ring-slate-100';
                    }
                  };

                  const getActorRoleLabel = (role, name) => {
                    if (role === 'admin') return `Admin (${name})`;
                    if (role === 'driver') return `Driver (${name})`;
                    return 'Sistem';
                  };

                  return (
                    <div key={hist.id} className="relative group animate-in fade-in slide-in-from-left-2 duration-200">
                      {/* Bullet indicator */}
                      <div className={`absolute -left-[32px] top-1.5 w-3 h-3 rounded-full ring-4 ${getTimelineIndicatorColor(hist.to_status)}`} />

                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs gap-1">
                          <span className="font-bold text-slate-800 uppercase tracking-tight">
                            {hist.to_status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {formatDate(hist.created_at)}
                          </span>
                        </div>
                        
                        <div className="text-[9px] font-semibold text-[#245C99] mt-0.5">
                          Diubah oleh: <span className="capitalize">{getActorRoleLabel(hist.changed_by_user_role, hist.changed_by_user_name)}</span>
                        </div>

                        {hist.notes && (
                          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-2 mt-1.5 whitespace-pre-wrap leading-relaxed italic">
                            "{hist.notes}"
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Card: Info & Notes */}
          {requestData.notes && (
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
                <FileText className="w-5 h-5 text-[#0B2346]" />
                <h2 className="text-sm font-bold text-[#1F2937]">Catatan Internal / Riwayat</h2>
              </div>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 whitespace-pre-wrap leading-relaxed">
                {requestData.notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal / Popup Preview */}
      {previewPhoto && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 transition-opacity duration-300"
          onClick={() => setPreviewPhoto(null)}
        >
          <div 
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl p-2 flex flex-col items-center transition-all transform scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-colors z-10"
              onClick={() => setPreviewPhoto(null)}
            >
              <X className="w-5 h-5" />
            </button>
            <img 
              src={`/storage/${previewPhoto.file_path}`} 
              alt={previewPhoto.file_name} 
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
            />
            <div className="w-full text-center py-3 px-4 text-xs font-semibold text-[#0B2346] truncate">
              {previewPhoto.file_name}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonationRequestDetail;
