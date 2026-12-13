import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { drawJustifiedParagraph, registerPlusJakartaSansFont } from './pdfFonts';

export type FooterGuideTopicId =
  | 'katalog-laporan'
  | 'simulasi-kur'
  | 'panduan-hpp'
  | 'panduan-hukum'
  | 'kebijakan-privasi'
  | 'panduan-kur-mikro';

export interface FooterGuideSection {
  heading: string;
  body: string;
}

export interface FooterGuideDocument {
  id: FooterGuideTopicId;
  shortLabel: string;
  docCode: string;
  title: string;
  subtitle: string;
  summary: string;
  sections: FooterGuideSection[];
  tableTitle: string;
  tableHead: [string, string, string];
  tableRows: [string, string, string][];
  relatedActionLabel: string;
  relatedTarget: 'report' | 'kur' | 'hpp' | 'beranda-berkas' | 'transaksi';
  fileName: string;
}

export const FOOTER_GUIDES: Record<FooterGuideTopicId, FooterGuideDocument> = {
  'katalog-laporan': {
    id: 'katalog-laporan',
    shortLabel: 'Katalog Laporan',
    docCode: 'KRD-KAT-2026/01',
    title: 'Katalog Laporan Toko & Struktur Pembukuan UMKM 2026',
    subtitle: 'Panduan lengkap jenis laporan keuangan yang otomatis disusun Kredika per cabang maupun konsolidasi.',
    summary:
      'Setiap transaksi pemasukan, HPP, operasional, aset, utang, dan piutang yang Anda catat di Kredika dirangkum otomatis menjadi surat laporan resmi berstandar perbankan UMKM (PDF & CSV).',
    sections: [
      {
        heading: '1. Laporan Arus Kas & Penjualan Bulanan',
        body: 'Menampilkan rekap pemasukan (omzet), Harga Pokok Penjualan (HPP), beban operasional, belanja aset, dan laba bersih per bulan dalam rentang 3, 6, 12, hingga 24 bulan terakhir.',
      },
      {
        heading: '2. Laporan Multi-Outlet & Konsolidasi Usaha',
        body: 'Pemilik usaha dengan lebih dari satu toko/cabang (termasuk usaha rumahan atau jualan dari kos) dapat mencetak laporan khusus per lokasi toko maupun laporan gabungan seluruh outlet.',
      },
      {
        heading: '3. Rekapitulasi Posisi Utang & Piutang Mitra',
        body: 'Melampirkan daftar tagihan piutang pelanggan beserta jatuh tempo penagihan serta daftar kewajiban utang ke pemasok/lembaga pembiayaan sebagai bahan evaluasi rasio cicilan (DSCR).',
      },
    ],
    tableTitle: 'Daftar Format Laporan Tersedia di Kredika 2026',
    tableHead: ['Jenis Laporan', 'Format Ekspor', 'Kegunaan Utama'],
    tableRows: [
      ['Surat Laporan Rekapitulasi Toko', 'PDF Formal & CSV', 'Lampiran pengajuan modal bank/KUR & arsip bulanan'],
      ['Laporan Konsolidasi Multi-Outlet', 'PDF Formal & CSV', 'Evaluasi performa gabungan seluruh cabang toko'],
      ['Rincian Utang & Piutang Usaha', 'PDF & Ringkasan Kas', 'Kontrol jatuh tempo mitra ritel & pemasok bahan'],
      ['Rekap Transaksi Harian / Sekaligus', 'Tabel Digital & PDF', 'Audit kronologis pencatatan kas selama 90+ hari'],
    ],
    relatedActionLabel: 'Buka Pratinjau Laporan Toko',
    relatedTarget: 'report',
    fileName: 'Katalog_Laporan_Toko_Kredika_2026.pdf',
  },
  'simulasi-kur': {
    id: 'simulasi-kur',
    shortLabel: 'Simulasi KUR',
    docCode: 'KRD-SIM-2026/02',
    title: 'Panduan Simulasi Pembiayaan & Kelayakan Kredit Usaha (2026)',
    subtitle: 'Penjelasan rumus batas maksimal pinjaman (limit kredit), tenor cicilan, dan rasio DSCR sebelum mengajukan ke bank.',
    summary:
      'Simulasi Pembiayaan Kredika membantu pelaku UMKM menghitung kapasitas angsuran bulanan secara realistis berdasarkan laba bersih aktual toko, bukan sekadar perkiraan.',
    sections: [
      {
        heading: '1. Prinsip Debt Service Coverage Ratio (DSCR)',
        body: 'Perbankan menilai kemampuan bayar dari rasio laba bersih terhadap total cicilan bulanan. Kredika menyarankan DSCR minimal 1,5x (atau maksimal cicilan 25%-30% dari laba bersih bulanan).',
      },
      {
        heading: '2. Suku Bunga Acuan & Pilihan Tenor',
        body: 'Simulasi menggunakan suku bunga acuan KUR Mikro 6% efektif per tahun dengan opsi tenor 12, 24, hingga 36 bulan agar arus kas operasional tetap aman saat membayar angsuran.',
      },
      {
        heading: '3. Keterkaitan dengan Catatan Transaksi & Utang',
        body: 'Angka laba bersih pada simulasi ditarik langsung dari pembukuan Anda dan disarankan tetap memperhitungkan sisa kewajiban utang aktif di menu Utang Usaha.',
      },
    ],
    tableTitle: 'Parameter Evaluasi Simulasi Pembiayaan Kredika 2026',
    tableHead: ['Indikator', 'Ambang Ideal', 'Dampak terhadap Batas Pinjaman'],
    tableRows: [
      ['Rasio Cicilan / Laba (DSCR)', 'DSCR >= 1,5x', 'Menjamin cicilan tidak mengganggu modal kerja'],
      ['Margin Laba Bersih', '>= 15% dari Omzet', 'Meningkatkan batas pinjaman aman yang disetujui'],
      ['Kontinuitas Pembukuan', 'Minimal 3 Bulan Beruntun', 'Membuktikan stabilitas usaha ke analis bank'],
      ['Posisi Utang Berjalan', 'Rasio Utang < 30% Kas', 'Menjaga skor kelayakan tetap berada di Grade A/B+'],
    ],
    relatedActionLabel: 'Buka Simulasi KUR Sekarang',
    relatedTarget: 'kur',
    fileName: 'Panduan_Simulasi_Pembiayaan_KUR_2026.pdf',
  },
  'panduan-hpp': {
    id: 'panduan-hpp',
    shortLabel: 'Panduan HPP',
    docCode: 'KRD-HPP-2026/03',
    title: 'Panduan Hitung HPP Digital & Strategi Margin Usaha 2026',
    subtitle: 'Cara menentukan Harga Pokok Penjualan (HPP) dan harga jual yang sehat agar laba tidak tergerus.',
    summary:
      'Kesalahan paling umum UMKM adalah mencampur modal bahan baku dengan biaya operasional atau menetapkan harga jual tanpa menghitung kemasan dan penyusutan. Kredika memisahkan HPP agar margin terlihat akurat.',
    sections: [
      {
        heading: '1. Komponen Utama HPP Produk',
        body: 'HPP mencakup seluruh biaya langsung yang membentuk produk/barang dagangan: harga kulakan atau bahan baku utama, bumbu/pelengkap, kemasan langsung, serta ongkos kirim masuk barang.',
      },
      {
        heading: '2. Pemisahan HPP dan Beban Operasional (Opex)',
        body: 'Biaya listrik toko, sewa tempat/kos, gaji admin, dan kuota internet dicatat pada kategori Operasional agar rasio margin kotor (Omzet dikurangi HPP) dapat dipantau secara presisi.',
      },
      {
        heading: '3. Standar Margin Kotor Sehat',
        body: 'Untuk usaha ritel dan kuliner mikro, rasio HPP sebaiknya berada di bawah 65%-70% dari omzet sehingga tersedia ruang cukup untuk menutup operasional dan menyisihkan laba bersih.',
      },
    ],
    tableTitle: 'Rumus Praktis & Tolok Ukur HPP UMKM 2026',
    tableHead: ['Komponen Hitung', 'Rumus Dasar', 'Target Sehat'],
    tableRows: [
      ['HPP per Unit', '(Total Bahan + Kemasan) / Jumlah Unit', 'Tercatat per produk terlaris'],
      ['Rasio HPP terhadap Omzet', '(Total HPP / Total Omzet) x 100%', '<= 65% untuk kuliner / <= 75% grosir'],
      ['Margin Kotor', '((Omzet - HPP) / Omzet) x 100%', '>= 30% s/d 45%'],
      ['Harga Jual Minimal', 'HPP per Unit + Target Margin + Cadangan Rusak', 'Menutup Opex & sisakan laba bersih'],
    ],
    relatedActionLabel: 'Buka Kalkulator HPP Digital',
    relatedTarget: 'hpp',
    fileName: 'Panduan_Hitung_HPP_Digital_Kredika_2026.pdf',
  },
  'panduan-hukum': {
    id: 'panduan-hukum',
    shortLabel: 'Panduan Hukum',
    docCode: 'KRD-HKM-2026/04',
    title: 'Panduan Hukum, Ketentuan Layanan & Standar Pembukuan UMKM 2026',
    subtitle: 'Acuan legalitas usaha mikro, ketentuan penggunaan simulasi Kredika, dan standar pencatatan SAK-EMKM.',
    summary:
      'Dokumen ini menjelaskan batas tanggung jawab layanan Kredika sebagai alat bantu pencatatan mandiri sekaligus panduan kelengkapan dokumen hukum yang umumnya dibutuhkan mitra perbankan Indonesia pada tahun 2026.',
    sections: [
      {
        heading: '1. Sifat Layanan & Disclaimer Matematis',
        body: 'Skor Kelayakan Usaha, simulasi plafon KUR, dan proyeksi arus kas di Kredika merupakan perhitungan matematis independen untuk edukasi dan persiapan internal UMKM, bukan keputusan persetujuan kredit resmi dari bank.',
      },
      {
        heading: '2. Kepatuhan Pencatatan Berbasis SAK-EMKM',
        body: 'Struktur pencatatan pemasukan, HPP, biaya operasional, aset, utang, dan piutang di Kredika disusun selaras dengan prinsip sederhana Standar Akuntansi Keuangan Entitas Mikro, Kecil, dan Menengah (SAK-EMKM).',
      },
      {
        heading: '3. Dokumen Legalitas Usaha yang Disarankan',
        body: 'Pelaku usaha disarankan menyiapkan e-KTP, Kartu Keluarga, Nomor Induk Berusaha (NIB) melalui sistem OSS Berbasis Risiko (atau Surat Keterangan Usaha dari kelurahan), serta NPWP apabila mengajukan plafon di atas Rp 50 juta.',
      },
    ],
    tableTitle: 'Ringkasan Ketentuan Hukum & Kepatuhan Berkas UMKM 2026',
    tableHead: ['Aspek Legal / Layanan', 'Penjelasan Ketentuan', 'Tindakan Pelaku Usaha'],
    tableRows: [
      ['Status Simulasi Kredika', 'Estimasi independen & alat bantu pembukuan mandiri', 'Gunakan laporan PDF sebagai lampiran pengajuan ke bank'],
      ['Legalitas Identitas & Usaha', 'KTP/KK sesuai Dukcapil dan NIB/SKU aktif minimal 6 bulan', 'Centang progres berkas di Beranda Kredika'],
      ['Kepemilikan Data & Laporan', 'Seluruh catatan & PDF laporan adalah milik penuh pelaku usaha', 'Cantumkan data riil saat menandatangani surat laporan'],
      ['Kebijakan Dukungan Resmi', 'Komunikasi layanan hanya melalui email layanan@kredika.id', 'Hindari memberikan OTP/PIN perbankan kepada pihak mana pun'],
    ],
    relatedActionLabel: 'Cek Kelengkapan Berkas di Beranda',
    relatedTarget: 'beranda-berkas',
    fileName: 'Panduan_Hukum_dan_Ketentuan_Kredika_2026.pdf',
  },
  'kebijakan-privasi': {
    id: 'kebijakan-privasi',
    shortLabel: 'Kebijakan Privasi',
    docCode: 'KRD-PRV-2026/05',
    title: 'Kebijakan Privasi & Keamanan Data Lokal Offline-First (2026)',
    subtitle: 'Komitmen perlindungan kerahasiaan data keuangan, profil pemilik, dan riwayat transaksi UMKM.',
    summary:
      'Kredika dirancang dengan arsitektur penyimpanan lokal (Local-First & Offline-Ready). Seluruh data omzet, margin keuntungan, daftar pelanggan, serta catatan utang-piutang tersimpan langsung di perangkat Anda.',
    sections: [
      {
        heading: '1. Penyimpanan Lokal (LocalStorage & IndexedDB)',
        body: 'Catatan transaksi yang Anda input saat online maupun offline disimpan ke dalam penyimpanan peramban perangkat (LocalStorage & IndexedDB Outbox) dan disinkronkan secara aman saat koneksi kembali stabil.',
      },
      {
        heading: '2. Tidak Ada Penjualan Data ke Pihak Ketiga',
        body: 'Kredika tidak memperjualbelikan atau membagikan rincian omzet, daftar pemasok, maupun nomor kontak pelanggan Anda kepada pihak ketiga mana pun tanpa tindakan ekspor manual dari Anda sendiri.',
      },
      {
        heading: '3. Kendali Penuh & Hak Hapus Data',
        body: 'Anda memegang kendali penuh untuk mengekspor data menjadi PDF/CSV kapan saja atau melakukan reset data periode maupun reset demo langsung dari menu Pengaturan dan Footer.',
      },
    ],
    tableTitle: 'Arsitektur Perlindungan Data Pengguna Kredika 2026',
    tableHead: ['Lapisan Data', 'Lokasi & Mekanisme', 'Hak Kontrol Pengguna'],
    tableRows: [
      ['Profil Pemilik & Lokasi Toko', 'Tersimpan lokal di perangkat pengguna', 'Dapat diperbarui atau dihapus kapan saja'],
      ['Catatan Transaksi & Buku Kas', 'LocalStorage + Antrean Offline IndexedDB', 'Otomatis tersinkron saat internet tersambung'],
      ['Daftar Utang & Piutang Mitra', 'Tersimpan lokal per outlet usaha', 'Hanya diekspor bila pengguna klik Unduh PDF/CSV'],
      ['Dukungan Teknis & Privasi', 'Layanan email resmi layanan@kredika.id', 'Bantuan penghapusan/pemulihan panduan pengguna'],
    ],
    relatedActionLabel: 'Kelola Catatan Transaksi Lokal',
    relatedTarget: 'transaksi',
    fileName: 'Kebijakan_Privasi_Data_Lokal_Kredika_2026.pdf',
  },
  'panduan-kur-mikro': {
    id: 'panduan-kur-mikro',
    shortLabel: 'KUR Mikro 2026',
    docCode: 'KRD-KUR-2026/06',
    title: 'Panduan Lengkap Kredit Usaha Rakyat (KUR Mikro) Tahun 2026',
    subtitle: 'Syarat terbaru, batas maksimal pinjaman (limit kredit), suku bunga 6%, dan langkah persiapan pembukuan agar lolos survei bank.',
    summary:
      'KUR Mikro 2026 ditujukan bagi pelaku UMKM produktif yang telah menjalankan usaha secara aktif minimal 6 bulan dan memiliki pembukuan arus kas yang rapi serta terpisah dari keuangan pribadi.',
    sections: [
      {
        heading: '1. Batas Pinjaman (Limit Kredit) & Bunga KUR Mikro 2026',
        body: 'Batas maksimal pinjaman (dalam istilah perbankan disebut plafon kredit) untuk KUR Mikro 2026 berkisar di atas Rp 10 juta hingga Rp 100 juta tanpa agunan tambahan. Suku bunga bersubsidi pemerintah sebesar 6% efektif per tahun untuk pengajuan pertama, dengan pilihan jangka waktu cicilan hingga 3 tahun (modal kerja) atau 5 tahun (investasi).',
      },
      {
        heading: '2. Kriteria Utama Penilaian Bank Penyalur',
        body: 'Analis bank menilai 3 hal utama: (a) riwayat omzet & laba bersih konsisten minimal 90 hari terakhir, (b) kewajaran HPP dan tidak adanya kredit macet di SLIK OJK, serta (c) kecukupan rasio DSCR >= 1,5x.',
      },
      {
        heading: '3. Langkah Persiapan Menggunakan Kredika',
        body: 'Catat pemasukan dan pengeluaran secara berurutan per bulan di menu Transaksi, tagih piutang mitra tepat waktu, uji batas pinjaman pada Simulasi KUR, lalu unduh Surat Laporan Rekapitulasi Toko sebagai lampiran survei.',
      },
    ],
    tableTitle: 'Checklist Kesiapan Pengajuan KUR Mikro 2026',
    tableHead: ['Persyaratan KUR Mikro 2026', 'Standar Minimum', 'Fitur Pendukung di Kredika'],
    tableRows: [
      ['Usia Usaha Aktif', 'Minimal 6 bulan berjalan produktif', 'Pencatatan periode 3-24 bulan berurutan'],
      ['Identitas & Legalitas', 'e-KTP, KK, dan NIB / SKU aktif', 'Ceklis Kelengkapan Berkas di Beranda'],
      ['Dokumen Keuangan', 'Rekap penjualan & laba bersih 90 hari', 'Surat Laporan Rekapitulasi PDF Resmi'],
      ['Kelayakan Angsuran', 'Bunga 6%/thn, cicilan aman <= 25% laba', 'Simulasi Batas Pinjaman & Cicilan KUR'],
      ['Riwayat Utang Usaha', 'Pembayaran ke pemasok lancar & tercatat', 'Menu Utang & Piutang Usaha Terintegrasi'],
    ],
    relatedActionLabel: 'Hitung Simulasi KUR Mikro 2026',
    relatedTarget: 'kur',
    fileName: 'Panduan_Lengkap_KUR_Mikro_2026_Kredika.pdf',
  },
};

export const FOOTER_GUIDE_ORDER: FooterGuideTopicId[] = [
  'katalog-laporan',
  'simulasi-kur',
  'panduan-hpp',
  'panduan-hukum',
  'kebijakan-privasi',
  'panduan-kur-mikro',
];

export function drawKredikaPdfLogo(
  doc: jsPDF,
  x: number,
  y: number,
  sizeMm = 5.4
): void {
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, sizeMm, sizeMm, 1.1, 1.1, 'FD');

  const s = sizeMm / 24;
  doc.setDrawColor(0, 160, 111);
  doc.setLineWidth(0.55);
  doc.line(x + 4.5 * s, y + 17 * s, x + 9.5 * s, y + 12 * s);
  doc.line(x + 9.5 * s, y + 12 * s, x + 13.5 * s, y + 15.5 * s);
  doc.line(x + 13.5 * s, y + 15.5 * s, x + 19.5 * s, y + 7.5 * s);

  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(0.55);
  doc.line(x + 15 * s, y + 7.5 * s, x + 19.5 * s, y + 7.5 * s);
  doc.line(x + 19.5 * s, y + 7.5 * s, x + 19.5 * s, y + 12 * s);
}

export async function downloadKredikaGuidePdf(topicId: FooterGuideTopicId): Promise<void> {
  const guide = FOOTER_GUIDES[topicId];
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fontFamily = await registerPlusJakartaSansFont(doc);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const now = new Date();
  const dateStr = `${now.getDate()}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

  // Clean formal letterhead header
  doc.setTextColor(15, 39, 74);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(13.5);
  doc.text('KREDIKA INDONESIA', margin, 16);

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Panduan Pembukuan & Kelayakan Pembiayaan UMKM · Edisi 2026', margin, 21);
  doc.text(`Kode: ${guide.docCode}`, pageWidth - margin, 16, { align: 'right' });
  doc.text(`Tanggal: ${dateStr}`, pageWidth - margin, 21, { align: 'right' });

  doc.setDrawColor(15, 39, 74);
  doc.setLineWidth(0.7);
  doc.line(margin, 24.5, pageWidth - margin, 24.5);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.2);
  doc.line(margin, 25.6, pageWidth - margin, 25.6);

  let cursorY = 34;

  // Title & subtitle
  doc.setTextColor(15, 39, 74);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(12.5);
  const titleLines = doc.splitTextToSize(guide.title, contentWidth) as string[];
  doc.text(titleLines, margin, cursorY);
  cursorY += titleLines.length * 5.6 + 1.5;

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(71, 85, 105);
  cursorY = drawJustifiedParagraph(doc, guide.subtitle, margin, cursorY, contentWidth, 4.5) + 4;

  // Summary block (clean white with crisp border)
  const summaryLines = doc.splitTextToSize(guide.summary, contentWidth - 8) as string[];
  const boxHeight = summaryLines.length * 4.5 + 7;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.rect(margin, cursorY, contentWidth, boxHeight, 'FD');
  doc.setTextColor(30, 41, 59);
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(9);
  drawJustifiedParagraph(doc, guide.summary, margin + 4, cursorY + 5.5, contentWidth - 8, 4.5);
  cursorY += boxHeight + 7;

  // Sections
  for (const section of guide.sections) {
    if (cursorY > pageHeight - 45) {
      doc.addPage();
      cursorY = 18;
    }
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(15, 39, 74);
    doc.text(section.heading, margin, cursorY);
    cursorY += 4.8;

    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    cursorY = drawJustifiedParagraph(doc, section.body, margin, cursorY, contentWidth, 4.4) + 4.5;
  }

  // Table
  if (cursorY > pageHeight - 60) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(15, 39, 74);
  doc.text(guide.tableTitle, margin, cursorY);

  autoTable(doc, {
    startY: cursorY + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      font: fontFamily,
      fontSize: 8.3,
      cellPadding: 2.5,
      fillColor: [255, 255, 255],
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
    },
    headStyles: {
      font: fontFamily,
      fillColor: [30, 64, 175],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      lineColor: [30, 58, 138],
      lineWidth: 0.25,
    },
    bodyStyles: {
      fillColor: [255, 255, 255],
    },
    head: [guide.tableHead],
    body: guide.tableRows,
  });

  const meta = doc as jsPDF & { lastAutoTable?: { finalY: number } };
  cursorY = (meta.lastAutoTable?.finalY ?? cursorY + 40) + 8;

  if (cursorY > pageHeight - 32) {
    doc.addPage();
    cursorY = 20;
  }

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Layanan bantuan resmi & konsultasi pencatatan UMKM: layanan@kredika.id',
    margin,
    cursorY
  );

  // Footnote & Kredika logo on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);

    drawKredikaPdfLogo(doc, margin, pageHeight - 11.4, 5.2);

    doc.setFont(fontFamily, 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 64, 175);
    doc.text(
      'Transaksi ini dibantu oleh perhitungan Kredika.',
      margin + 7,
      pageHeight - 8
    );

    doc.setFont(fontFamily, 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Halaman ${i} dari ${pageCount}`, pageWidth - margin, pageHeight - 8, {
      align: 'right',
    });
  }

  doc.save(guide.fileName);
}
