import React, { useState, useEffect, useCallback } from 'react';
import { 
  MapPin, 
  MessageSquare, 
  Scale, 
  Sparkles, 
  AlertTriangle,
  Loader2,
  Search,
  Info
} from 'lucide-react';
import { fetchSettings, updateSettings } from '../../api/settings';
import DepotMapPicker, { forwardGeocode } from '../../components/DepotMapPicker';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState('');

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

  // Called when the map marker is clicked/dragged to a new position
  const handleMapLocationChange = useCallback(({ lat, lng, address }) => {
    setForm((prev) => ({
      ...prev,
      depot_latitude: lat,
      depot_longitude: lng,
      depot_address: address || prev.depot_address,
    }));
  }, []);

  // Forward geocode: search for the address typed in the textarea
  const handleSearchAddress = useCallback(async () => {
    if (!form.depot_address || form.depot_address.trim().length < 3) {
      setGeocodeError('Masukkan alamat minimal 3 karakter untuk mencari.');
      return;
    }
    setGeocoding(true);
    setGeocodeError('');
    try {
      const result = await forwardGeocode(form.depot_address);
      if (result) {
        setForm((prev) => ({
          ...prev,
          depot_latitude: result.lat.toFixed(7),
          depot_longitude: result.lng.toFixed(7),
          depot_address: result.display_name || prev.depot_address,
        }));
      } else {
        setGeocodeError('Alamat tidak ditemukan. Coba perbaiki atau perjelas alamat.');
      }
    } catch {
      setGeocodeError('Gagal mencari alamat. Periksa koneksi internet.');
    } finally {
      setGeocoding(false);
    }
  }, [form.depot_address]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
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
        <Loader2 className="animate-spin h-8 w-8 text-[#0B2346]" />
        <span className="text-slate-500 text-sm">Memuat pengaturan...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Pengaturan Sistem</h1>
        <p className="text-sm text-slate-500 mt-1">Kelola lokasi depot operasional, WhatsApp API gateway, dan aturan pembobotan poin barang.</p>
      </div>

      {/* Status Alerts */}
      {success && (
        <div className="p-4 rounded-xl bg-[#DDF8EC] border border-[#17B26A]/30 text-[#0F8A5F] text-sm flex items-center space-x-2">
          <Sparkles className="w-4 h-4 mr-1 shrink-0" />
          <span>Pengaturan sistem berhasil diperbarui.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-[#FEE4E2] border border-[#E5484D]/30 text-[#B42318] text-sm flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 mr-1 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Card: Depot Locations — full width for map */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 space-y-4 shadow-sm lg:col-span-2">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <MapPin className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-md font-bold text-[#1F2937]">Titik Koordinat & Alamat Depot</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Form fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Alamat Lengkap Depot
                  </label>
                  <textarea
                    name="depot_address"
                    value={form.depot_address}
                    onChange={handleChange}
                    placeholder="Masukkan alamat lengkap depot operasional..."
                    rows="3"
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSearchAddress}
                    disabled={geocoding}
                    className="mt-2 inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#245C99] hover:bg-[#1B4A7E] text-white text-xs font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50"
                  >
                    {geocoding ? (
                      <Loader2 className="animate-spin h-3.5 w-3.5" />
                    ) : (
                      <Search className="h-3.5 w-3.5" />
                    )}
                    <span>{geocoding ? 'Mencari...' : 'Cari Alamat di Peta'}</span>
                  </button>
                  {geocodeError && (
                    <p className="text-[11px] text-amber-600 mt-1.5 ml-0.5">{geocodeError}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Latitude
                    </label>
                    <input
                      type="text"
                      name="depot_latitude"
                      value={form.depot_latitude}
                      onChange={handleChange}
                      placeholder="-6.9900000"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                    />
                    {validationErrors.depot_latitude && (
                      <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.depot_latitude[0]}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Longitude
                    </label>
                    <input
                      type="text"
                      name="depot_longitude"
                      value={form.depot_longitude}
                      onChange={handleChange}
                      placeholder="110.4200000"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                    />
                    {validationErrors.depot_longitude && (
                      <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.depot_longitude[0]}</p>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed flex items-start gap-1">
                  <Info className="w-3.5 h-3.5 text-[#0D7377] shrink-0 mt-0.5" />
                  <span>Klik langsung di peta atau geser pin untuk memilih lokasi. Atau ketik alamat lalu tekan <strong>"Cari Alamat di Peta"</strong> untuk memindahkan pin secara otomatis.</span>
                </p>
              </div>

              {/* Right: Interactive Map */}
              <div className="min-h-[350px]">
                <DepotMapPicker
                  latitude={form.depot_latitude}
                  longitude={form.depot_longitude}
                  onLocationChange={handleMapLocationChange}
                />
              </div>
            </div>
          </div>

          {/* Card: WhatsApp Notification */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <MessageSquare className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-md font-bold text-[#1F2937]">WhatsApp Gateway (OpenWA)</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  OpenWA URL
                </label>
                <input
                  type="text"
                  name="openwa_base_url"
                  value={form.openwa_base_url}
                  onChange={handleChange}
                  placeholder="http://localhost:8001"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.openwa_base_url && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.openwa_base_url[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  OpenWA API key
                </label>
                <input
                  type="password"
                  name="openwa_api_key"
                  onChange={handleChange}
                  placeholder="••••••••••••••••••••••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Card: Item Capacity Weight */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 space-y-4 shadow-sm lg:col-span-2">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <Scale className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-md font-bold text-[#1F2937]">Bobot Kapasitas Poin Barang</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Kecil
                </label>
                <input
                  type="number"
                  name="item_point_kecil"
                  value={form.item_point_kecil}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.item_point_kecil && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_point_kecil[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Sedang
                </label>
                <input
                  type="number"
                  name="item_point_sedang"
                  value={form.item_point_sedang}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.item_point_sedang && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_point_sedang[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Besar
                </label>
                <input
                  type="number"
                  name="item_point_besar"
                  value={form.item_point_besar}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.item_point_besar && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_point_besar[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Sangat Besar
                </label>
                <input
                  type="number"
                  name="item_point_sangat_besar"
                  value={form.item_point_sangat_besar}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.item_point_sangat_besar && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_point_sangat_besar[0]}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-sm transition-all duration-200 shadow-sm active:scale-[0.98] disabled:opacity-50 flex items-center space-x-2"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 text-white" />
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
