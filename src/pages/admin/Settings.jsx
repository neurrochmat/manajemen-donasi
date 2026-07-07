import React, { useState, useEffect } from 'react';
import { fetchSettings, updateSettings } from '../../api/settings';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const [form, setForm] = useState({
    depot_latitude: '',
    depot_longitude: '',
    depot_address: '',
    openwa_base_url: '',
    item_point_kecil: 1,
    item_point_sedang: 3,
    item_point_besar: 6,
    item_point_sangat_besar: 10,
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetchSettings();
        if (response.success && response.data) {
          // Fill form with current settings
          setForm({
            depot_latitude: response.data.depot_latitude || '',
            depot_longitude: response.data.depot_longitude || '',
            depot_address: response.data.depot_address || '',
            openwa_base_url: response.data.openwa_base_url || '',
            item_point_kecil: response.data.item_point_kecil ?? 1,
            item_point_sedang: response.data.item_point_sedang ?? 3,
            item_point_besar: response.data.item_point_besar ?? 6,
            item_point_sangat_besar: response.data.item_point_sangat_besar ?? 10,
          });
        }
      } catch (err) {
        setError('Gagal memuat pengaturan sistem. Silakan coba kembali.');
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);
    setValidationErrors({});

    try {
      const response = await updateSettings(form);
      if (response.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const resData = err.response.data;
        setError(resData.message || 'Gagal menyimpan pengaturan.');
        if (resData.errors) {
          setValidationErrors(resData.errors);
        }
      } else {
        setError('Terjadi kesalahan pada koneksi server.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-slate-400 text-sm">Memuat pengaturan...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Pengaturan Sistem</h1>
        <p className="text-sm text-slate-400 mt-1">Kelola lokasi depot operasional, WhatsApp API gateway, dan aturan pembobotan poin barang.</p>
      </div>

      {/* Alert status */}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center space-x-2 animate-fade-in">
          <span>✨</span>
          <span>Pengaturan sistem berhasil diperbarui.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-start space-x-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Card: Lokasi Depot */}
          <div className="bg-slate-900/20 border border-slate-800/60 rounded-2xl p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800/40 pb-3">
              <span className="text-xl">📍</span>
              <h2 className="text-md font-bold text-slate-200">Titik Koordinat & Alamat Depot</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Alamat Lengkap Depot
                </label>
                <textarea
                  name="depot_address"
                  value={form.depot_address}
                  onChange={handleChange}
                  placeholder="Masukkan alamat lengkap depot operasional..."
                  rows="3"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Latitude
                  </label>
                  <input
                    type="text"
                    name="depot_latitude"
                    value={form.depot_latitude}
                    onChange={handleChange}
                    placeholder="-6.9900000"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.depot_latitude && (
                    <p className="text-[10px] text-rose-400 mt-1 ml-1">{validationErrors.depot_latitude[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Longitude
                  </label>
                  <input
                    type="text"
                    name="depot_longitude"
                    value={form.depot_longitude}
                    onChange={handleChange}
                    placeholder="110.4200000"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.depot_longitude && (
                    <p className="text-[10px] text-rose-400 mt-1 ml-1">{validationErrors.depot_longitude[0]}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card: Notifikasi WhatsApp */}
          <div className="bg-slate-900/20 border border-slate-800/60 rounded-2xl p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800/40 pb-3">
              <span className="text-xl">💬</span>
              <h2 className="text-md font-bold text-slate-200">WhatsApp Gateway (OpenWA)</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  OpenWA URL
                </label>
                <input
                  type="url"
                  name="openwa_base_url"
                  value={form.openwa_base_url}
                  onChange={handleChange}
                  placeholder="http://localhost:8001"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.openwa_base_url && (
                  <p className="text-[10px] text-rose-400 mt-1 ml-1">{validationErrors.openwa_base_url[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  OpenWA API key
                </label>
                <input
                  type="password"
                  name="openwa_api_key"
                  onChange={handleChange}
                  placeholder="••••••••••••••••••••••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Card: Poin Kapasitas Barang */}
          <div className="bg-slate-900/20 border border-slate-800/60 rounded-2xl p-6 space-y-4 lg:col-span-2">
            <div className="flex items-center space-x-2 border-b border-slate-800/40 pb-3">
              <span className="text-xl">⚖️</span>
              <h2 className="text-md font-bold text-slate-200">Bobot Kapasitas Poin Barang</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Kecil
                </label>
                <input
                  type="number"
                  name="item_point_kecil"
                  value={form.item_point_kecil}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Sedang
                </label>
                <input
                  type="number"
                  name="item_point_sedang"
                  value={form.item_point_sedang}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Besar
                </label>
                <input
                  type="number"
                  name="item_point_besar"
                  value={form.item_point_besar}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Sangat Besar
                </label>
                <input
                  type="number"
                  name="item_point_sangat_besar"
                  value={form.item_point_sangat_besar}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-600/20 active:scale-[0.98] disabled:opacity-50 flex items-center space-x-2"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Pengaturan</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
