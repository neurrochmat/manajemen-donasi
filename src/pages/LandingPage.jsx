import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  CheckCircle, 
  MapPin, 
  Truck, 
  Clock, 
  ShieldCheck, 
  Smartphone, 
  ChevronRight, 
  Upload, 
  ArrowDownCircle,
  AlertCircle
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="bg-[#FAF8F5] text-slate-800 font-inter">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pb-24 lg:pt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 max-w-2xl">
              <div className="inline-flex items-center space-x-2 bg-[#0D7377]/10 text-[#0D7377] px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D7377] animate-ping" />
                <span>Layanan Publik Aktif</span>
              </div>
              
              <h1 className="font-jakarta font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0B2346] tracking-tight leading-[1.15]">
                Barang tidak terpakai? <br />
                <span className="text-[#0D7377]">Salurkan langsung</span> untuk yang membutuhkan.
              </h1>
              
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                Bantu ringankan beban sesama dengan mendonasikan pakaian layak, peralatan rumah tangga, buku, atau barang lainnya. Kami mencatat, menjadwalkan, dan menjemput donasi Anda secara terorganisir.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  to="/donasi"
                  className="inline-flex items-center justify-center px-6 py-3.5 text-base font-bold rounded-xl bg-[#0D7377] hover:bg-[#0b6366] text-white transition-all duration-200 shadow-md shadow-[#0D7377]/10 hover:shadow-lg active:scale-[0.98] group"
                >
                  Donasikan Barang Sekarang
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#cara-kerja"
                  className="inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-all duration-200"
                >
                  <ArrowDownCircle className="w-5 h-5 mr-2 text-slate-500" />
                  Lihat Cara Kerja
                </a>
              </div>

              {/* Status Alert Muted */}
              <div className="flex items-center space-x-3 text-xs text-slate-500 bg-slate-100/80 border border-slate-200/60 rounded-xl p-3.5 max-w-lg">
                <AlertCircle className="w-4.5 h-4.5 text-[#0D7377] shrink-0" />
                <span>Setiap permintaan donasi akan diverifikasi manual oleh Admin sebelum proses pengiriman/penjemputan.</span>
              </div>
            </div>

            {/* Right Visual (Inline SVG Illustration) */}
            <div className="hidden lg:block lg:col-span-5 relative mt-12 lg:mt-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#FAF8F5] via-transparent to-transparent z-10 pointer-events-none" />
              <div className="relative mx-auto w-full max-w-[400px] h-[400px] flex items-center justify-center bg-white border border-slate-200/80 rounded-3xl shadow-lg shadow-slate-100 p-8">
                {/* SVG Illustration: A box with goods and hands */}
                <svg viewBox="0 0 200 200" className="w-full h-full text-[#0B2346]" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Decorative background circle */}
                  <circle cx="100" cy="100" r="80" fill="#FAF8F5" />
                  <circle cx="100" cy="100" r="60" fill="#FAF8F5" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
                  
                  {/* Donation Box */}
                  <path d="M50 85L100 65L150 85L100 105L50 85Z" fill="#FFF2CC" stroke="#D1D5DB" strokeWidth="2" />
                  <path d="M50 85V135L100 158V105L50 85Z" fill="#FEEFC3" stroke="#D1D5DB" strokeWidth="2" />
                  <path d="M100 105V158L150 135V85L100 105Z" fill="#FDDF93" stroke="#D1D5DB" strokeWidth="2" />
                  
                  {/* Box Open Flaps */}
                  <path d="M50 85L80 60" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" />
                  <path d="M150 85L120 60" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" />
                  <path d="M100 65L100 45" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" />

                  {/* Items peaking from box (simplified shapes) */}
                  {/* Book */}
                  <path d="M75 75V60H90V75H75Z" fill="#2F73B8" />
                  <path d="M78 60H87" stroke="white" strokeWidth="1" />
                  
                  {/* Shirt */}
                  <path d="M105 55L125 63L120 75L100 67L105 55Z" fill="#0D7377" />
                  <path d="M110 57L116 67" stroke="white" strokeWidth="1" />

                  {/* Heart Float */}
                  <path d="M100 38C100 38 97 32 92 32C87 32 84 36 84 41C84 49 100 58 100 58C100 58 116 49 116 41C116 36 113 32 108 32C103 32 100 38 100 38Z" fill="#E5484D" />

                  {/* Receiving hands (outline style) */}
                  <path d="M30 145C35 142 45 138 52 139C59 140 68 147 75 144C80 142 85 130 85 130" stroke="#0D7377" strokeWidth="2" strokeLinecap="round" />
                  <path d="M170 145C165 142 155 138 148 139C141 140 132 147 125 144C120 142 115 130 115 130" stroke="#0D7377" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Section Manfaat Utama */}
      <section className="bg-white py-20 border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Big Text */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-[#0D7377] text-sm font-semibold uppercase tracking-wider">
                Mengapa Memilih Kami?
              </h2>
              <p className="font-jakarta font-bold text-2xl sm:text-3xl text-[#0B2346] tracking-tight leading-tight">
                Donasi barang berharga Anda dengan proses yang terstruktur dan aman.
              </p>
              <p className="text-slate-600 text-sm leading-relaxed">
                Kami memahami bahwa mendonasikan barang sering kali terkendala waktu, jarak, dan keraguan tentang penyalurannya. Sistem kami dirancang khusus untuk memastikan setiap barang terdata dengan benar.
              </p>
            </div>

            {/* Right List of Benefits */}
            <div className="lg:col-span-7 mt-10 lg:mt-0 space-y-8">
              {/* Benefit 1 */}
              <div className="flex space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-slate-200/60 flex items-center justify-center text-[#0D7377] shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Penjadwalan Fleksibel & Tepat Waktu
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Khusus untuk layanan penjemputan (*pickup*), Anda dapat menentukan hari utama, rentang waktu (pagi/siang/sore), serta menyediakan satu hari cadangan (*backup date*) jika terjadi kendala.
                  </p>
                </div>
              </div>

              {/* Benefit 2 */}
              <div className="flex space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-slate-200/60 flex items-center justify-center text-[#0D7377] shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Transparan & Terverifikasi
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Semua donasi diverifikasi oleh Admin. Anda akan menerima notifikasi konfirmasi langsung ke nomor WhatsApp Anda dari sistem kami ketika permohonan donasi disetujui.
                  </p>
                </div>
              </div>

              {/* Benefit 3 */}
              <div className="flex space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-slate-200/60 flex items-center justify-center text-[#0D7377] shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Berbagai Pilihan Pengiriman
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Sesuaikan kenyamanan Anda: gunakan kurir online (Ojol), ekspedisi nasional (JNE/J&T), diantar langsung ke depot kami, atau manfaatkan kurir armada khusus penjemputan dari kami.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Section Cara Kerja */}
      <section id="cara-kerja" className="py-20 bg-[#FAF8F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <h2 className="text-[#0D7377] text-sm font-semibold uppercase tracking-wider">
              Langkah Operasional
            </h2>
            <p className="font-jakarta font-bold text-2xl sm:text-3xl text-[#0B2346] tracking-tight">
              Bagaimana Alur Donasi Berjalan?
            </p>
            <p className="text-slate-500 text-sm">
              Proses donasi barang yang jelas dari awal pengisian form hingga barang tiba di depot utama kami.
            </p>
          </div>

          {/* Vertical Timeline */}
          <div className="relative border-l border-[#0D7377]/20 ml-4 md:ml-32 space-y-12">
            {/* Step 1 */}
            <div className="relative pl-8 md:pl-10">
              {/* Dot */}
              <div className="absolute -left-[13px] top-1.5 w-6 h-6 rounded-full bg-[#FAF8F5] border-2 border-[#0D7377] flex items-center justify-center text-[10px] font-bold text-[#0D7377] z-10 shadow-sm">
                1
              </div>
              
              {/* Content */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-8">
                <div className="md:col-span-1">
                  <span className="text-xs font-bold text-[#0D7377] uppercase tracking-wider">
                    Isi Formulir
                  </span>
                </div>
                <div className="md:col-span-3 space-y-1">
                  <h4 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Lengkapi Detail Barang
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Isi nama lengkap, nomor WhatsApp aktif, alamat, pilih metode pengiriman, masukkan detail barang per item beserta foto kondisi barang untuk membantu identifikasi.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative pl-8 md:pl-10">
              {/* Dot */}
              <div className="absolute -left-[13px] top-1.5 w-6 h-6 rounded-full bg-[#FAF8F5] border-2 border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-500 z-10 shadow-sm">
                2
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-8">
                <div className="md:col-span-1">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Verifikasi Admin
                  </span>
                </div>
                <div className="md:col-span-3 space-y-1">
                  <h4 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Pengecekan Kelayakan
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Tim admin kami memeriksa permohonan donasi Anda. Setelah diverifikasi, sistem mengirim konfirmasi melalui WhatsApp yang berisi status terjadwal atau informasi pengiriman.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative pl-8 md:pl-10">
              {/* Dot */}
              <div className="absolute -left-[13px] top-1.5 w-6 h-6 rounded-full bg-[#FAF8F5] border-2 border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-500 z-10 shadow-sm">
                3
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-8">
                <div className="md:col-span-1">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Proses Pengiriman
                  </span>
                </div>
                <div className="md:col-span-3 space-y-1">
                  <h4 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Pengantaran / Penjemputan
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Barang diantar langsung, dikirim via ojol/ekspedisi, atau dijemput oleh armada logistik kami sesuai jadwal yang disetujui. Driver kami akan menghubungi Anda saat penjemputan dimulai.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="relative pl-8 md:pl-10">
              {/* Dot */}
              <div className="absolute -left-[13px] top-1.5 w-6 h-6 rounded-full bg-[#FAF8F5] border-2 border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-500 z-10 shadow-sm">
                4
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-8">
                <div className="md:col-span-1">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Selesai
                  </span>
                </div>
                <div className="md:col-span-3 space-y-1">
                  <h4 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Pencatatan Donasi Selesai
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Barang diterima di depot kami, dilakukan pencatatan status akhir, dan siap disalurkan ke lembaga atau kelompok masyarakat penerima manfaat yang terpercaya.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Section Metode Donasi */}
      <section id="metode" className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <h2 className="text-[#0D7377] text-sm font-semibold uppercase tracking-wider">
              Metode Pengiriman
            </h2>
            <p className="font-jakarta font-bold text-2xl sm:text-3xl text-[#0B2346] tracking-tight">
              4 Pilihan Cara Berdonasi
            </p>
            <p className="text-slate-500 text-sm">
              Kami mendukung berbagai metode untuk mempermudah niat baik Anda mengantar barang donasi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Method 1 */}
            <div className="border border-slate-200 rounded-2xl p-6 bg-[#FAF8F5]/50 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-[#0B2346]/5 text-[#0B2346] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Diantar Langsung
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Bawa langsung barang Anda ke alamat depot utama kami. Cocok untuk Anda yang tinggal dekat dengan depot utama kami dan ingin berkunjung langsung.
                  </p>
                </div>
              </div>
              <div className="pt-6">
                <span className="text-xs text-slate-500 font-medium">Bebas biaya pengiriman</span>
              </div>
            </div>

            {/* Method 2 */}
            <div className="border border-slate-200 rounded-2xl p-6 bg-[#FAF8F5]/50 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-[#0B2346]/5 text-[#0B2346] flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Ojek Online (Ojol)
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Kirim menggunakan layanan pengiriman instan online (GoSend/GrabExpress). Donatur memesan armada ojek secara mandiri menuju alamat depot kami.
                  </p>
                </div>
              </div>
              <div className="pt-6">
                <span className="text-xs text-slate-500 font-medium">Pilihan cepat & instan</span>
              </div>
            </div>

            {/* Method 3 */}
            <div className="border border-slate-200 rounded-2xl p-6 bg-[#FAF8F5]/50 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-[#0B2346]/5 text-[#0B2346] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                    Ekspedisi Cargo
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Kirim dari luar kota menggunakan jasa ekspedisi cargo terpercaya (JNE, J&T, Sicepat, POS). Cukup masukkan detail nama ekspedisi dan nomor resi pengiriman.
                  </p>
                </div>
              </div>
              <div className="pt-6">
                <span className="text-xs text-slate-500 font-medium">Mendukung donasi luar kota</span>
              </div>
            </div>

            {/* Method 4: Highlighted (Pickup) */}
            <div className="border-2 border-[#0D7377] rounded-2xl p-6 bg-gradient-to-b from-[#0D7377]/5 to-[#FAF8F5]/50 flex flex-col justify-between shadow-sm shadow-[#0D7377]/5">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-[#0D7377]/10 text-[#0D7377] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-jakarta font-bold text-base text-[#0B2346]">
                      Layanan Penjemputan
                    </h3>
                    <span className="text-[9px] bg-[#0D7377] text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                      Utama
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Khusus barang bervolume sedang/besar atau donasi dalam jumlah banyak, armada logistik kami siap menjemput langsung ke alamat Anda secara terjadwal.
                  </p>
                </div>
              </div>
              <div className="pt-6">
                <span className="text-xs text-[#0D7377] font-semibold">Tersedia rute penjemputan rutin</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Section Kepercayaan / Informasi Operasional */}
      <section className="py-20 bg-[#FAF8F5] border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <h2 className="text-[#0D7377] text-sm font-semibold uppercase tracking-wider">
                  Informasi Penting
                </h2>
                <h3 className="font-jakarta font-bold text-2xl sm:text-3xl text-[#0B2346] tracking-tight leading-tight">
                  Prosedur Kerja Demi Kelancaran Bersama
                </h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">
                Kami berkomitmen menjaga kepercayaan para donatur dengan pengelolaan yang profesional. Oleh karena itu, seluruh barang yang didonasikan wajib mengikuti panduan kelayakan demi efisiensi penyaluran.
              </p>
              
              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start space-x-3 text-slate-600">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Foto Barang Wajib Dilampirkan:</strong> Untuk mengestimasi berat, volume, dan kelayakan penanganan logistik.</span>
                </li>
                <li className="flex items-start space-x-3 text-slate-600">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Kapasitas Kendaraan:</strong> Kami membagi kategori barang (kecil, sedang, besar, sangat besar) untuk memetakan kapasitas muat kendaraan penjemput.</span>
                </li>
                <li className="flex items-start space-x-3 text-slate-600">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Konfirmasi Via WhatsApp:</strong> Setelah admin memverifikasi, status donasi terjadwal akan diinfokan otomatis melalui pesan WhatsApp.</span>
                </li>
              </ul>
            </div>

            {/* Right Side Visual Box */}
            <div className="lg:col-span-6 mt-12 lg:mt-0 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
              <h4 className="font-jakarta font-bold text-[#0B2346] text-lg mb-6 flex items-center">
                <ShieldCheck className="w-5 h-5 text-[#0D7377] mr-2" />
                Standar Kelayakan Barang Donasi
              </h4>
              
              <div className="space-y-6 text-sm">
                <div className="border-l-2 border-emerald-500 pl-4 space-y-1">
                  <span className="font-semibold text-emerald-700 block text-xs">Pakaian Layak Pakai</span>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Pakaian bersih, tidak sobek besar, kancing/resleting lengkap, tidak basah/lembab, dan layak didonasikan.
                  </p>
                </div>
                
                <div className="border-l-2 border-emerald-500 pl-4 space-y-1">
                  <span className="font-semibold text-emerald-700 block text-xs">Furnitur & Peralatan RT</span>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Masih utuh strukturnya (tidak patah parah), aman digunakan, tidak membahayakan penerima manfaat.
                  </p>
                </div>

                <div className="border-l-2 border-emerald-500 pl-4 space-y-1">
                  <span className="font-semibold text-emerald-700 block text-xs">Buku & Alat Tulis</span>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Buku edukasi, novel, komik anak, ensiklopedia. Halaman lengkap, tidak hancur atau terkena air parah.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Section CTA Akhir */}
      <section className="py-20 bg-[#0B2346] text-white text-center relative overflow-hidden">
        {/* Simple decorative graphic lines */}
        <div className="absolute inset-0 bg-[#0B2346]/80 z-10" />
        <div className="absolute inset-0 bg-grid-[#FAF8F5]/5 pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-20 space-y-6">
          <h2 className="font-jakarta font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-tight">
            Bagikan kebaikan melalui barang-barang yang bermanfaat.
          </h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Hanya butuh beberapa menit untuk mendaftarkan barang Anda tanpa perlu pendaftaran akun. Mari berdonasi sekarang.
          </p>
          <div className="pt-4">
            <Link
              to="/donasi"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-bold rounded-xl bg-[#0D7377] hover:bg-[#0b6366] text-white transition-all duration-200 shadow-md shadow-[#0D7377]/10 hover:shadow-lg active:scale-[0.98] group"
            >
              Donasikan Sekarang
              <ChevronRight className="w-5 h-5 ml-1.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
