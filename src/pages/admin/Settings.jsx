import React, { useState, useEffect, useCallback } from 'react';
import { 
  MapPin, 
  MessageSquare, 
  Scale, 
  Sparkles, 
  AlertTriangle,
  Loader2,
  Search,
  Info,
  Gift
} from 'lucide-react';
import { fetchSettings, updateSettings } from '../../api/settings';
import DepotMapPicker, { forwardGeocode } from '../../components/DepotMapPicker';
import { useApp } from '../../context/AppContext';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState('');

  const { refreshSettings } = useApp();
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const [form, setForm] = useState({
    depot_latitude: '',
    depot_longitude: '',
    depot_address: '',
    depot_phone: '',
    openwa_base_url: '',
    item_point_kecil: 1,
    item_point_sedang: 3,
    item_point_besar: 6,
    item_point_sangat_besar: 10,
    item_desc_kecil: '',
    item_desc_sedang: '',
    item_desc_besar: '',
    item_desc_sangat_besar: '',
    app_name: '',
    app_logo: '',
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
            depot_phone: response.data.depot_phone || '',
            openwa_base_url: response.data.openwa_base_url || '',
            item_point_kecil: response.data.item_point_kecil ?? 1,
            item_point_sedang: response.data.item_point_sedang ?? 3,
            item_point_besar: response.data.item_point_besar ?? 6,
            item_point_sangat_besar: response.data.item_point_sangat_besar ?? 10,
            item_desc_kecil: response.data.item_desc_kecil || '',
            item_desc_sedang: response.data.item_desc_sedang || '',
            item_desc_besar: response.data.item_desc_besar || '',
            item_desc_sangat_besar: response.data.item_desc_sangat_besar || '',
            app_name: response.data.app_name || 'Donasi Barang',
            app_logo: response.data.app_logo || '',
          });
          setLogoPreview(response.data.app_logo || '');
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
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (key !== 'app_logo') {
          formData.append(key, form[key]);
        }
      });
      if (logoFile) {
        formData.append('app_logo', logoFile);
      }

      const response = await updateSettings(formData);
      if (response.success) {
        setSuccess(true);
        refreshSettings();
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
          {/* Card: Branding Aplikasi */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 space-y-4 shadow-sm lg:col-span-2">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <Sparkles className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-md font-bold text-[#1F2937]">Branding & Identitas Aplikasi</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Nama Aplikasi
                </label>
                <input
                  type="text"
                  name="app_name"
                  value={form.app_name}
                  onChange={handleChange}
                  required
                  placeholder="Masukkan nama aplikasi (contoh: Donasi Barang)..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                />
                {validationErrors.app_name && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.app_name[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Logo / Ikon Aplikasi
                </label>
                <div className="flex items-center space-x-4">
                  {logoPreview ? (
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#0D7377]/10 text-[#0D7377] flex items-center justify-center shrink-0">
                      <Gift className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setLogoFile(file);
                          setLogoPreview(URL.createObjectURL(file));
                        }
                      }}
                      className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#0D7377]/10 file:text-[#0D7377] hover:file:bg-[#0D7377]/20 file:cursor-pointer"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">PNG, JPG, SVG max 2MB. Kosongkan jika tetap memakai default.</p>
                  </div>
                </div>
                {validationErrors.app_logo && (
                  <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.app_logo[0]}</p>
                )}
              </div>
            </div>
          </div>
          
          {/* Card: Depot Locations — full width for map */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 space-y-4 shadow-sm lg:col-span-2">
            <div className="flex items-center space-x-2 border-b border-[#EEF2F7] pb-3">
              <MapPin className="w-5 h-5 text-[#0B2346]" />
              <h2 className="text-md font-bold text-[#1F2937]">Titik Koordinat & Alamat Kantor</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Form fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Alamat Lengkap Kantor
                  </label>
                  <textarea
                    name="depot_address"
                    value={form.depot_address}
                    onChange={handleChange}
                    placeholder="Masukkan alamat lengkap kantor..."
                    rows="3"
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm mb-4"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Nomor HP / WA Kantor
                  </label>
                  <input
                    type="text"
                    name="depot_phone"
                    value={form.depot_phone}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: 0812-3456-7890..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.depot_phone && (
                    <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.depot_phone[0]}</p>
                  )}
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
              <h2 className="text-md font-bold text-[#1F2937]">Bobot Kapasitas & Deskripsi Ukuran Barang</h2>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Poin Kecil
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
                    Poin Sedang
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
                    Poin Besar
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
                    Poin Sangat Besar (Jumbo)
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2346] mb-1.5">
                    Analogi / Deskripsi Ukuran: Kecil
                  </label>
                  <textarea
                    name="item_desc_kecil"
                    value={form.item_desc_kecil}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Masukkan analogi / contoh barang ukuran kecil..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.item_desc_kecil && (
                    <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_desc_kecil[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B2346] mb-1.5">
                    Analogi / Deskripsi Ukuran: Sedang
                  </label>
                  <textarea
                    name="item_desc_sedang"
                    value={form.item_desc_sedang}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Masukkan analogi / contoh barang ukuran sedang..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.item_desc_sedang && (
                    <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_desc_sedang[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B2346] mb-1.5">
                    Analogi / Deskripsi Ukuran: Besar
                  </label>
                  <textarea
                    name="item_desc_besar"
                    value={form.item_desc_besar}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Masukkan analogi / contoh barang ukuran besar..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.item_desc_besar && (
                    <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_desc_besar[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B2346] mb-1.5">
                    Analogi / Deskripsi Ukuran: Sangat Besar (Jumbo)
                  </label>
                  <textarea
                    name="item_desc_sangat_besar"
                    value={form.item_desc_sangat_besar}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Masukkan analogi / contoh barang ukuran sangat besar..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] focus:border-[#245C99] text-slate-800 focus:ring-2 focus:ring-[#2F73B8]/20 outline-none transition-all duration-200 text-sm"
                  />
                  {validationErrors.item_desc_sangat_besar && (
                    <p className="text-[10px] text-rose-600 mt-1 ml-1">{validationErrors.item_desc_sangat_besar[0]}</p>
                  )}
                </div>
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
