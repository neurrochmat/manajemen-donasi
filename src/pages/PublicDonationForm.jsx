import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  Gift, 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Trash2, 
  Upload, 
  MapPin, 
  Check, 
  AlertCircle,
  Truck,
  Smartphone,
  Navigation,
  Info,
  Calendar,
  Loader2,
  FileText
} from 'lucide-react';
import { submitPublicDonation } from '../api/publicDonation';
import { useApp } from '../context/AppContext';

// Fix default marker icon issue with bundlers (Vite/Webpack)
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

// Helper component to recenter the map
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

// Helper component to capture map clicks
const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const PublicDonationForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { appName, appLogo, itemDescKecil, itemDescSedang, itemDescBesar, itemDescSangatBesar, depotAddress, depotPhone, itemCategories, pickupTimeSlots } = useApp();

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

  const sizeDescriptions = {
    kecil: itemDescKecil,
    sedang: itemDescSedang,
    besar: itemDescBesar,
    sangat_besar: itemDescSangatBesar,
  };

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [successData, setSuccessData] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Donor Info
    donor_name: '',
    donor_phone: '',
    donor_email: '',
    address_text: '',
    source_information: '',

    // Step 2: Items & Photos
    items: [
      { item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }
    ],
    photos: [],
    notes: '',

    // Step 3: Logistics
    donation_method: 'pickup', // default method
    // Pickup fields
    pickup_date_preferred: '',
    pickup_backup_date: '',
    time_window: 'pagi',
    floor_position: '',
    latitude: -6.9821, // Semarang default
    longitude: 110.4092, // Semarang default
    
    // Other method fields
    expedition_name: '',
    tracking_number: '',
    delivery_sender_name: '',
    delivery_eta: '',
    dropoff_date: '',
    dropoff_eta: '',
  });

  // Map state
  const [mapCenter, setMapCenter] = useState([-6.9821, 110.4092]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [reverseGeocoding, setReverseGeocoding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchingCoordinates, setSearchingCoordinates] = useState(false);
  const isSubmitting = useRef(false);

  const getItemPlaceholder = (category) => {
    switch (category) {
      case 'pakaian':
        return 'Contoh: 1 Kardus Pakaian Layak Pakai';
      case 'buku':
        return 'Contoh: 1 Dus Buku Pelajaran / Novel';
      case 'lainnya':
        return 'Contoh: 1 Kantong Plastik Mainan Anak';
      default:
        return 'Contoh: Meja Belajar, Magic Com';
    }
  };

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      photoPreviews.forEach(preview => URL.revokeObjectURL(preview.url));
    };
  }, [photoPreviews]);

  // Handle Text inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear validation error when editing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // Reverse geocoding helper
  const triggerReverseGeocode = async (lat, lng) => {
    setReverseGeocoding(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
        { headers: { 'User-Agent': 'DonationManagementSystem/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data.display_name) {
          // Fill address if empty or let it append
          setFormData(prev => ({
            ...prev,
            address_text: prev.address_text ? prev.address_text : data.display_name
          }));
        }
      }
    } catch (e) {
      console.error("Reverse geocoding error", e);
    } finally {
      setReverseGeocoding(false);
    }
  };

  // Handle map click
  const handleMapClick = (lat, lng) => {
    setFormData(prev => ({
      ...prev,
      latitude: parseFloat(lat.toFixed(7)),
      longitude: parseFloat(lng.toFixed(7))
    }));
    setMapCenter([lat, lng]);
    triggerReverseGeocode(lat, lng);
  };

  // Search Address on Map
  const handleAddressSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setSearchingCoordinates(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(searchQuery)}&limit=1&accept-language=id`,
        { headers: { 'User-Agent': 'DonationManagementSystem/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setFormData(prev => ({
            ...prev,
            latitude: lat,
            longitude: lon
          }));
          setMapCenter([lat, lon]);
          triggerReverseGeocode(lat, lon);
        } else {
          alert('Lokasi tidak ditemukan. Silakan masukkan kata kunci pencarian yang lebih spesifik.');
        }
      }
    } catch (e) {
      console.error(e);
      alert('Gagal mencari lokasi. Pastikan koneksi internet aktif.');
    } finally {
      setSearchingCoordinates(false);
    }
  };

  // Handle Item inputs
  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  const addItemRow = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        { item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }
      ]
    }));
  };

  const removeItemRow = (index) => {
    if (formData.items.length <= 1) return;
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  // Photo uploads
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Filter out invalid sizes (>5MB) or types
    const validFiles = [];
    const newPreviews = [];
    const errors = [];

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        errors.push(`${file.name} berukuran lebih dari 5MB.`);
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        errors.push(`${file.name} bukan format gambar yang valid (wajib JPG/PNG).`);
        return;
      }
      validFiles.push(file);
      newPreviews.push({
        name: file.name,
        url: URL.createObjectURL(file)
      });
    });

    if (errors.length > 0) {
      alert(errors.join('\n'));
    }

    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, ...validFiles]
    }));

    setPhotoPreviews(prev => [...prev, ...newPreviews]);
  };

  const removePhoto = (index) => {
    const fileToRemove = formData.photos[index];
    const previewToRemove = photoPreviews[index];
    
    if (previewToRemove) {
      URL.revokeObjectURL(previewToRemove.url);
    }

    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));

    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Step-by-Step Validation
  const validateStep = (step) => {
    const errors = {};
    
    if (step === 1) {
      if (!formData.donor_name.trim()) errors.donor_name = 'Nama lengkap wajib diisi.';
      if (!formData.donor_phone.trim()) errors.donor_phone = 'Nomor WhatsApp wajib diisi.';
      if (!formData.address_text.trim()) errors.address_text = 'Alamat lengkap wajib diisi.';
      if (!formData.source_information) errors.source_information = 'Pilih salah satu sumber informasi.';
    }

    if (step === 2) {
      // Validate items
      formData.items.forEach((item, idx) => {
        if (!item.item_name.trim()) {
          errors[`item_name_${idx}`] = 'Nama barang wajib diisi.';
        }
        if (!item.item_category) {
          errors[`item_category_${idx}`] = 'Pilih kategori barang.';
        }
        if (!item.quantity || parseInt(item.quantity) < 1) {
          errors[`quantity_${idx}`] = 'Jumlah minimal 1.';
        }
      });

      // Photos validation (backend requires photos array of min:1)
      if (formData.photos.length === 0) {
        errors.photos = 'Wajib melampirkan minimal 1 foto kondisi barang.';
      }
    }

    if (step === 3) {
      if (formData.donation_method === 'pickup') {
        if (!formData.pickup_date_preferred) {
          errors.pickup_date_preferred = 'Tanggal penjemputan utama wajib diisi.';
        } else {
          const selectedDate = new Date(formData.pickup_date_preferred);
          const today = new Date();
          today.setHours(0,0,0,0);
          if (selectedDate < today) {
            errors.pickup_date_preferred = 'Tanggal penjemputan tidak boleh hari kemarin.';
          }
        }

        if (formData.pickup_backup_date) {
          const mainDate = new Date(formData.pickup_date_preferred);
          const backupDate = new Date(formData.pickup_backup_date);
          if (backupDate < mainDate) {
            errors.pickup_backup_date = 'Tanggal cadangan harus sama atau setelah tanggal utama.';
          }
        }

        if (!formData.time_window) {
          errors.time_window = 'Pilih rentang waktu penjemputan.';
        }

        if (!formData.latitude || !formData.longitude) {
          errors.location = 'Silakan tentukan koordinat lokasi pada peta.';
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      setError('');
    } else {
      setError('Mohon periksa kembali input Anda yang belum lengkap.');
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1);
    setError('');
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting.current) return;
    if (!validateStep(3)) {
      setError('Mohon lengkapi seluruh persyaratan pengiriman.');
      return;
    }

    isSubmitting.current = true;
    setLoading(true);
    setError('');

    // Prepare FormData
    const submissionData = new FormData();
    submissionData.append('donor_name', formData.donor_name);
    submissionData.append('donor_phone', formData.donor_phone);
    if (formData.donor_email) submissionData.append('donor_email', formData.donor_email);
    submissionData.append('address_text', formData.address_text);
    submissionData.append('source_information', formData.source_information);
    submissionData.append('donation_method', formData.donation_method);
    if (formData.notes) submissionData.append('notes', formData.notes);

    // Items
    formData.items.forEach((item, idx) => {
      submissionData.append(`items[${idx}][item_name]`, item.item_name);
      submissionData.append(`items[${idx}][item_category]`, item.item_category);
      submissionData.append(`items[${idx}][quantity]`, parseInt(item.quantity));
      submissionData.append(`items[${idx}][size_category]`, item.size_category);
      if (item.description) submissionData.append(`items[${idx}][description]`, item.description);
    });

    // Photos
    formData.photos.forEach((file) => {
      submissionData.append('photos[]', file);
    });

    // Conditional parameters
    if (formData.donation_method === 'pickup') {
      submissionData.append('latitude', formData.latitude);
      submissionData.append('longitude', formData.longitude);
      submissionData.append('pickup_date_preferred', formData.pickup_date_preferred);
      submissionData.append('time_window', formData.time_window);
      if (formData.pickup_backup_date) submissionData.append('pickup_backup_date', formData.pickup_backup_date);
      if (formData.floor_position) submissionData.append('floor_position', formData.floor_position);
    } else if (formData.donation_method === 'ekspedisi') {
      if (formData.expedition_name) submissionData.append('expedition_name', formData.expedition_name);
      if (formData.tracking_number) submissionData.append('tracking_number', formData.tracking_number);
    } else if (formData.donation_method === 'ojek_online') {
      if (formData.delivery_sender_name) submissionData.append('delivery_sender_name', formData.delivery_sender_name);
      if (formData.delivery_eta) {
        // Replace T with space for Laravel format support
        submissionData.append('delivery_eta', formData.delivery_eta.replace('T', ' ') + ':00');
      }
    } else if (formData.donation_method === 'drop_off') {
      if (formData.dropoff_date) submissionData.append('dropoff_date', formData.dropoff_date);
      if (formData.dropoff_eta) {
        if (formData.dropoff_date) {
          submissionData.append('dropoff_eta', formData.dropoff_date + ' ' + formData.dropoff_eta + ':00');
        } else {
          const todayStr = new Date().toISOString().split('T')[0];
          submissionData.append('dropoff_eta', todayStr + ' ' + formData.dropoff_eta + ':00');
        }
      }
    }

    try {
      const response = await submitPublicDonation(submissionData);
      if (response.success) {
        setSuccessData(response.data);
      } else {
        setError(response.message || 'Gagal mengirim donasi.');
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const errData = err.response.data;
        setError(errData.message || 'Gagal mengirim donasi. Mohon periksa kelayakan data.');
        if (errData.errors) {
          setValidationErrors(errData.errors);
        }
      } else {
        setError('Terjadi kendala jaringan saat menghubungi server. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
      isSubmitting.current = false;
    }
  };

  // Success State Render
  if (successData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 sm:py-24 font-inter text-[#0B2346]">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>
          
          <div className="space-y-2">
            <h1 className="font-jakarta font-extrabold text-2xl tracking-tight">
              Donasi Berhasil Diajukan!
            </h1>
            <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
              Terima kasih atas kepedulian Anda. Permohonan donasi Anda telah tersimpan dalam sistem kami dan menunggu verifikasi admin.
            </p>
          </div>

          {/* Code box */}
          <div className="bg-[#FAF8F5] border border-slate-200 rounded-2xl p-4 max-w-xs mx-auto space-y-1">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Kode Pengajuan</span>
            <span className="font-jakarta font-bold text-xl text-[#0D7377] select-all block tracking-widest">{successData.request_code}</span>
          </div>

          <div className="text-xs text-slate-500 max-w-sm mx-auto bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl p-3.5 flex items-start space-x-2">
            <Info className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span className="text-left leading-relaxed">
              Notifikasi berisi rincian donasi dan konfirmasi status penjemputan/pengantaran akan dikirim otomatis ke nomor WhatsApp <strong>{formData.donor_phone}</strong>.
            </span>
          </div>

          <div className="pt-4 flex flex-col gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 text-sm font-bold rounded-xl bg-[#0D7377] hover:bg-[#0b6366] text-white transition-all duration-200"
            >
              Kembali ke Beranda
            </Link>
            <button
              onClick={() => {
                setSuccessData(null);
                setCurrentStep(1);
                setFormData({
                  donor_name: '',
                  donor_phone: '',
                  donor_email: '',
                  address_text: '',
                  source_information: '',
                  items: [{ item_name: '', item_category: '', quantity: 1, size_category: 'sedang', description: '' }],
                  photos: [],
                  notes: '',
                  donation_method: 'pickup',
                  pickup_date_preferred: '',
                  pickup_backup_date: '',
                  time_window: 'pagi',
                  floor_position: '',
                  latitude: -6.9821,
                  longitude: 110.4092,
                  expedition_name: '',
                  tracking_number: '',
                  delivery_sender_name: '',
                  delivery_eta: '',
                  dropoff_date: '',
                  dropoff_eta: '',
                });
                setPhotoPreviews([]);
              }}
              className="text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Kirim Donasi Lainnya
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 font-inter text-[#0B2346]">
      {/* Header and Back Button */}
      <div className="flex items-center justify-between mb-8">
        <Link to="/" className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Batal & Kembali
        </Link>
        <span className="text-xs font-semibold text-slate-400">Public Donation Form</span>
      </div>

      {/* Progress steps bar */}
      <div className="mb-10">
        <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3.5">
          <span className={currentStep >= 1 ? 'text-[#0D7377]' : ''}>1. Profil Donatur</span>
          <span className={currentStep >= 2 ? 'text-[#0D7377]' : ''}>2. Detail Barang</span>
          <span className={currentStep >= 3 ? 'text-[#0D7377]' : ''}>3. Metode Pengiriman</span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden flex">
          <div className={`h-full bg-[#0D7377] transition-all duration-300 ${
            currentStep === 1 ? 'w-1/3' : currentStep === 2 ? 'w-2/3' : 'w-full'
          }`} />
        </div>
      </div>

      {/* Error Panel */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-start space-x-2">
          <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form Box */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
        
        {/* STEP 1: Profil Donatur */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="font-jakarta font-extrabold text-xl">Informasi Donatur</h2>
              <p className="text-xs text-slate-500">
                Lengkapi identitas Anda. Data ini diperlukan untuk pencatatan dan konfirmasi via WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nama Lengkap */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="donor_name"
                  value={formData.donor_name}
                  onChange={handleInputChange}
                  placeholder="Contoh: Ahmad Hidayat"
                  className={`w-full px-4 py-2.5 rounded-xl border ${
                    validationErrors.donor_name ? 'border-rose-400 focus:ring-rose-500/20' : 'border-slate-200 focus:ring-[#0D7377]/20 focus:border-[#0D7377]'
                  } text-sm focus:ring-4 outline-none transition-all`}
                />
                {validationErrors.donor_name && (
                  <p className="text-[10px] text-rose-500 mt-1">{validationErrors.donor_name}</p>
                )}
              </div>

              {/* Nomor WhatsApp */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nomor WhatsApp <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="donor_phone"
                  value={formData.donor_phone}
                  onChange={handleInputChange}
                  placeholder="Contoh: 081234567890"
                  className={`w-full px-4 py-2.5 rounded-xl border ${
                    validationErrors.donor_phone ? 'border-rose-400 focus:ring-rose-500/20' : 'border-slate-200 focus:ring-[#0D7377]/20 focus:border-[#0D7377]'
                  } text-sm focus:ring-4 outline-none transition-all`}
                />
                {validationErrors.donor_phone && (
                  <p className="text-[10px] text-rose-500 mt-1">{validationErrors.donor_phone}</p>
                )}
              </div>
            </div>

            {/* Email (Opsional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Alamat Email <span className="text-slate-400 lowercase">(opsional)</span>
              </label>
              <input
                type="email"
                name="donor_email"
                value={formData.donor_email}
                onChange={handleInputChange}
                placeholder="Contoh: ahmad@gmail.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-[#0D7377]/20 focus:border-[#0D7377] text-sm outline-none transition-all"
              />
            </div>

            {/* Alamat Lengkap */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Alamat Lengkap Rumah / Lokasi Penjemputan <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="address_text"
                rows="3"
                value={formData.address_text}
                onChange={handleInputChange}
                placeholder="Tuliskan nama jalan, RT/RW, nomor rumah, kelurahan, kecamatan, dan kota."
                className={`w-full px-4 py-2.5 rounded-xl border ${
                  validationErrors.address_text ? 'border-rose-400 focus:ring-rose-500/20' : 'border-slate-200 focus:ring-[#0D7377]/20 focus:border-[#0D7377]'
                } text-sm focus:ring-4 outline-none transition-all resize-none`}
              />
              {validationErrors.address_text && (
                <p className="text-[10px] text-rose-500 mt-1">{validationErrors.address_text}</p>
              )}
            </div>

            {/* Sumber Informasi */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Dari mana Anda mengetahui layanan kami? <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'google_website', label: 'Google/Web' },
                  { id: 'facebook', label: 'Facebook' },
                  { id: 'tiktok', label: 'TikTok' },
                  { id: 'spanduk', label: 'Spanduk' },
                  { id: 'rekomendasi', label: 'Kerabat' },
                  { id: 'lainnya', label: 'Lainnya' }
                ].map((src) => (
                  <label 
                    key={src.id}
                    className={`flex items-center justify-center p-3 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                      formData.source_information === src.id
                        ? 'border-[#0D7377] bg-[#0D7377]/5 text-[#0D7377]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="source_information"
                      value={src.id}
                      checked={formData.source_information === src.id}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    {src.label}
                  </label>
                ))}
              </div>
              {validationErrors.source_information && (
                <p className="text-[10px] text-rose-500 mt-2">{validationErrors.source_information}</p>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Detail Barang */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="font-jakarta font-extrabold text-xl">Daftar Barang Donasi</h2>
              <p className="text-xs text-slate-500">
                Silakan rincikan barang-barang yang ingin Anda donasikan. Minimal melampirkan 1 barang dan 1 foto kelayakan.
              </p>
            </div>

            {/* List of items inputs */}
            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="border border-slate-100 rounded-2xl p-4 bg-[#FAF8F5]/30 relative space-y-4">
                  {/* Remove Row Button */}
                  {formData.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItemRow(index)}
                      className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                      title="Hapus barang"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  )}

                  <span className="text-xs font-bold text-[#0D7377] bg-[#0D7377]/10 w-fit px-2 py-0.5 rounded-md">
                    Barang #{index + 1}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                    {/* Item Name */}
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Nama Barang <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={item.item_name}
                        onChange={(e) => handleItemChange(index, 'item_name', e.target.value)}
                        placeholder={getItemPlaceholder(item.item_category)}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          validationErrors[`item_name_${index}`] ? 'border-rose-400' : 'border-slate-200'
                        } text-xs outline-none focus:border-[#0D7377] focus:ring-1 focus:ring-[#0D7377]`}
                      />
                      {['pakaian', 'buku'].includes(item.item_category) && (
                        <p className="text-[9px] text-[#0D7377] mt-0.5 font-medium leading-tight">
                          💡 Saran: Tulis wadahnya (misal: 1 Kardus Pakaian) dan tentukan ukurannya.
                        </p>
                      )}
                      {validationErrors[`item_name_${index}`] && (
                        <p className="text-[9px] text-rose-500 mt-1">{validationErrors[`item_name_${index}`]}</p>
                      )}
                    </div>

                    {/* Category */}
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Kategori <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={item.item_category}
                        onChange={(e) => handleItemChange(index, 'item_category', e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          validationErrors[`item_category_${index}`] ? 'border-rose-400' : 'border-slate-200'
                        } text-xs outline-none focus:border-[#0D7377]`}
                      >
                        <option value="">Pilih Kategori</option>
                        {categoriesList.map((cat, idx) => (
                          <option key={idx} value={cat}>
                            {cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                          </option>
                        ))}
                      </select>
                      {validationErrors[`item_category_${index}`] && (
                        <p className="text-[9px] text-rose-500 mt-1">{validationErrors[`item_category_${index}`]}</p>
                      )}
                    </div>

                    {/* Quantity */}
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Jumlah <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#0D7377]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                    {/* Size category */}
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Estimasi Ukuran <span className="text-rose-500">*</span>
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { id: 'kecil', label: 'Kecil', desc: sizeDescriptions.kecil },
                          { id: 'sedang', label: 'Sedang', desc: sizeDescriptions.sedang },
                          { id: 'besar', label: 'Besar', desc: sizeDescriptions.besar },
                          { id: 'sangat_besar', label: 'Jumbo', desc: sizeDescriptions.sangat_besar }
                        ].map(sz => (
                          <label 
                            key={sz.id}
                            className={`flex flex-col items-center justify-center p-1.5 rounded-lg border text-[9px] font-medium cursor-pointer transition-all ${
                              item.size_category === sz.id
                                ? 'border-[#0D7377] bg-[#0D7377]/5 text-[#0D7377]'
                                : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                            }`}
                            title={sz.desc}
                          >
                            <input
                              type="radio"
                              name={`size_${index}`}
                              value={sz.id}
                              checked={item.size_category === sz.id}
                              onChange={() => handleItemChange(index, 'size_category', sz.id)}
                              className="sr-only"
                            />
                            <span className="font-bold">{sz.label}</span>
                          </label>
                        ))}
                      </div>
                      <p className="text-[9.5px] text-slate-400 mt-1.5 italic font-medium leading-tight">
                        Petunjuk: {sizeDescriptions[item.size_category || 'sedang']}
                      </p>
                    </div>

                    {/* Item description */}
                    <div className="sm:col-span-7">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Keterangan Kondisi Barang <span className="text-slate-400 lowercase">(opsional)</span>
                      </label>
                      <input
                        type="text"
                        value={item.description || ''}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        placeholder="Contoh: Ukuran L, kancing lengkap / Fungsi normal"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#0D7377]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Item Button */}
            <button
              type="button"
              onClick={addItemRow}
              className="w-full py-2.5 border border-dashed border-slate-300 rounded-xl hover:border-[#0D7377] text-xs font-semibold text-slate-500 hover:text-[#0D7377] flex items-center justify-center space-x-1 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Rincian Barang Lainnya</span>
            </button>

            {/* Upload Photos */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Unggah Foto Kondisi Barang <span className="text-rose-500">*</span>
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Photo Previews */}
                {photoPreviews.map((preview, idx) => (
                  <div key={idx} className="relative aspect-square border border-slate-200 rounded-xl overflow-hidden group bg-slate-50">
                    <img 
                      src={preview.url} 
                      alt={preview.name} 
                      className="w-full h-full object-cover" 
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-rose-600 rounded-md text-white transition-colors"
                      title="Hapus foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Upload Trigger Square */}
                <label className="aspect-square border-2 border-dashed border-slate-300 hover:border-[#0D7377] rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors p-4 text-center bg-slate-50/50">
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                  <Upload className="w-5 h-5 text-slate-400 mb-1.5" />
                  <span className="text-[10px] font-bold text-slate-500">Pilih Foto</span>
                  <span className="text-[8px] text-slate-400 mt-0.5">JPG/PNG maks. 5MB</span>
                </label>
              </div>
              
              {validationErrors.photos && (
                <p className="text-[10px] text-rose-500 mt-1">{validationErrors.photos}</p>
              )}
            </div>

            {/* Notes (Opsional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Catatan Tambahan untuk Petugas <span className="text-slate-400 lowercase">(opsional)</span>
              </label>
              <textarea
                name="notes"
                rows="2"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Tuliskan info tambahan jika ada, misalnya petunjuk khusus akses rumah."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-[#0D7377]/20 focus:border-[#0D7377] text-sm outline-none transition-all resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Metode Pengiriman & Detail Logistik */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="font-jakarta font-extrabold text-xl">Pilihan Pengiriman</h2>
              <p className="text-xs text-slate-500">
                Pilih metode penyerahan barang yang paling sesuai dengan kenyamanan Anda.
              </p>
            </div>

            {/* Method selection (Radio Cards) */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'pickup', title: 'Layanan Pickup', desc: 'Armada kami menjemput' },
                { id: 'drop_off', title: 'Diantar Langsung', desc: 'Bawa sendiri ke kantor' },
                { id: 'ojek_online', title: 'Ojek Online', desc: 'Kirim via GoSend/Grab' },
                { id: 'ekspedisi', title: 'Ekspedisi Cargo', desc: 'JNE/J&T/POS Cargo' }
              ].map((m) => (
                <label 
                  key={m.id}
                  className={`flex flex-col p-4 rounded-2xl border cursor-pointer transition-all ${
                    formData.donation_method === m.id
                      ? 'border-[#0D7377] bg-[#0D7377]/5 text-[#0B2346] ring-1 ring-[#0D7377]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="donation_method"
                    value={m.id}
                    checked={formData.donation_method === m.id}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  <span className="font-jakarta font-bold text-xs">{m.title}</span>
                  <span className="text-[10px] text-slate-400 mt-1">{m.desc}</span>
                </label>
              ))}
            </div>

            {/* DYNAMIC FIELDS BY METHOD */}
            
            {/* METHOD: PICKUP */}
            {formData.donation_method === 'pickup' && (
              <div className="space-y-5 pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-2 text-xs text-[#0D7377] bg-[#0D7377]/5 p-3.5 rounded-xl border border-[#0D7377]/10">
                  <Info className="w-4 h-4 shrink-0 text-[#0D7377]" />
                  <span>Jadwal rute penjemputan barang akan divalidasi dan dikonfirmasi admin melalui WhatsApp.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Preferred Date */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Tanggal Penjemputan Utama <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="pickup_date_preferred"
                      value={formData.pickup_date_preferred}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        validationErrors.pickup_date_preferred ? 'border-rose-400' : 'border-slate-200'
                      } text-sm outline-none focus:border-[#0D7377]`}
                    />
                    {validationErrors.pickup_date_preferred && (
                      <p className="text-[10px] text-rose-500 mt-1">{validationErrors.pickup_date_preferred}</p>
                    )}
                  </div>

                  {/* Backup Date */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Tanggal Cadangan (Alternatif) <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="date"
                      name="pickup_backup_date"
                      value={formData.pickup_backup_date}
                      min={formData.pickup_date_preferred || new Date().toISOString().split('T')[0]}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        validationErrors.pickup_backup_date ? 'border-rose-400' : 'border-slate-200'
                      } text-sm outline-none focus:border-[#0D7377]`}
                    />
                    {validationErrors.pickup_backup_date && (
                      <p className="text-[10px] text-rose-500 mt-1">{validationErrors.pickup_backup_date}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Time Window */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Rentang Waktu Pickup <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {slotsList.map(t => (
                        <label 
                          key={t.code}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                            formData.time_window === t.code
                              ? 'border-[#0D7377] bg-[#0D7377]/5 text-[#0D7377]'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                          }`}
                        >
                          <input
                            type="radio"
                            name="time_window"
                            value={t.code}
                            checked={formData.time_window === t.code}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <span className="font-bold">{t.label}</span>
                          <span className="text-[8px] text-slate-400 mt-0.5">{t.time}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Floor Position */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Posisi Barang / Lantai <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      name="floor_position"
                      value={formData.floor_position}
                      onChange={handleInputChange}
                      placeholder="Contoh: Lantai dasar / Lantai 2 (ada tangga)"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>
                </div>

                {/* Map Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Tandai Koordinat Lokasi di Peta <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Lat: {formData.latitude.toFixed(4)}, Lng: {formData.longitude.toFixed(4)}
                    </span>
                  </div>

                  {/* Search box inside Map area */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari lokasi/jalan... (Contoh: Simpang Lima Semarang)"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#0D7377]"
                    />
                    <button
                      type="button"
                      onClick={handleAddressSearch}
                      disabled={searchingCoordinates}
                      className="px-4 py-1.5 bg-[#0B2346] hover:bg-[#123564] text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 disabled:opacity-50"
                    >
                      {searchingCoordinates ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                      <span>Cari</span>
                    </button>
                  </div>

                  <div className="border border-slate-200 rounded-2xl overflow-hidden relative" style={{ height: '300px' }}>
                    <MapContainer
                      center={mapCenter}
                      zoom={14}
                      scrollWheelZoom={true}
                      style={{ height: '100%', width: '100%', zIndex: 1 }}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker
                        position={[formData.latitude, formData.longitude]}
                        icon={customPinIcon}
                      />
                      <MapClickHandler onMapClick={handleMapClick} />
                      <RecenterMap center={mapCenter} />
                    </MapContainer>
                    {reverseGeocoding && (
                      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 shadow text-[10px] text-slate-600 flex items-center space-x-1.5 z-20">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D7377]" />
                        <span>Mendeteksi alamat...</span>
                      </div>
                    )}
                  </div>
                  {validationErrors.location && (
                    <p className="text-[10px] text-rose-500 mt-1">{validationErrors.location}</p>
                  )}
                </div>
              </div>
            )}

            {/* METHOD: DIANTAR LANGSUNG */}
            {formData.donation_method === 'drop_off' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="bg-[#FAF8F5] border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alamat Kantor Utama</span>
                  <span className="text-xs font-semibold block leading-relaxed">
                    {depotAddress}
                  </span>
                  <span className="text-[10px] text-slate-400 block">Jam Operasional: Senin - Minggu (08:00 - 17:00)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Drop-off Date */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Tanggal Rencana Datang <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="date"
                      name="dropoff_date"
                      value={formData.dropoff_date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>

                  {/* Drop-off Time / ETA */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Estimasi Waktu Datang <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="time"
                      name="dropoff_eta"
                      value={formData.dropoff_eta}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* METHOD: OJEK ONLINE */}
            {formData.donation_method === 'ojek_online' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="bg-[#FAF8F5] border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tujuan Pengiriman Ojol</span>
                  <span className="text-xs font-semibold block leading-relaxed">
                    {depotAddress}
                  </span>
                  <span className="text-[10px] text-slate-500 block font-medium">Nomor Penerima: {depotPhone}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Sender Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Nama Pengirim Ojol <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      name="delivery_sender_name"
                      value={formData.delivery_sender_name}
                      placeholder="Contoh: Driver Gojek / Grab"
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>

                  {/* Delivery ETA */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Estimasi Jam Kirim <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="datetime-local"
                      name="delivery_eta"
                      value={formData.delivery_eta}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* METHOD: EKSPEDISI */}
            {formData.donation_method === 'ekspedisi' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="bg-[#FAF8F5] border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alamat Penerima Paket</span>
                  <span className="text-xs font-semibold block leading-relaxed">
                    {depotAddress}
                  </span>
                  <span className="text-[10px] text-slate-500 block font-medium">Kontak Penerima: {depotPhone}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Expedition Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Nama Ekspedisi Cargo <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      name="expedition_name"
                      value={formData.expedition_name}
                      placeholder="Contoh: JNE / J&T / Sicepat / POS"
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>

                  {/* Tracking Number */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Nomor Resi Pengiriman <span className="text-slate-400 lowercase">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      name="tracking_number"
                      value={formData.tracking_number}
                      placeholder="Contoh: JP812345678"
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0D7377]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP CONTROLS */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          {/* Back button */}
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
            >
              Kembali
            </button>
          ) : (
            <div />
          )}

          {/* Forward or Submit button */}
          {currentStep < 3 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold rounded-xl bg-[#0D7377] hover:bg-[#0b6366] text-white transition-all duration-200 group"
            >
              Lanjutkan
              <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold rounded-xl bg-[#0D7377] hover:bg-[#0b6366] text-white transition-all duration-200 shadow-md shadow-[#0D7377]/10 disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span>Mengirim Donasi...</span>
                </>
              ) : (
                <span>Kirim Donasi</span>
              )}
            </button>
          )}
        </div>

      </form>
    </div>
  );
};

export default PublicDonationForm;
