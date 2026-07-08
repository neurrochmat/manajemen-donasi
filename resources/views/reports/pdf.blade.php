<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Operasional Donasi</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333333;
            font-size: 11px;
            line-height: 1.4;
            margin: 0;
            padding: 0;
        }
        @page {
            size: A4 portrait;
            margin: 1.5cm;
        }
        .header {
            border-bottom: 2px solid #0B2346;
            padding-bottom: 12px;
            margin-bottom: 20px;
        }
        .header h1 {
            color: #0B2346;
            font-size: 18px;
            margin: 0 0 4px 0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .header p {
            color: #666666;
            margin: 0;
            font-size: 10px;
        }
        .summary-grid {
            width: 100%;
            margin-bottom: 20px;
            border-collapse: collapse;
        }
        .summary-card {
            background-color: #F7F9FC;
            border: 1px solid #EEF2F7;
            padding: 10px;
            text-align: center;
            border-radius: 8px;
        }
        .summary-title {
            color: #666666;
            font-size: 9px;
            text-transform: uppercase;
            font-weight: bold;
            margin-bottom: 4px;
        }
        .summary-value {
            color: #0B2346;
            font-size: 16px;
            font-weight: bold;
        }
        .section-title {
            color: #0B2346;
            font-size: 12px;
            font-weight: bold;
            border-bottom: 1px solid #EEF2F7;
            padding-bottom: 4px;
            margin: 20px 0 10px 0;
            text-transform: uppercase;
            letter-spacing: 0.3px;
        }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }
        table.data-table th {
            background-color: #0B2346;
            color: #ffffff;
            font-weight: bold;
            text-align: left;
            padding: 6px 8px;
            font-size: 9px;
            text-transform: uppercase;
        }
        table.data-table td {
            padding: 6px 8px;
            border-bottom: 1px solid #EEF2F7;
            color: #444444;
        }
        table.data-table tr:nth-child(even) td {
            background-color: #FBFCFE;
        }
        .badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 8px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .badge-success {
            background-color: #DDF8EC;
            color: #0F8A5F;
        }
        .text-right {
            text-align: right;
        }
        .text-center {
            text-align: center;
        }
        .grid-half {
            width: 48%;
            display: inline-block;
            vertical-align: top;
        }
        .grid-spacer {
            width: 4%;
            display: inline-block;
        }
    </style>
</head>
<body>

    <div class="header">
        <h1>Laporan Operasional Donasi</h1>
        <p>Periode Laporan: <strong>{{ $dateFrom }}</strong> s.d. <strong>{{ $dateTo }}</strong> | Dibuat pada: {{ now()->format('d M Y H:i') }}</p>
    </div>

    <!-- Summary Cards -->
    <table style="width: 100%; margin-bottom: 15px;">
        <tr>
            <td style="width: 25%; padding: 4px;">
                <div class="summary-card">
                    <div class="summary-title">Permintaan Masuk</div>
                    <div class="summary-value">{{ $total_masuk }}</div>
                </div>
            </td>
            <td style="width: 25%; padding: 4px;">
                <div class="summary-card">
                    <div class="summary-title">Donasi Selesai</div>
                    <div class="summary-value">{{ $total_selesai }}</div>
                </div>
            </td>
            <td style="width: 25%; padding: 4px;">
                <div class="summary-card">
                    <div class="summary-title">Donasi Gagal</div>
                    <div class="summary-value">{{ $total_gagal }}</div>
                </div>
            </td>
            <td style="width: 25%; padding: 4px;">
                <div class="summary-card">
                    <div class="summary-title">Rasio Sukses</div>
                    <div class="summary-value">{{ $rasio_sukses }}%</div>
                </div>
            </td>
        </tr>
    </table>

    <!-- Driver Performance Section -->
    <div class="section-title">Kinerja Penjemputan Driver</div>
    <table class="data-table">
        <thead>
            <tr>
                <th>Nama Driver</th>
                <th class="text-center" style="width: 25%;">Total Stop ditugaskan</th>
                <th class="text-center" style="width: 25%;">Kunjungan Selesai</th>
                <th class="text-center" style="width: 25%;">Kunjungan Gagal</th>
            </tr>
        </thead>
        <tbody>
            @forelse($rekap_driver as $driver)
                <tr>
                    <td><strong>{{ $driver->driver_name }}</strong></td>
                    <td class="text-center">{{ $driver->total_stops }}</td>
                    <td class="text-center" style="color: #0F8A5F; font-weight: bold;">{{ $driver->total_selesai }}</td>
                    <td class="text-center" style="color: #B42318; font-weight: bold;">{{ $driver->total_gagal }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" class="text-center" style="color: #666;">Tidak ada data kinerja driver untuk periode ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Goods Category Section -->
    <div class="section-title">Rekap Kuantitas Jenis Barang</div>
    <table class="data-table">
        <thead>
            <tr>
                <th>Kategori Barang</th>
                <th class="text-right" style="width: 30%;">Total Kuantitas (Unit/Qty)</th>
            </tr>
        </thead>
        <tbody>
            @forelse($rekap_barang as $barang)
                <tr>
                    <td><span style="text-transform: capitalize;">{{ str_replace('_', ' ', $barang->item_category) }}</span></td>
                    <td class="text-right" style="font-weight: bold; color: #0B2346;">{{ $barang->total_qty }} unit</td>
                </tr>
            @empty
                <tr>
                    <td colspan="2" class="text-center" style="color: #666;">Tidak ada data kuantitas barang masuk untuk periode ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Split tables for Method and Sources -->
    <div>
        <div class="grid-half">
            <div class="section-title">Distribusi Metode Donasi</div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Metode Donasi</th>
                        <th class="text-right" style="width: 40%;">Jumlah Request</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>📦 Diantar Langsung</td>
                        <td class="text-right">{{ $rekap_metode['diantar_langsung'] }}</td>
                    </tr>
                    <tr>
                        <td>🛵 Ojek Online</td>
                        <td class="text-right">{{ $rekap_metode['ojek_online'] }}</td>
                    </tr>
                    <tr>
                        <td>🚚 Ekspedisi</td>
                        <td class="text-right">{{ $rekap_metode['ekspedisi'] }}</td>
                    </tr>
                    <tr>
                        <td>🏃 Layanan Penjemputan (Pickup)</td>
                        <td class="text-right">{{ $rekap_metode['pickup'] }}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="grid-spacer"></div>

        <div class="grid-half">
            <div class="section-title">Rekap Sumber Informasi</div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Sumber Informasi</th>
                        <th class="text-right" style="width: 40%;">Jumlah Donatur</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($rekap_sumber as $sumber)
                        <tr>
                            <td><span style="text-transform: capitalize;">{{ $sumber->source_information }}</span></td>
                            <td class="text-right">{{ $sumber->total }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="2" class="text-center" style="color: #666;">Tidak ada data sumber informasi.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

</body>
</html>
