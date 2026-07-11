import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { fetchVehicles } from '../../api/vehicles';
import { fetchDrivers } from '../../api/drivers';
import { fetchAdminDonations } from '../../api/donations';
import { generatePickupRoute } from '../../api/routes';
import { fetchSettings } from '../../api/settings';
import { 
  ArrowLeft, 
  Map, 
  Truck, 
  User, 
  Calendar, 
  Loader2, 
  AlertTriangle,
  Check,
  Play,
  Info
} from 'lucide-react';

// Fix Leaflet marker icon asset issue
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Custom numbered pin icon for route stops
const createNumberedIcon = (number, color) => {
  return L.divIcon({
    className: 'custom-numbered-marker',
    html: `<div style="
      background: ${color};
      color: white;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      border: 2px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      font-family: 'Inter', system-ui, sans-serif;
    ">${number}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
};

// Special icon for depot
const kantorIcon = L.divIcon({
  className: 'custom-kantor-marker',
  html: `<div style="
    background: #0B2346;
    color: white;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    font-weight: 700;
    border: 2px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    font-family: 'Inter', system-ui, sans-serif;
  ">🏢</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

// Helper component to auto-fit map bounds
const FitBounds = ({ bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      const leafletBounds = L.latLngBounds(bounds);
      map.fitBounds(leafletBounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [bounds, map]);
  return null;
};

const GenerateRoute = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [depotCoords, setDepotCoords] = useState([-6.99, 110.42]);
  
  const [loading, setLoading] = useState(true);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [routeDate, setRouteDate] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [driverUserId, setDriverUserId] = useState('');
  const [useBackupDate, setUseBackupDate] = useState(false);
  const [selectedRequestIds, setSelectedRequestIds] = useState([]);

  // Calculate coordinates and routing for selected stops
  const routePreview = useMemo(() => {
    if (selectedRequestIds.length === 0) return { coords: [], stops: [], bounds: [] };
    
    const depotLat = depotCoords[0];
    const depotLng = depotCoords[1];
    const depot = { latitude: depotLat, longitude: depotLng };

    const selectedCandidates = candidates.filter(c => selectedRequestIds.includes(c.id));
    
    // Nearest Neighbor sort starting from depot
    const sorted = [];
    let current = depot;
    const unvisited = [...selectedCandidates];

    while (unvisited.length > 0) {
      let nearestIndex = 0;
      let minDistance = Infinity;

      for (let i = 0; i < unvisited.length; i++) {
        const candidate = unvisited[i];
        const dx = parseFloat(candidate.latitude) - current.latitude;
        const dy = parseFloat(candidate.longitude) - current.longitude;
        const dist = dx * dx + dy * dy;
        
        if (dist < minDistance) {
          minDistance = dist;
          nearestIndex = i;
        }
      }

      current = unvisited[nearestIndex];
      sorted.push({
        ...current,
        latitude: parseFloat(current.latitude),
        longitude: parseFloat(current.longitude)
      });
      unvisited.splice(nearestIndex, 1);
    }

    const coords = [
      [depotLat, depotLng],
      ...sorted.map(s => [s.latitude, s.longitude]),
      [depotLat, depotLng]
    ];

    const bounds = [[depotLat, depotLng], ...sorted.map(s => [s.latitude, s.longitude])];

    return { coords, stops: sorted, bounds };
  }, [selectedRequestIds, candidates, depotCoords]);

  useEffect(() => {
    const loadFormOptions = async () => {
      setLoading(true);
      setError('');
      try {
        const vRes = await fetchVehicles();
        const dRes = await fetchDrivers();
        const sRes = await fetchSettings();
        
        // Filter only active vehicles and active drivers
        setVehicles((vRes.data || []).filter(v => v.status === 'aktif'));
        setDrivers((dRes.data || []).filter(d => d.is_active));

        if (sRes.success && sRes.data) {
          const lat = parseFloat(sRes.data.depot_latitude);
          const lng = parseFloat(sRes.data.depot_longitude);
          if (!isNaN(lat) && !isNaN(lng)) {
            setDepotCoords([lat, lng]);
          }
        }
      } catch (err) {
        setError('Gagal memuat opsi kendaraan atau driver.');
      } finally {
        setLoading(false);
      }
    };
    loadFormOptions();
  }, []);

  // Fetch verified candidate requests whenever routeDate or useBackupDate changes
  useEffect(() => {
    if (!routeDate) {
      setCandidates([]);
      return;
    }

    const loadCandidates = async () => {
      setCandidatesLoading(true);
      setError('');
      try {
        // Fetch all verified pickup requests
        const response = await fetchAdminDonations({
          status: 'menunggu_verifikasi', // Wait, we only route 'terverifikasi' requests!
          status: 'terverifikasi',
          donation_method: 'pickup',
          per_page: 100 // Load all of them to filter client-side
        });

        if (response.success && response.data && response.data.items) {
          const allVerified = response.data.items;
          
          // Filter client-side by date matching
          const filtered = allVerified.filter(req => {
            // Check if coordinates exist
            if (req.latitude === null || req.longitude === null) {
              return false;
            }

            const prefDate = req.pickup_date_preferred;
            const backDate = req.pickup_backup_date;
            
            if (useBackupDate) {
              return prefDate === routeDate || backDate === routeDate;
            }
            return prefDate === routeDate;
          });

          setCandidates(filtered);
          setSelectedRequestIds([]); // reset selection
        }
      } catch (err) {
        setError('Gagal memuat kandidat donatur.');
      } finally {
        setCandidatesLoading(false);
      }
    };
    loadCandidates();
  }, [routeDate, useBackupDate]);

  const handleCheckboxChange = (id) => {
    setSelectedRequestIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedRequestIds.length === candidates.length) {
      setSelectedRequestIds([]);
    } else {
      setSelectedRequestIds(candidates.map(c => c.id));
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!routeDate || !vehicleId) return;
    if (submitLoading) return;

    setSubmitLoading(true);
    setError('');
    setSuccessMsg('');

    const payload = {
      route_date: routeDate,
      vehicle_id: parseInt(vehicleId, 10),
      driver_user_id: driverUserId ? parseInt(driverUserId, 10) : null,
      use_backup_date: useBackupDate,
      request_ids: selectedRequestIds.length > 0 ? selectedRequestIds : null
    };

    try {
      const response = await generatePickupRoute(payload);
      if (response.success) {
        setSuccessMsg('Rute pickup berhasil dibuat.');
        setTimeout(() => {
          navigate(`/admin/pickup-routes/${response.data.id}`);
        }, 1500);
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Gagal membuat rute pickup.');
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  const calculateTotalPointsOfSelected = () => {
    let total = 0;
    candidates.forEach(c => {
      if (selectedRequestIds.includes(c.id)) {
        total += c.items ? c.items.reduce((sum, item) => sum + item.capacity_points, 0) : 0;
      }
    });
    return total;
  };

  const getVehicleCapacity = () => {
    const v = vehicles.find(item => item.id === parseInt(vehicleId, 10));
    return v ? v.capacity_points : 0;
  };

  const getRequestPoints = (req) => {
    return req.items ? req.items.reduce((sum, item) => sum + item.capacity_points, 0) : 0;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
        <span className="text-slate-500 text-sm">Memuat pengaturan halaman...</span>
      </div>
    );
  }

  const capacityPointsSelected = calculateTotalPointsOfSelected();
  const maxCapacity = getVehicleCapacity();
  const isOverCapacity = vehicleId && capacityPointsSelected > maxCapacity;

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
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Buat Rute Baru</h1>
          <p className="text-sm text-slate-500 mt-1">Buat jadwal rute pickup otomatis atau kustom manual.</p>
        </div>
      </div>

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

      <form onSubmit={handleGenerate} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 1 Column: Config Form */}
        <div className="space-y-6">
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3">Konfigurasi Rute</h2>
            
            {/* Route Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Tanggal Rute
              </label>
              <input
                type="date"
                value={routeDate}
                onChange={(e) => setRouteDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
              />
            </div>

            {/* Vehicle */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-slate-400" /> Pilih Kendaraan (Aktif)
              </label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
              >
                <option value="">Pilih Kendaraan...</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.vehicle_name} ({v.plate_number}) - Kapasitas {v.capacity_points} pt
                  </option>
                ))}
              </select>
            </div>

            {/* Driver */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" /> Pilih Driver (Aktif - Opsional)
              </label>
              <select
                value={driverUserId}
                onChange={(e) => setDriverUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
              >
                <option value="">Pilih Driver...</option>
                {drivers.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.email})</option>
                ))}
              </select>
            </div>

            {/* Backup Date Checkbox */}
            <div className="pt-2">
              <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useBackupDate}
                  onChange={(e) => setUseBackupDate(e.target.checked)}
                  className="rounded text-[#0B2346] focus:ring-[#0B2346]"
                />
                <span className="font-medium text-xs text-slate-600">Gunakan Tanggal Cadangan Donatur</span>
              </label>
            </div>

            {/* Capacity Snapshot Indicator */}
            {vehicleId && (
              <div className={`p-4 rounded-xl border ${isOverCapacity ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-50 border-slate-200 text-slate-700'} text-xs space-y-1.5`}>
                <div className="font-bold flex items-center gap-1">
                  <Info className="w-4 h-4 shrink-0" /> Ringkasan Muatan Rute
                </div>
                <p>Armada Kapasitas: <strong>{maxCapacity} pt</strong></p>
                <p>Tercentang Manual: <strong className={isOverCapacity ? 'text-red-600 font-extrabold' : 'text-slate-800'}>{capacityPointsSelected} pt</strong></p>
                {isOverCapacity && (
                  <p className="font-bold text-red-600 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Melebihi kapasitas muatan kendaraan!</span>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitLoading || !routeDate || !vehicleId || isOverCapacity}
              className="w-full py-2.5 bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 disabled:opacity-50 transition-all"
            >
              {submitLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>Generate & Jadwalkan Rute</span>
            </button>
          </div>
        </div>

        {/* Right 2 Columns: Map Preview & Candidate Requests Selection */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Map Preview Card */}
          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#1F2937] border-b border-[#EEF2F7] pb-3 flex items-center gap-1.5">
              <Map className="w-5 h-5 text-[#0B2346]" /> Preview Rute Penjemputan di Peta
            </h2>
            {selectedRequestIds.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[260px] bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs p-6 text-center">
                <Map className="w-8 h-8 text-slate-300 mb-2" />
                <p className="font-semibold text-slate-500">Peta Belum Tersedia</p>
                <p className="mt-0.5 max-w-[280px]">Pilih tanggal rute lalu centang minimal 1 kandidat permintaan donasi di bawah untuk mempratinjau jalur penjemputan.</p>
              </div>
            ) : (
              <div className="h-[320px] rounded-xl overflow-hidden border border-slate-200 shadow-sm relative" style={{ zIndex: 1 }}>
                <MapContainer
                  center={depotCoords}
                  zoom={12}
                  scrollWheelZoom={true}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <FitBounds bounds={routePreview.bounds} />
                  
                  {/* Polyline route line */}
                  <Polyline
                    positions={routePreview.coords}
                    pathOptions={{
                      color: '#245C99',
                      weight: 3,
                      opacity: 0.8,
                      dashArray: '8, 6'
                    }}
                  />

                  {/* Depot Marker */}
                  <Marker position={depotCoords} icon={kantorIcon}>
                    <Popup>
                      <div className="text-xs">
                        <p className="font-bold text-[#0B2346]">Depot Donasi (Mulai/Selesai)</p>
                      </div>
                    </Popup>
                  </Marker>

                  {/* Numbered Stops Markers */}
                  {routePreview.stops.map((stop, idx) => (
                    <Marker
                      key={stop.id}
                      position={[stop.latitude, stop.longitude]}
                      icon={createNumberedIcon(idx + 1, '#10b981')}
                    >
                      <Popup>
                        <div className="text-xs space-y-1">
                          <p className="font-bold text-[#0B2346]">{stop.request_code}</p>
                          <p className="font-semibold text-slate-800">{stop.donor_name}</p>
                          <p className="text-slate-500 leading-normal">{stop.address_text}</p>
                          <p className="text-[10px] text-emerald-600 font-bold">Urutan Stop ke-{idx + 1}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#EEF2F7] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <h2 className="text-sm font-bold text-[#1F2937]">Kandidat Request Tersedia ({candidates.length})</h2>
              {candidates.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs font-semibold text-[#0B2346] hover:underline"
                >
                  {selectedRequestIds.length === candidates.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
              )}
            </div>

            {candidatesLoading ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-3">
                <Loader2 className="w-6 h-6 text-[#0B2346] animate-spin" />
                <span className="text-xs text-slate-500">Mencari kandidat request pickup...</span>
              </div>
            ) : !routeDate ? (
              <p className="text-xs text-slate-400 italic text-center py-12">Pilih tanggal rute terlebih dahulu di samping.</p>
            ) : candidates.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <p className="font-semibold text-sm">Tidak Ada Kandidat Tersedia</p>
                <p className="text-xs text-slate-400 mt-0.5">Seluruh request pada tanggal ini sudah dijadwalkan, koordinat kosong, atau tidak berstatus terverifikasi.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {candidates.map(c => {
                  const points = getRequestPoints(c);
                  const isChecked = selectedRequestIds.includes(c.id);

                  return (
                    <label 
                      key={c.id} 
                      className={`flex items-start p-4 rounded-xl border transition-all cursor-pointer ${
                        isChecked 
                          ? 'bg-[#F7F9FC] border-[#0B2346] shadow-sm' 
                          : 'bg-[#FBFCFE] border-[#EEF2F7] hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleCheckboxChange(c.id)}
                        className="mt-1 rounded text-[#0B2346] focus:ring-[#0B2346] mr-4"
                      />
                      
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-[#0B2346] tracking-tight">{c.request_code}</span>
                          <span className="font-bold text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                            {points} pt
                          </span>
                        </div>

                        <div className="text-xs font-semibold text-slate-800">{c.donor_name}</div>
                        <div className="text-xs text-slate-500">{c.address_text}</div>

                        <div className="flex items-center space-x-3 text-[10px] text-slate-400 font-medium">
                          <span>Preferred: {c.pickup_date_preferred}</span>
                          {c.pickup_backup_date && <span>Backup: {c.pickup_backup_date}</span>}
                          {c.time_window && <span className="capitalize">Slot: {c.time_window}</span>}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default GenerateRoute;
