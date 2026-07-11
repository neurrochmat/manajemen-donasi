import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  fetchAdminDonations,
  fetchAdminDonationDetail
} from '../../api/donations';
import { 
  Search, 
  Filter, 
  Calendar, 
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertCircle,
  Plus,
  Edit
} from 'lucide-react';
import DonationRequestFormModal from '../../components/DonationRequestFormModal';

const DonationRequests = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({ items: [], meta: { current_page: 1, per_page: 10, total: 0 } });
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [fetchingDetailId, setFetchingDetailId] = useState(null);

  const handleEditClick = async (item) => {
    setFetchingDetailId(item.id);
    try {
      const response = await fetchAdminDonationDetail(item.id);
      if (response.success && response.data) {
        setSelectedDonation(response.data);
        setModalOpen(true);
      }
    } catch (err) {
      alert('Gagal mengambil detail donasi.');
    } finally {
      setFetchingDetailId(null);
    }
  };
  
  // Filter states
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [source, setSource] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const loadDonations = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        status: status || undefined,
        donation_method: method || undefined,
        source_information: source || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      };
      const response = await fetchAdminDonations(params);
      if (response.success && response.data) {
        setData(response.data);
      }
    } catch (err) {
      setError('Gagal memuat daftar permintaan donasi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations();
  }, [page, status, method, source, dateFrom, dateTo]);

  const handleResetFilters = () => {
    setStatus('');
    setMethod('');
    setSource('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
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
      case 'pickup': return 'Pickup';
      case 'drop_off': return 'Drop Off';
      case 'ojek_online': return 'Ojol';
      case 'ekspedisi': return 'Ekspedisi';
      default: return method;
    }
  };

  const formatRequestCode = (code) => {
    return code || '-';
  };

  const formatDate = (isoString) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalPages = Math.ceil(data.meta.total / data.meta.per_page) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Daftar Permintaan Donasi</h1>
          <p className="text-sm text-slate-500 mt-1">Pantau, verifikasi, dan kelola seluruh pengajuan donasi barang dari donatur.</p>
        </div>
        <button
          onClick={() => { setSelectedDonation(null); setModalOpen(true); }}
          className="self-start md:self-auto inline-flex items-center space-x-2 px-5 py-2.5 bg-[#245C99] hover:bg-[#1B4A7E] text-white rounded-xl text-sm font-bold shadow-sm transition-all duration-200 active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Donasi</span>
        </button>
      </div>

      {/* Filter Card */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
          <Filter className="w-5 h-5 text-[#0B2346]" />
          <h2 className="text-sm font-semibold text-[#1F2937]">Penyaringan Data</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Status</label>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            >
              <option value="">Semua Status</option>
              <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
              <option value="terverifikasi">Terverifikasi</option>
              <option value="terjadwal">Terjadwal</option>
              <option value="dalam_pengiriman">Dalam Pengiriman</option>
              <option value="dalam_penjemputan">Dalam Penjemputan</option>
              <option value="selesai">Selesai</option>
              <option value="gagal">Gagal</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </div>

          {/* Metode */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Metode Donasi</label>
            <select
              value={method}
              onChange={(e) => { setMethod(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            >
              <option value="">Semua Metode</option>
              <option value="pickup">Pickup</option>
              <option value="drop_off">Drop Off</option>
              <option value="ojek_online">Ojol</option>
              <option value="ekspedisi">Ekspedisi</option>
            </select>
          </div>

          {/* Sumber Informasi */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sumber Informasi</label>
            <select
              value={source}
              onChange={(e) => { setSource(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            >
              <option value="">Semua Sumber</option>
              <option value="instagram">Instagram</option>
              <option value="google_website">Google/Website</option>
              <option value="facebook">Facebook</option>
              <option value="tiktok">TikTok</option>
              <option value="spanduk">Spanduk</option>
              <option value="rekomendasi">Rekomendasi</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          {/* Tanggal Dari */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Dari Tanggal</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            />
          </div>

          {/* Tanggal Sampai */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sampai Tanggal</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-xl border border-[#D1D5DB] text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all"
          >
            Reset Filter
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
            <span className="text-slate-500 text-sm">Memuat data permintaan donasi...</span>
          </div>
        ) : error ? (
          <div className="p-12 text-center text-rose-600 font-medium flex items-center justify-center space-x-2">
            <AlertCircle className="w-5 h-5 text-rose-500" />
            <span>{error}</span>
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <p className="text-lg font-semibold">Tidak Ada Data Permintaan</p>
            <p className="text-sm mt-1 text-slate-400">Belum ada pengajuan donasi yang masuk atau cocok dengan filter aktif.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4 pl-6">Kode Request</th>
                  <th className="p-4">Tanggal Masuk</th>
                  <th className="p-4">Nama Donatur</th>
                  <th className="p-4">Metode Donasi</th>
                  <th className="p-4">Sumber Informasi</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center pr-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {data.items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7F9FC]/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[#0B2346] tracking-tight">
                      {formatRequestCode(item.request_code)}
                    </td>
                    <td className="p-4 text-slate-600">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="p-4 font-medium text-slate-800">
                      <div>{item.donor_name}</div>
                      <div className="text-xs text-slate-400">{item.donor_phone}</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-700">
                      {getMethodLabel(item.donation_method)}
                    </td>
                    <td className="p-4 text-slate-500 capitalize">
                      {item.source_information.replace('_', ' ')}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(item.status)}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-center pr-6">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => navigate(`/admin/donation-requests/${item.id}`)}
                          className="p-2 rounded-lg border border-[#D1D5DB] text-[#0B2346] hover:bg-[#0B2346] hover:text-white transition-all flex items-center justify-center space-x-1"
                          title="Lihat Detail"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="text-xs font-semibold px-1">Detail</span>
                        </button>
                        <button
                          onClick={() => handleEditClick(item)}
                          disabled={fetchingDetailId === item.id}
                          className="p-2 rounded-lg border border-amber-300 text-amber-600 hover:bg-amber-600 hover:text-white hover:border-amber-600 transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                          title="Ubah Donasi"
                        >
                          {fetchingDetailId === item.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Edit className="w-4 h-4" />
                          )}
                          <span className="text-xs font-semibold px-1">Ubah</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Modal Form */}
            <DonationRequestFormModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              donation={selectedDonation}
              onSuccess={() => loadDonations()}
            />

            {/* Pagination Controls */}
            <div className="p-4 bg-[#FBFCFE] border-t border-[#EEF2F7] flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Menampilkan <strong className="text-slate-700">{(page - 1) * data.meta.per_page + 1} - {Math.min(page * data.meta.per_page, data.meta.total)}</strong> dari <strong className="text-slate-700">{data.meta.total}</strong> pengajuan
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg border border-[#D1D5DB] bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <span className="text-xs font-semibold text-slate-700 px-2">
                  Halaman {page} dari {totalPages}
                </span>

                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-lg border border-[#D1D5DB] bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationRequests;
