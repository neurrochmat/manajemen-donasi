import React, { useState, useEffect } from 'react';
import { 
  fetchReportSummary, 
  downloadReportExcel, 
  downloadReportPdf 
} from '../../api/reports';
import { 
  BarChart3, 
  Calendar, 
  FileSpreadsheet, 
  FileText, 
  Loader2, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Inbox,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const Reports = () => {
  // Default to last 30 days
  const todayStr = new Date().toISOString().split('T')[0];
  const lastMonth = new Date();
  lastMonth.setDate(lastMonth.getDate() - 30);
  const lastMonthStr = lastMonth.toISOString().split('T')[0];

  const [dateFrom, setDateFrom] = useState(lastMonthStr);
  const [dateTo, setDateTo] = useState(todayStr);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [excelLoading, setExcelLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const loadSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchReportSummary({
        date_from: dateFrom,
        date_to: dateTo
      });
      if (response.success && response.data) {
        setSummary(response.data);
      }
    } catch (err) {
      setError('Gagal memuat ringkasan laporan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dateFrom && dateTo) {
      loadSummary();
    }
  }, [dateFrom, dateTo]);

  const handleDownloadExcel = async () => {
    setExcelLoading(true);
    try {
      const blob = await downloadReportExcel({ date_from: dateFrom, date_to: dateTo });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan_donasi_${dateFrom}_to_${dateTo}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert('Gagal mengunduh berkas Excel.');
    } finally {
      setExcelLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const blob = await downloadReportPdf({ date_from: dateFrom, date_to: dateTo });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan_donasi_${dateFrom}_to_${dateTo}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert('Gagal mengunduh cetakan PDF.');
    } finally {
      setPdfLoading(false);
    }
  };

  const formatMethodLabel = (method) => {
    switch (method) {
      case 'diantar_langsung':
        return '📦 Diantar Langsung';
      case 'ojek_online':
        return '🛵 Ojek Online';
      case 'ekspedisi':
        return '🚚 Ekspedisi';
      case 'pickup':
        return '🏃 Layanan Penjemputan (Pickup)';
      default:
        return method;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Export Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Laporan Operasional</h1>
          <p className="text-sm text-slate-500 mt-1">Pantau performa agregat pengumpulan donasi harian dan mingguan.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleDownloadExcel}
            disabled={excelLoading || loading}
            className="px-3.5 py-2 border border-[#D1D5DB] hover:bg-slate-50 disabled:opacity-50 text-[#1F2937] font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-all active:scale-[0.98]"
          >
            {excelLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />}
            <span>Export Excel</span>
          </button>
          
          <button
            onClick={handleDownloadPdf}
            disabled={pdfLoading || loading}
            className="px-3.5 py-2 bg-[#0B2346] hover:bg-[#123564] disabled:opacity-50 text-white font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-all active:scale-[0.98]"
          >
            {pdfLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            <span>Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center space-x-2 text-slate-500 font-semibold text-xs uppercase tracking-wider">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Rentang Periode:</span>
          </div>

          <div className="flex items-center space-x-3 flex-1">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#D1D5DB] bg-[#FBFCFE] text-xs text-slate-700 outline-none focus:border-[#245C99] flex-1 sm:flex-initial"
            />
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#D1D5DB] bg-[#FBFCFE] text-xs text-slate-700 outline-none focus:border-[#245C99] flex-1 sm:flex-initial"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <Loader2 className="w-8 h-8 text-[#0B2346] animate-spin" />
          <span className="text-slate-500 text-sm">Memuat analisis laporan...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      ) : !summary ? null : (
        <div className="space-y-6">
          
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Total Masuk */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Inbox className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Permintaan Masuk</p>
                <h3 className="text-lg font-bold text-slate-800 mt-0.5">{summary.total_masuk}</h3>
              </div>
            </div>

            {/* Selesai */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Donasi Selesai</p>
                <h3 className="text-lg font-bold text-slate-800 mt-0.5">{summary.total_selesai}</h3>
              </div>
            </div>

            {/* Gagal */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Donasi Gagal</p>
                <h3 className="text-lg font-bold text-slate-800 mt-0.5">{summary.total_gagal}</h3>
              </div>
            </div>

            {/* Success rate */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rasio Sukses</p>
                <h3 className="text-lg font-bold text-slate-800 mt-0.5">{summary.rasio_sukses}%</h3>
              </div>
            </div>

          </div>

          {/* Aggregations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Table: Kategori Barang */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-[#EEF2F7] pb-3">
                Rekap Kuantitas Jenis Barang
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[9px] tracking-wider">
                      <th className="p-3">Kategori Barang</th>
                      <th className="p-3 text-right">Total Qty (Unit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {summary.rekap_barang.map((b, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-700 capitalize">{b.item_category.replace('_', ' ')}</td>
                        <td className="p-3 text-right font-bold text-[#0B2346]">{b.total_qty} unit</td>
                      </tr>
                    ))}
                    {summary.rekap_barang.length === 0 && (
                      <tr>
                        <td colspan="2" className="p-6 text-center text-slate-400 italic">Tidak ada data.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table: Kinerja Driver */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-[#EEF2F7] pb-3">
                Kinerja Penjemputan Driver
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[9px] tracking-wider">
                      <th className="p-3">Nama Driver</th>
                      <th className="p-3 text-center">Total Stops</th>
                      <th className="p-3 text-center">Selesai</th>
                      <th className="p-3 text-center">Gagal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {summary.rekap_driver.map((d, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-700">{d.driver_name}</td>
                        <td className="p-3 text-center text-slate-600 font-bold">{d.total_stops}</td>
                        <td className="p-3 text-center text-emerald-600 font-bold">{d.total_selesai}</td>
                        <td className="p-3 text-center text-rose-600 font-bold">{d.total_gagal}</td>
                      </tr>
                    ))}
                    {summary.rekap_driver.length === 0 && (
                      <tr>
                        <td colspan="4" className="p-6 text-center text-slate-400 italic">Tidak ada rute pickup selesai untuk periode ini.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table: Metode Donasi */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-[#EEF2F7] pb-3">
                Distribusi Metode Donasi
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[9px] tracking-wider">
                      <th className="p-3">Metode Donasi</th>
                      <th className="p-3 text-right">Jumlah Request</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {Object.entries(summary.rekap_metode).map(([method, count], idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-700">{formatMethodLabel(method)}</td>
                        <td className="p-3 text-right font-bold text-[#0B2346]">{count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table: Sumber Informasi */}
            <div className="bg-white border border-[#EEF2F7] rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-[#EEF2F7] pb-3">
                Distribusi Sumber Informasi
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FBFCFE] border-b border-[#EEF2F7] text-slate-500 font-semibold uppercase text-[9px] tracking-wider">
                      <th className="p-3">Sumber Informasi</th>
                      <th className="p-3 text-right">Jumlah Donatur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {summary.rekap_sumber.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-700 capitalize">{s.source_information}</td>
                        <td className="p-3 text-right font-bold text-[#0B2346]">{s.total}</td>
                      </tr>
                    ))}
                    {summary.rekap_sumber.length === 0 && (
                      <tr>
                        <td colspan="2" className="p-6 text-center text-slate-400 italic">Tidak ada data.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Reports;
