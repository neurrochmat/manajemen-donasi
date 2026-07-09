import React, { useState, useEffect } from 'react';
import { 
  fetchDrivers, 
  createDriver, 
  updateDriverActive 
} from '../../api/drivers';
import { 
  Plus, 
  User, 
  Mail, 
  Phone, 
  Key, 
  Loader2, 
  AlertTriangle,
  X,
  Check,
  UserCheck,
  UserX
} from 'lucide-react';

const Drivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const loadDrivers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchDrivers();
      if (response.success && response.data) {
        setDrivers(response.data);
      }
    } catch (err) {
      setError('Gagal memuat daftar driver.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  const openAddModal = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (modalLoading) return;
    setModalLoading(true);
    setFormErrors({});
    setSuccessMsg('');

    try {
      const response = await createDriver({
        name,
        email,
        phone,
        password
      });

      if (response.success) {
        setSuccessMsg('Akun driver berhasil dibuat.');
        setIsModalOpen(false);
        loadDrivers();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        setError('Gagal mendaftarkan driver baru.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    setError('');
    setSuccessMsg('');
    try {
      const targetState = !currentStatus;
      const response = await updateDriverActive(id, targetState);
      if (response.success) {
        setSuccessMsg(targetState ? 'Driver diaktifkan.' : 'Driver dinonaktifkan.');
        loadDrivers();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError('Gagal merubah status keaktifan driver.');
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
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Daftar Driver</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola akun dan status keaktifan driver penjemputan barang donasi.</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Driver</span>
        </button>
      </div>

      {/* Success/Error Alerts */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-[#DDF8EC] border border-[#17B26A]/30 text-[#0F8A5F] text-sm flex items-center space-x-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-[#FEE4E2] border border-[#E5484D]/30 text-[#B42318] text-sm flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
            <span className="text-slate-500 text-sm">Memuat data driver...</span>
          </div>
        ) : drivers.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <p className="text-lg font-semibold">Belum Ada Driver</p>
            <p className="text-sm mt-1 text-slate-400">Silakan tambahkan driver baru untuk mengawasi rute penjemputan barang.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4 pl-6">Nama Lengkap</th>
                  <th className="p-4">Alamat Email</th>
                  <th className="p-4">Nomor WhatsApp</th>
                  <th className="p-4 text-center">Tanggal Terdaftar</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center pr-6">Aksi Keaktifan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {drivers.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F7F9FC]/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[#0B2346] flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold uppercase text-xs">
                        {d.name.substring(0, 2)}
                      </div>
                      <span className="font-semibold text-slate-800">{d.name}</span>
                    </td>
                    <td className="p-4 text-slate-600">{d.email}</td>
                    <td className="p-4 text-slate-600 font-mono">{d.phone}</td>
                    <td className="p-4 text-center text-slate-500">
                      {formatDate(d.created_at)}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${
                        d.is_active 
                          ? 'bg-[#DDF8EC] border-[#17B26A]/30 text-[#0F8A5F]' 
                          : 'bg-[#FEE4E2] border-[#E5484D]/30 text-[#B42318]'
                      }`}>
                        {d.is_active ? 'aktif' : 'nonaktif'}
                      </span>
                    </td>
                    <td className="p-4 text-center pr-6">
                      <button
                        onClick={() => handleToggleActive(d.id, d.is_active)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all flex items-center justify-center mx-auto space-x-1 ${
                          d.is_active 
                            ? 'border-[#E5484D]/30 bg-rose-50 text-[#B42318] hover:bg-[#E5484D] hover:text-white' 
                            : 'border-[#17B26A]/30 bg-emerald-50 text-[#0F8A5F] hover:bg-[#17B26A] hover:text-white'
                        }`}
                        title={d.is_active ? 'Nonaktifkan Driver' : 'Aktifkan Driver'}
                      >
                        {d.is_active ? (
                          <>
                            <UserX className="w-3.5 h-3.5" />
                            <span>Nonaktifkan</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Aktifkan</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-[#EEF2F7] rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EEF2F7] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1F2937]">Registrasi Akun Driver</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleRegister} className="p-6 space-y-4">
              {/* Nama Lengkap */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" /> Nama Lengkap
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Nama lengkap driver"
                  className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                />
                {formErrors.name && (
                  <span className="text-xs text-rose-600 mt-1 block">{formErrors.name[0]}</span>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Alamat Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="driver@domain.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                />
                {formErrors.email && (
                  <span className="text-xs text-rose-600 mt-1 block">{formErrors.email[0]}</span>
                )}
              </div>

              {/* WA */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Nomor WhatsApp / Telp
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="Contoh: 0812XXXXXXXX"
                  className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                />
                {formErrors.phone && (
                  <span className="text-xs text-rose-600 mt-1 block">{formErrors.phone[0]}</span>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-slate-400" /> Password Akun (Min 8 karakter)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                />
                {formErrors.password && (
                  <span className="text-xs text-rose-600 mt-1 block">{formErrors.password[0]}</span>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#EEF2F7] flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#D1D5DB] rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-[#0B2346] text-white hover:bg-[#123564] rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {modalLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Daftarkan Driver</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drivers;
