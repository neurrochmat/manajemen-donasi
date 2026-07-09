import React, { useState, useEffect } from 'react';
import { 
  fetchVehicles, 
  createVehicle, 
  updateVehicle, 
  deleteVehicle 
} from '../../api/vehicles';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Truck, 
  Loader2, 
  AlertTriangle,
  X,
  Check
} from 'lucide-react';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Form Fields
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleName, setVehicleName] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [capacityPoints, setCapacityPoints] = useState(60);
  const [status, setStatus] = useState('aktif');
  const [notes, setNotes] = useState('');

  const loadVehicles = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchVehicles();
      if (response.success && response.data) {
        setVehicles(response.data);
      }
    } catch (err) {
      setError('Gagal memuat daftar kendaraan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const openAddModal = () => {
    setEditingVehicle(null);
    setPlateNumber('');
    setVehicleName('');
    setVehicleType('mobil_pickup');
    setCapacityPoints(60);
    setStatus('aktif');
    setNotes('');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (vehicle) => {
    setEditingVehicle(vehicle);
    setPlateNumber(vehicle.plate_number);
    setVehicleName(vehicle.vehicle_name);
    setVehicleType(vehicle.vehicle_type);
    setCapacityPoints(vehicle.capacity_points);
    setStatus(vehicle.status);
    setNotes(vehicle.notes || '');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (modalLoading) return;
    setModalLoading(true);
    setFormErrors({});
    setSuccessMsg('');

    const payload = {
      plate_number: plateNumber,
      vehicle_name: vehicleName,
      vehicle_type: vehicleType,
      capacity_points: parseInt(capacityPoints, 10),
      status,
      notes: notes || null
    };

    try {
      let response;
      if (editingVehicle) {
        response = await updateVehicle(editingVehicle.id, payload);
      } else {
        response = await createVehicle(payload);
      }

      if (response.success) {
        setSuccessMsg(editingVehicle ? 'Kendaraan berhasil diperbarui.' : 'Kendaraan berhasil ditambahkan.');
        setIsModalOpen(false);
        loadVehicles();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        setError('Gagal menyimpan data kendaraan.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus kendaraan ini?')) return;
    
    setError('');
    setSuccessMsg('');
    try {
      const response = await deleteVehicle(id);
      if (response.success) {
        setSuccessMsg('Kendaraan berhasil dihapus.');
        loadVehicles();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError('Gagal menghapus kendaraan.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Armada Kendaraan</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola data kendaraan operasional penjemputan barang donasi.</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 bg-[#0B2346] hover:bg-[#123564] text-white font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kendaraan</span>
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
            <span className="text-slate-500 text-sm">Memuat data kendaraan...</span>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <p className="text-lg font-semibold">Belum Ada Kendaraan</p>
            <p className="text-sm mt-1 text-slate-400">Silakan tambahkan kendaraan baru untuk memulai operasional penjemputan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4 pl-6">Nomor Polisi (Plat)</th>
                  <th className="p-4">Nama Kendaraan</th>
                  <th className="p-4">Tipe Kendaraan</th>
                  <th className="p-4 text-center">Kapasitas Poin</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4">Catatan</th>
                  <th className="p-4 text-center pr-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-[#F7F9FC]/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[#0B2346] uppercase">
                      {v.plate_number}
                    </td>
                    <td className="p-4 text-slate-800 font-medium">{v.vehicle_name}</td>
                    <td className="p-4 text-slate-500 capitalize">
                      {v.vehicle_type.replace('_', ' ')}
                    </td>
                    <td className="p-4 text-center text-[#0b2346] font-bold">
                      {v.capacity_points} pt
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${
                        v.status === 'aktif' 
                          ? 'bg-[#DDF8EC] border-[#17B26A]/30 text-[#0F8A5F]' 
                          : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 text-xs max-w-xs truncate">
                      {v.notes || '-'}
                    </td>
                    <td className="p-4 text-center pr-6 flex items-center justify-center space-x-2">
                      <button
                        onClick={() => openEditModal(v)}
                        className="p-1.5 rounded-lg border border-[#D1D5DB] text-slate-600 hover:bg-[#0B2346] hover:text-white transition-all"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(v.id)}
                        className="p-1.5 rounded-lg border border-[#D1D5DB] text-[#E5484D] hover:bg-[#E5484D] hover:text-white transition-all"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
          <div className="bg-white border border-[#EEF2F7] rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EEF2F7] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1F2937]">
                {editingVehicle ? 'Edit Kendaraan' : 'Tambah Kendaraan Baru'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Plat Nomor */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Nomor Polisi (Plat)
                  </label>
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    required
                    placeholder="Contoh: H 1234 AB"
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 uppercase focus:border-[#245C99] outline-none"
                  />
                  {formErrors.plate_number && (
                    <span className="text-xs text-rose-600 mt-1 block">{formErrors.plate_number[0]}</span>
                  )}
                </div>

                {/* Nama Kendaraan */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Nama Kendaraan
                  </label>
                  <input
                    type="text"
                    value={vehicleName}
                    onChange={(e) => setVehicleName(e.target.value)}
                    required
                    placeholder="Contoh: Grand Max PickUp"
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                  />
                  {formErrors.vehicle_name && (
                    <span className="text-xs text-rose-600 mt-1 block">{formErrors.vehicle_name[0]}</span>
                  )}
                </div>

                {/* Tipe Kendaraan */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Tipe Kendaraan
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                  >
                    <option value="mobil_pickup">Mobil Pickup</option>
                    <option value="mobil_box">Mobil Box</option>
                    <option value="motor_box">Motor Roda Tiga / Box</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                  {formErrors.vehicle_type && (
                    <span className="text-xs text-rose-600 mt-1 block">{formErrors.vehicle_type[0]}</span>
                  )}
                </div>

                {/* Kapasitas Poin */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Kapasitas Poin (Min 1)
                  </label>
                  <input
                    type="number"
                    value={capacityPoints}
                    onChange={(e) => setCapacityPoints(e.target.value)}
                    required
                    min="1"
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                  />
                  {formErrors.capacity_points && (
                    <span className="text-xs text-rose-600 mt-1 block">{formErrors.capacity_points[0]}</span>
                  )}
                </div>

                {/* Status */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Status Keaktifan Armada
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="aktif"
                        checked={status === 'aktif'}
                        onChange={() => setStatus('aktif')}
                        className="text-[#0B2346] focus:ring-[#0B2346]"
                      />
                      <span>Aktif (Dapat Ditugaskan)</span>
                    </label>
                    <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="nonaktif"
                        checked={status === 'nonaktif'}
                        onChange={() => setStatus('nonaktif')}
                        className="text-[#0B2346] focus:ring-[#0B2346]"
                      />
                      <span>Nonaktif (Dalam Perbaikan/Libur)</span>
                    </label>
                  </div>
                </div>

                {/* Catatan */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Catatan Deskripsi (Opsional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Keterangan tambahan kendaraan..."
                    rows="3"
                    className="w-full px-3 py-2 rounded-xl bg-[#FBFCFE] border border-[#D1D5DB] text-sm text-slate-700 focus:border-[#245C99] outline-none"
                  />
                  {formErrors.notes && (
                    <span className="text-xs text-rose-600 mt-1 block">{formErrors.notes[0]}</span>
                  )}
                </div>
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
                  <span>Simpan Kendaraan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
