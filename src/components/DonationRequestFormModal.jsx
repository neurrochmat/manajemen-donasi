import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  X, 
  Plus, 
  Trash2, 
  Upload, 
  MapPin, 
  Loader2, 
  Search,
  Navigation,
  Gift
} from 'lucide-react';
import { createAdminDonation, updateAdminDonation } from '../api/donations';
import { forwardGeocode } from './DepotMapPicker';
import { useApp } from '../context/AppContext';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const customPinIcon = new L.Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Recenter map helper
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

// Map click handler helper
const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const DonationRequestFormModal = ({ isOpen, onClose, donation = null, onSuccess }) => {
  const { itemCategories, pickupTimeSlots } = useApp();
  const categoriesList = useMemo(() => {
    return (itemCategories || '').split(',').map(s => s.trim()).filter(Boolean);
  }, [itemCategories]);

  const slotsList = useMemo(() => {
    try {
      return typeof pickupTimeSlots === 'string' ? JSON.parse(pickupTimeSlots) : pickupTimeSlots;
    } catch (e) {
      return [
        { code: 'pagi', label: 'Pagi', time: '08:00 - 12:00' },
        { code: 'siang', label: 'Siang', time: '12:00 - 15:00' },
        { code: 'sore', label: 'Sore', time: '15:00 - 17:00' }
      ];
    }
  }, [pickupTimeSlots]);

  const isEditMode = !!donation;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [addressSearch, setAddressSearch] = useState('');
  const [searchingMap, setSearchingMap] = useState(false);

  // Map coordinates
  const [mapCenter, setMapCenter] = useState([-6.99, 110.42]);

  // Form State
  const [form, setForm] = useState({
    donor_name: '',
    donor_phone: '',
    donor_email: '',
    address_text: '',
    latitude: -6.99,
    longitude: 110.42,
    source_information: 'instagram',
    donation_method: 'pickup',
    notes: '',
    
    // Pickup specific
    pickup_date_preferred: '',
    pickup_backup_date: '',
    time_window: 'pagi',
    floor_position: '',

    // Expedition specific
    expedition_name: '',
    tracking_number: '',

    // Ojol specific
    delivery_sender_name: '',
    delivery_eta: '',

    // Dropoff specific
    dropoff_date: '',
    dropoff_eta: '',
  });

  const [items, setItems] = useState([
    { item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }
  ]);

  const [newPhotos, setNewPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  
  // For Edit Mode: Keep track of existing photos and which ones to delete
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [deletePhotoIds, setDeletePhotoIds] = useState([]);

  // Populate data in edit mode
  useEffect(() => {
    if (isOpen) {
      setError('');
      setValidationErrors({});
      setNewPhotos([]);
      setPhotoPreviews([]);
      setDeletePhotoIds([]);
      setAddressSearch('');

      if (donation) {
        setForm({
          donor_name: donation.donor_name || '',
          donor_phone: donation.donor_phone || '',
          donor_email: donation.donor_email || '',
          address_text: donation.address_text || '',
          latitude: donation.latitude !== null ? parseFloat(donation.latitude) : -6.99,
          longitude: donation.longitude !== null ? parseFloat(donation.longitude) : 110.42,
          source_information: donation.source_information || 'instagram',
          donation_method: donation.donation_method || 'pickup',
          notes: donation.notes || '',
          pickup_date_preferred: donation.pickup_date_preferred || '',
          pickup_backup_date: donation.pickup_backup_date || '',
          time_window: donation.time_window || 'pagi',
          floor_position: donation.floor_position || '',
          expedition_name: donation.expedition_name || '',
          tracking_number: donation.tracking_number || '',
          delivery_sender_name: donation.delivery_sender_name || '',
          delivery_eta: donation.delivery_eta ? donation.delivery_eta.substring(0, 16) : '',
          dropoff_date: donation.dropoff_date || '',
          dropoff_eta: donation.dropoff_eta ? (donation.dropoff_eta.includes('T') ? donation.dropoff_eta.split('T')[1].substring(0, 5) : donation.dropoff_eta.split(' ')[1].substring(0, 5)) : '',
        });

        if (donation.items && donation.items.length > 0) {
          setItems(donation.items.map(item => ({
            item_name: item.item_name || '',
            item_category: item.item_category || '',
            quantity: item.quantity || 1,
            size_category: item.size_category || 'sedang',
            description: item.description || ''
          })));
        } else {
          setItems([{ item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }]);
        }

        if (donation.photos) {
          setExistingPhotos(donation.photos);
        } else {
          setExistingPhotos([]);
        }

        if (donation.latitude && donation.longitude) {
          setMapCenter([parseFloat(donation.latitude), parseFloat(donation.longitude)]);
        }
        // Reset to default
        setForm({
          donor_name: '',
          donor_phone: '',
          donor_email: '',
          address_text: '',
          latitude: -6.99,
          longitude: 110.42,
          source_information: 'instagram',
          donation_method: 'pickup',
          notes: '',
          pickup_date_preferred: '',
          pickup_backup_date: '',
          time_window: slotsList[0]?.code || 'pagi',
          floor_position: '',
          expedition_name: '',
          tracking_number: '',
          delivery_sender_name: '',
          delivery_eta: '',
          dropoff_date: '',
          dropoff_eta: '',
        });
        setItems([{ item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }]);
        setExistingPhotos([]);
        setMapCenter([-6.99, 110.42]);
      }
    }
  }, [isOpen, donation]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // Map selection click
  const handleMapClick = (lat, lng) => {
    setForm(prev => ({ ...prev, latitude: parseFloat(lat.toFixed(7)), longitude: parseFloat(lng.toFixed(7)) }));
    // Try to reverse geocode address if the address field is still empty
    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`, {
      headers: { 'User-Agent': 'DonationManagementSystem/1.0' }
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.display_name && !form.address_text) {
          setForm(prev => ({ ...prev, address_text: data.display_name }));
        }
      })
      .catch(() => {});
  };

  // Map location search
  const handleSearchLocation = async () => {
    if (!addressSearch || addressSearch.trim().length < 3) return;
    setSearchingMap(true);
    try {
      const result = await forwardGeocode(addressSearch);
      if (result) {
        setForm(prev => ({
          ...prev,
          latitude: parseFloat(result.lat.toFixed(7)),
          longitude: parseFloat(result.lng.toFixed(7)),
          address_text: form.address_text ? form.address_text : result.display_name
        }));
        setMapCenter([result.lat, result.lng]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSearchingMap(false);
    }
  };

  // Items manipulation
  const handleItemChange = (index, field, value) => {
    setItems(prev => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const addItemRow = () => {
    setItems(prev => [...prev, { item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }]);
  };

  const removeItemRow = (index) => {
    if (items.length > 1) {
      setItems(prev => prev.filter((_, idx) => idx !== index));
    }
  };

  // Photo uploads
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setNewPhotos(prev => [...prev, ...files]);
    
    const previews = files.map(file => URL.createObjectURL(file));
    setPhotoPreviews(prev => [...prev, ...previews]);
  };

  const removeNewPhoto = (index) => {
    setNewPhotos(prev => prev.filter((_, idx) => idx !== index));
    setPhotoPreviews(prev => prev.filter((_, idx) => idx !== index));
  };

  const removeExistingPhoto = (id) => {
    setDeletePhotoIds(prev => [...prev, id]);
    setExistingPhotos(prev => prev.filter(p => p.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError('');
    setValidationErrors({});

    try {
      const formData = new FormData();
      
      // Append text fields
      Object.keys(form).forEach(key => {
        if (key === 'dropoff_eta') {
          if (form.dropoff_eta) {
            if (form.dropoff_date) {
              formData.append('dropoff_eta', form.dropoff_date + ' ' + form.dropoff_eta + ':00');
            } else {
              const todayStr = new Date().toISOString().split('T')[0];
              formData.append('dropoff_eta', todayStr + ' ' + form.dropoff_eta + ':00');
            }
          }
        } else if (key === 'delivery_eta') {
          if (form.delivery_eta) {
            formData.append('delivery_eta', form.delivery_eta.replace('T', ' ') + (form.delivery_eta.includes('T') ? ':00' : ' 00:00:00'));
          }
        } else if (form[key] !== undefined && form[key] !== null && form[key] !== '') {
          formData.append(key, form[key]);
        }
      });

      // Append items
      items.forEach((item, index) => {
        formData.append(`items[${index}][item_name]`, item.item_name);
        formData.append(`items[${index}][item_category]`, item.item_category);
        formData.append(`items[${index}][quantity]`, item.quantity);
        formData.append(`items[${index}][size_category]`, item.size_category);
        if (item.description) {
          formData.append(`items[${index}][description]`, item.description);
        }
      });

      // Append new photos
      newPhotos.forEach(file => {
        formData.append('photos[]', file);
      });

      // Append photo deletions in edit mode
      if (isEditMode && deletePhotoIds.length > 0) {
        deletePhotoIds.forEach(id => {
          formData.append('delete_photo_ids[]', id);
        });
      }

      let response;
      if (isEditMode) {
        response = await updateAdminDonation(donation.id, formData);
      } else {
        response = await createAdminDonation(formData);
      }

      if (response.success) {
        onSuccess(response.data);
        onClose();
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const resData = err.response.data;
        setError(resData.message || 'Gagal memproses data.');
        if (resData.errors) {
          setValidationErrors(resData.errors);
        }
      } else {
        setError('Terjadi kesalahan koneksi server.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center space-x-2">
            <Gift className="w-5 h-5 text-[#245C99]" />
            <h3 className="text-lg font-bold text-slate-800">
              {isEditMode ? `Ubah Permintaan Donasi (${donation.request_code})` : 'Tambah Permintaan Donasi Baru'}
            </h3>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-700">
          
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs flex items-center">
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Donor Details */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99] border-b border-slate-100 pb-1.5">Informasi Donatur</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Donatur <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  name="donor_name"
                  value={form.donor_name}
                  onChange={handleChange}
                  required
                  placeholder="Nama Donatur..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-[#2F73B8]/10"
                />
                {validationErrors.donor_name && (
                  <p className="text-[10px] text-rose-500 mt-1">{validationErrors.donor_name[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">No. Telepon / WA <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  name="donor_phone"
                  value={form.donor_phone}
                  onChange={handleChange}
                  required
                  placeholder="0812xxxxxxxx..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-[#2F73B8]/10"
                />
                {validationErrors.donor_phone && (
                  <p className="text-[10px] text-rose-500 mt-1">{validationErrors.donor_phone[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email (Opsional)</label>
                <input
                  type="email"
                  name="donor_email"
                  value={form.donor_email}
                  onChange={handleChange}
                  placeholder="email@domain.com..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-[#2F73B8]/10"
                />
                {validationErrors.donor_email && (
                  <p className="text-[10px] text-rose-500 mt-1">{validationErrors.donor_email[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Sumber Informasi <span className="text-rose-500">*</span></label>
                <select
                  name="source_information"
                  value={form.source_information}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm bg-white"
                >
                  <option value="instagram">Instagram</option>
                  <option value="google_website">Google / Website</option>
                  <option value="facebook">Facebook</option>
                  <option value="tiktok">TikTok</option>
                  <option value="spanduk">Spanduk / Banner</option>
                  <option value="rekomendasi">Teman / Rekomendasi</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Metode Donasi <span className="text-rose-500">*</span></label>
                <select
                  name="donation_method"
                  value={form.donation_method}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm bg-white"
                >
                  <option value="pickup">Jemput Ambulans Donasi (Pickup)</option>
                  <option value="drop_off">Antar Sendiri ke Depot (Drop Off)</option>
                  <option value="ojek_online">Kirim via Ojek Online (Ojol)</option>
                  <option value="ekspedisi">Kirim via Kurir Ekspedisi</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Alamat Lengkap <span className="text-rose-500">*</span></label>
              <textarea
                name="address_text"
                value={form.address_text}
                onChange={handleChange}
                required
                rows="2"
                placeholder="Tulis alamat lengkap penjemputan/pengirim..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-[#2F73B8]/20"
              />
              {validationErrors.address_text && (
                <p className="text-[10px] text-rose-500 mt-1">{validationErrors.address_text[0]}</p>
              )}
            </div>
          </div>

          {/* Section 2: Method-Specific details */}
          {form.donation_method === 'pickup' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99] border-b border-slate-100 pb-1.5">Rincian Penjemputan</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Penjemputan Utama <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    name="pickup_date_preferred"
                    value={form.pickup_date_preferred}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                  {validationErrors.pickup_date_preferred && (
                    <p className="text-[10px] text-rose-500 mt-1">{validationErrors.pickup_date_preferred[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Cadangan</label>
                  <input
                    type="date"
                    name="pickup_backup_date"
                    value={form.pickup_backup_date}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Waktu Penjemputan <span className="text-rose-500">*</span></label>
                  <select
                    name="time_window"
                    value={form.time_window}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm bg-white"
                  >
                    {slotsList.map(t => (
                      <option key={t.code} value={t.code}>
                        {t.label} ({t.time})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Posisi Lantai (Contoh: Lantai 2)</label>
                  <input
                    type="text"
                    name="floor_position"
                    value={form.floor_position}
                    onChange={handleChange}
                    placeholder="Misal: Lantai Dasar..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Latitude Koordinat <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    name="latitude"
                    value={form.latitude}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Longitude Koordinat <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    name="longitude"
                    value={form.longitude}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
              </div>

              {/* Map search */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-500">Sesuaikan Lokasi di Peta</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={addressSearch}
                    onChange={(e) => setAddressSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSearchLocation();
                      }
                    }}
                    placeholder="Ketik wilayah/kota untuk mencari di peta..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleSearchLocation}
                    disabled={searchingMap}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs flex items-center space-x-1.5 transition-all"
                  >
                    {searchingMap ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                    <span>Cari</span>
                  </button>
                </div>
                <div className="border border-slate-200 rounded-2xl overflow-hidden" style={{ height: '220px' }}>
                  <MapContainer
                    center={mapCenter}
                    zoom={13}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%', zIndex: 1 }}
                  >
                    <TileLayer
                      attribution='&copy; OpenStreetMap contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker
                      position={[form.latitude, form.longitude]}
                      icon={customPinIcon}
                    />
                    <MapClickHandler onMapClick={handleMapClick} />
                    <RecenterMap center={mapCenter} />
                  </MapContainer>
                </div>
                <p className="text-[10px] text-slate-400">💡 Klik pada peta untuk memindahkan pin lokasi penjemputan donatur.</p>
              </div>
            </div>
          )}

          {form.donation_method === 'ekspedisi' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99] border-b border-slate-100 pb-1.5">Info Kurir / Ekspedisi</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Ekspedisi (Contoh: JNE, J&T)</label>
                  <input
                    type="text"
                    name="expedition_name"
                    value={form.expedition_name}
                    onChange={handleChange}
                    placeholder="Nama Ekspedisi..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">No. Resi Pengiriman (Tracking Number)</label>
                  <input
                    type="text"
                    name="tracking_number"
                    value={form.tracking_number}
                    onChange={handleChange}
                    placeholder="No. Resi..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {form.donation_method === 'ojek_online' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99] border-b border-slate-100 pb-1.5">Info Kiriman Ojek Online (Ojol)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Driver Ojol / Pengirim</label>
                  <input
                    type="text"
                    name="delivery_sender_name"
                    value={form.delivery_sender_name}
                    onChange={handleChange}
                    placeholder="Nama driver atau pengirim..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Estimasi Tiba (ETA)</label>
                  <input
                    type="datetime-local"
                    name="delivery_eta"
                    value={form.delivery_eta}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {form.donation_method === 'drop_off' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99] border-b border-slate-100 pb-1.5">Rencana Antar Sendiri (Drop Off)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Rencana Antar</label>
                  <input
                    type="date"
                    name="dropoff_date"
                    value={form.dropoff_date}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Rencana Jam Datang</label>
                  <input
                    type="time"
                    name="dropoff_eta"
                    value={form.dropoff_eta}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Donation Items */}
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99]">Daftar Item Barang Donasi</h4>
              <button
                type="button"
                onClick={addItemRow}
                className="text-xs font-bold text-[#245C99] hover:text-[#1B4A7E] flex items-center space-x-1 outline-none"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Item</span>
              </button>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-100 bg-[#FBFCFE] grid grid-cols-1 md:grid-cols-12 gap-3 items-start relative animate-in slide-in-from-bottom-2 duration-150">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItemRow(idx)}
                    className="absolute top-2 right-2 text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <div className="md:col-span-4">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Nama Barang <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={item.item_name}
                    onChange={(e) => handleItemChange(idx, 'item_name', e.target.value)}
                    required
                    placeholder="Contoh: Baju Layak Pakai..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#245C99]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Kategori <span className="text-rose-500">*</span></label>
                  <select
                    value={item.item_category}
                    onChange={(e) => handleItemChange(idx, 'item_category', e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none bg-white focus:border-[#245C99]"
                  >
                    <option value="">Pilih Kategori</option>
                    {categoriesList.map((cat, cIdx) => (
                      <option key={cIdx} value={cat}>
                        {cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Ukuran <span className="text-rose-500">*</span></label>
                  <select
                    value={item.size_category}
                    onChange={(e) => handleItemChange(idx, 'size_category', e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none bg-white focus:border-[#245C99]"
                  >
                    <option value="kecil">Kecil</option>
                    <option value="sedang">Sedang</option>
                    <option value="besar">Besar</option>
                    <option value="sangat_besar">Sangat Besar</option>
                  </select>
                </div>

                <div className="md:col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Qty <span className="text-rose-500">*</span></label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#245C99]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Deskripsi / Keterangan</label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    placeholder="Opsional..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#245C99]"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Section 4: Photo Attachments */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#245C99] border-b border-slate-100 pb-1.5">Foto Barang Donasi</h4>
            
            {/* Existing Photos (Edit Mode) */}
            {isEditMode && existingPhotos.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Foto Saat Ini</label>
                <div className="flex flex-wrap gap-3">
                  {existingPhotos.map((photo) => (
                    <div key={photo.id} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shadow-sm shrink-0 group">
                      <img src={photo.file_path} alt={photo.file_name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeExistingPhoto(photo.id)}
                        className="absolute inset-0 bg-rose-600/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity outline-none"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New uploads */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                {isEditMode ? 'Unggah Foto Tambahan' : 'Lampirkan Foto Barang'}
              </label>
              <div className="flex items-start space-x-4">
                <div className="shrink-0">
                  <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#245C99] bg-[#FBFCFE] flex flex-col justify-center items-center cursor-pointer transition-colors text-slate-400 hover:text-[#245C99] select-none">
                    <Upload className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider">Upload</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/jpg"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex-1 flex flex-wrap gap-2">
                  {photoPreviews.map((preview, index) => (
                    <div key={index} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-slate-200 shadow-sm shrink-0 group">
                      <img src={preview} alt="Upload Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeNewPhoto(index)}
                        className="absolute inset-0 bg-rose-600/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity outline-none"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5">PNG, JPG, JPEG maksimal 5MB per file.</p>
            </div>

            {/* General Admin notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Catatan Tambahan Internal</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows="2"
                placeholder="Tulis catatan administratif khusus bila ada..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#245C99] outline-none text-sm"
              />
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-[#FBFCFE] rounded-b-2xl shrink-0 flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-semibold transition-all duration-200 active:scale-[0.97]"
          >
            Batal
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2.5 bg-[#245C99] hover:bg-[#1B4A7E] text-white rounded-xl text-sm font-semibold flex items-center space-x-1.5 transition-all duration-200 active:scale-[0.97] disabled:opacity-70"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Tambah Permintaan')}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default DonationRequestFormModal;
