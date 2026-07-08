import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDriverTasks } from '../../api/driver';
import { 
  Truck, 
  MapPin, 
  Loader2, 
  AlertTriangle,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

const Tasks = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchDriverTasks();
      if (response.success && response.data) {
        setTasks(response.data);
      }
    } catch (err) {
      setError('Gagal memuat tugas penjemputan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'dijadwalkan':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'dalam_perjalanan':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Daftar Tugas Pickup</h1>
          <p className="text-xs text-slate-500">Rute penjemputan aktif yang ditugaskan kepada Anda.</p>
        </div>
        <button
          onClick={loadTasks}
          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-all"
          title="Segarkan data"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <Loader2 className="w-6 h-6 text-[#0B2346] animate-spin" />
          <span className="text-xs text-slate-500">Memuat tugas...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white border border-[#EEF2F7] rounded-2xl p-8 text-center text-slate-500 shadow-sm">
          <p className="font-semibold text-sm">Tidak Ada Tugas Aktif</p>
          <p className="text-xs text-slate-400 mt-1">Saat ini belum ada jadwal rute pickup yang siap dikerjakan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => (
            <div
              key={task.id}
              onClick={() => navigate(`/driver/tasks/${task.id}`)}
              className="bg-white border border-[#EEF2F7] rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="space-y-2 flex-1 min-w-0 pr-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-bold text-sm text-[#0B2346]">{task.route_code}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(task.status)}`}>
                    {task.status}
                  </span>
                </div>

                <div className="text-xs text-slate-600 font-medium">
                  Tanggal: {formatDate(task.route_date)}
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{task.vehicle?.vehicle_name || 'Suzuki Carry'} ({task.vehicle?.plate_number})</span>
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{task.total_stops} Titik Penjemputan</span>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;
