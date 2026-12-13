import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Landmark,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatIDR,
  formatInputDots,
  formatMonthTitleFromYm,
  getCurrentYearMonth,
  parseDigits,
} from '../data/mockData';
import { UserProfile } from '../types';
import { AnimatedBlueBackdrop } from './AnimatedBlueBackdrop';

interface KurSimulatorModalProps {
  open: boolean;
  monthlyNetProfit: number;
  populatedMonthsCount?: number;
  consecutiveTrailingMonths?: number;
  isKurEligible?: boolean;
  kurReasonMessage?: string | null;
  activeOutletName?: string;
  activeUtangCount?: number;
  isLoggedIn?: boolean;
  initialView?: 'simulator' | 'syarat';
  userProfile?: UserProfile;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const KurSimulatorModal: React.FC<KurSimulatorModalProps> = ({
  open,
  monthlyNetProfit,
  populatedMonthsCount = 0,
  consecutiveTrailingMonths,
  isKurEligible,
  kurReasonMessage,
  activeOutletName,
  activeUtangCount = 0,
  isLoggedIn = false,
  initialView = 'simulator',
  userProfile,
  onClose,
  onShowToast,
}) => {
  const effectiveTrailingMonths =
    typeof consecutiveTrailingMonths === 'number'
      ? consecutiveTrailingMonths
      : populatedMonthsCount;
  const currentMonthLabel = formatMonthTitleFromYm(getCurrentYearMonth());
  const meetsTrailing3 = effectiveTrailingMonths >= 3;
  const kurEligibleFlag =
    typeof isKurEligible === 'boolean'
      ? isKurEligible
      : meetsTrailing3 && monthlyNetProfit > 0;
  const [activeTab, setActiveTab] = useState<'simulator' | 'syarat'>(initialView);
  const [plafon, setPlafon] = useState(initialView === 'syarat' ? 25000000 : 0);
  const [tenor, setTenor] = useState<12 | 24 | 36>(24);
  const [manualNetProfitText, setManualNetProfitText] = useState('');

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialView);
    if (initialView === 'syarat' && plafon === 0) {
      setPlafon(25000000);
    }
  }, [open, initialView, plafon]);

  const effectiveMonthlyNet = useMemo(() => {
    if (monthlyNetProfit > 0) return monthlyNetProfit;
    return parseDigits(manualNetProfitText);
  }, [monthlyNetProfit, manualNetProfitText]);

  const calcForTenor = (targetPlafon: number, targetTenor: 12 | 24 | 36) => {
    if (targetPlafon <= 0) {
      return {
        monthlyInstallment: 0,
        dscr: 0,
        profitSharePercent: 0,
        isSafe: false,
      };
    }
    const annualRate = 0.06;
    const monthlyRate = annualRate / 12;
    const factor = Math.pow(1 + monthlyRate, targetTenor);
    const monthlyInstallment = Math.round((targetPlafon * monthlyRate * factor) / (factor - 1));
    const dscr = monthlyInstallment > 0 ? effectiveMonthlyNet / monthlyInstallment : 0;
    const profitSharePercent =
      effectiveMonthlyNet > 0
        ? Math.min(100, (monthlyInstallment / effectiveMonthlyNet) * 100)
        : 100;
    const isSafe = dscr >= 1.5;

    return {
      monthlyInstallment,
      dscr,
      profitSharePercent,
      isSafe,
    };
  };

  const kurCalculation = useMemo(
    () => calcForTenor(plafon, tenor),
    [plafon, tenor, effectiveMonthlyNet]
  );

  const tenorComparison = useMemo(
    () => ([12, 24, 36] as const).map((t) => ({ tenor: t, ...calcForTenor(plafon, t) })),
    [plafon, effectiveMonthlyNet]
  );

  const syaratStatements = useMemo(() => {
    const has3Months = effectiveTrailingMonths >= 3;
    const hasStaleOnly = populatedMonthsCount > effectiveTrailingMonths;
    const hasProfileIdentity =
      Boolean(isLoggedIn) &&
      Boolean(userProfile?.fullName?.trim()) &&
      Boolean(userProfile?.businessName?.trim()) &&
      (userProfile?.nik?.replace(/\D/g, '').length ?? 0) >= 16;
    const needsNpwp = plafon > 50000000;
    const scopeText = activeOutletName ? ` (${activeOutletName})` : '';

    return [
      {
        id: 'usaha-3-bln',
        title: `Usaha Aktif Minimal 3 Bulan Terakhir Berturut-turut (Hingga ${currentMonthLabel})`,
        statusLabel: has3Months
          ? `Memenuhi (${effectiveTrailingMonths} Bln Berurutan)`
          : effectiveTrailingMonths > 0
            ? `Belum Layak (${effectiveTrailingMonths}/3 Bln Berurutan)`
            : hasStaleOnly
              ? 'Belum Layak (Data Lama / Terputus)'
              : 'Belum Ada Riwayat (0/3 Bulan)',
        tone: has3Months ? 'ok' : effectiveTrailingMonths > 0 || hasStaleOnly ? 'warn' : 'muted',
        statement: has3Months
          ? `Catatan pembukuan arus kas aktif Anda${scopeText} sudah mencapai ${effectiveTrailingMonths} bulan terakhir berturut-turut hingga ${currentMonthLabel} dan memenuhi syarat minimal 3 bulan aktif.`
          : hasStaleOnly && effectiveTrailingMonths === 0
            ? `Terdapat ${populatedMonthsCount} bulan data lama/terputus${scopeText}, namun bulan berjalan (${currentMonthLabel}) belum memiliki rangkaian 3 bulan aktif berturut-turut. Status saat ini: Belum Layak (Limit Plafon Rp 0).`
            : effectiveTrailingMonths > 0
              ? `Pembukuan aktif berturut-turut hingga ${currentMonthLabel}${scopeText} baru mencapai ${effectiveTrailingMonths} dari 3 bulan wajib${hasStaleOnly ? ' (catatan lama yang terputus tidak dihitung)' : ''}. Lengkapi seluruh 3 bulan terakhir berturut-turut agar status berubah menjadi Layak.`
              : `Belum ada catatan transaksi aktif pada bulan berjalan (${currentMonthLabel})${scopeText}. Minimal harus memiliki catatan transaksi aktif pada 3 bulan terakhir berturut-turut.`,
      },
      {
        id: 'pembukuan-rapi',
        title: 'Rekap Omzet, HPP, dan Laba Bersih (Min. 3 Bulan Terakhir)',
        statusLabel:
          has3Months && effectiveMonthlyNet > 0
            ? `Tersedia (${effectiveTrailingMonths} Bln Berurutan)`
            : effectiveTrailingMonths > 0
              ? `Baru ${effectiveTrailingMonths}/3 Bln Berurutan`
              : 'Belum Tersedia',
        tone: has3Months && effectiveMonthlyNet > 0 ? 'ok' : effectiveTrailingMonths > 0 ? 'warn' : 'muted',
        statement:
          has3Months && effectiveMonthlyNet > 0
            ? `Rekap omzet, HPP, dan laba bersih (${formatIDR(effectiveMonthlyNet)}/bulan) sudah tersedia untuk ${effectiveTrailingMonths} bulan terakhir berturut-turut hingga ${currentMonthLabel} dan siap diekspor sebagai laporan PDF.`
            : effectiveTrailingMonths > 0
              ? `Baru tersedia ${effectiveTrailingMonths} bulan aktif berturut-turut hingga ${currentMonthLabel}. Minimal dibutuhkan 3 bulan terakhir berturut-turut untuk kelayakan plafon KUR dan mencetak laporan resmi.`
              : `Belum ada rekap omzet dan laba bersih pada bulan berjalan (${currentMonthLabel}). Catat transaksi minimal 3 bulan terakhir berturut-turut agar layak KUR dan laporan PDF dapat dicetak.`,
      },
      {
        id: 'dokumen-identitas',
        title: 'Kelengkapan Identitas & Legalitas (e-KTP, KK, dan NIB / SKU)',
        statusLabel: hasProfileIdentity ? 'Profil Usaha Terisi' : 'Perlu Dilengkapi',
        tone: hasProfileIdentity ? 'ok' : 'warn',
        statement: hasProfileIdentity
          ? `Profil pemilik (${userProfile?.fullName}) dan usaha "${userProfile?.businessName}" sudah tercatat di aplikasi. Siapkan berkas fisik e-KTP, KK, NIB/SKU${needsNpwp ? ', serta NPWP aktif (wajib untuk limit > Rp 50 juta)' : ''} saat verifikasi bank.`
          : `Masuk atau lengkapi data NIK (e-KTP) dan nama usaha di menu Profil, lalu siapkan berkas fisik e-KTP, Kartu Keluarga, serta NIB/SKU${needsNpwp ? ' dan NPWP aktif' : ''}.`,
      },
      {
        id: 'slik-bersih',
        title: 'Ketentuan Kredit Komersial, SLIK OJK & Kemampuan Bayar',
        statusLabel:
          plafon > 0 && effectiveMonthlyNet > 0
            ? `DSCR ${kurCalculation.dscr.toFixed(2)}x (${kurCalculation.isSafe ? 'Aman' : 'Cukup Berat'})`
            : 'Ketentuan Bank',
        tone:
          plafon > 0 && effectiveMonthlyNet > 0
            ? kurCalculation.isSafe
              ? 'ok'
              : 'warn'
            : 'info',
        statement: `Calon penerima KUR tidak sedang menerima kredit modal kerja komersial dan wajib memiliki riwayat SLIK OJK Lancar (diverifikasi langsung oleh bank).${
          activeUtangCount > 0
            ? ` Di Kredika saat ini tercatat ${activeUtangCount} utang usaha aktif yang perlu dijaga ketepatan pembayarannya.`
            : ' Tidak ada tunggakan utang usaha yang tercatat di Kredika.'
        }`,
      },
    ] as const;
  }, [
    effectiveTrailingMonths,
    populatedMonthsCount,
    currentMonthLabel,
    isLoggedIn,
    userProfile,
    plafon,
    activeOutletName,
    effectiveMonthlyNet,
    kurCalculation,
    activeUtangCount,
  ]);

  const consultationMailto = useMemo(() => {
    const business = userProfile?.businessName || 'Usaha UMKM Saya';
    const owner = userProfile?.fullName || 'Pelaku UMKM';
    const subject = `Konsultasi Syarat & Cicilan KUR 2026 - ${business}`;
    const body = [
      `Halo Tim Pendampingan Kredika,`,
      ``,
      `Saya ingin berkonsultasi mengenai kesiapan syarat dan cicilan KUR untuk usaha saya:`,
      `- Nama Pemilik: ${owner}`,
      `- Nama Usaha: ${business}`,
      `- Riwayat Aktif Berturut-turut Hingga ${currentMonthLabel}: ${effectiveTrailingMonths} bulan${activeOutletName ? ` (${activeOutletName})` : ''}`,
      `- Laba Bersih Bulanan: ${formatIDR(effectiveMonthlyNet)}`,
      `- Target Plafon: ${formatIDR(plafon)} (Tenor ${tenor} bulan)`,
      `- Estimasi Cicilan: ${formatIDR(kurCalculation.monthlyInstallment)}/bulan (DSCR ${kurCalculation.dscr.toFixed(2)}x)`,
      ``,
      `Mohon arahan langkah selanjutnya agar pengajuan berjalan lancar. Terima kasih.`,
    ].join('\n');
    return `mailto:layanan@kredika.id?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [userProfile, effectiveTrailingMonths, currentMonthLabel, activeOutletName, effectiveMonthlyNet, plafon, tenor, kurCalculation]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0E234E]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kur-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-[0_24px_60px_-15px_rgba(14,35,78,0.42)] border-0 overflow-hidden flex flex-col"
      >
        {/* Dedicated KUR Header */}
        <div className="relative overflow-hidden px-5 py-3 bg-[linear-gradient(135deg,#0E234E_0%,#153370_50%,#1E40AF_100%)] text-white flex items-center justify-between gap-3 shrink-0">
          <AnimatedBlueBackdrop density="header" />
          <div className="relative z-10 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/20 flex items-center justify-center text-emerald-300 shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <h2 id="kur-modal-title" className="text-sm sm:text-base font-bold tracking-tight">
                Simulasi &amp; Konsultasi Syarat Cicilan KUR 2026
              </h2>
              <p className="text-[11px] text-blue-100/85">
                Bunga bersubsidi pemerintah 6% efektif p.a. · Uji syarat dokumen &amp; rasio cicilan DSCR
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup simulasi KUR"
            className="relative z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Tabs */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-[#1E40AF] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Simulasi Batas Pinjaman &amp; Cicilan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('syarat')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'syarat'
                ? 'bg-[#1E40AF] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Konsultasi Syarat &amp; Agunan</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {!kurEligibleFlag && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-amber-900">
                  Status Kelayakan KUR Saat Ini: Belum Layak ({effectiveTrailingMonths}/3 Bulan Aktif Berturut-turut)
                </div>
                <p className="text-amber-800 leading-relaxed">
                  {kurReasonMessage ||
                    'Belum memenuhi syarat KUR: Usaha harus memiliki catatan transaksi aktif minimal 3 bulan terakhir berturut-turut hingga bulan berjalan. Estimasi limit plafon resmi saat ini Rp 0.'}
                </p>
              </div>
            </div>
          )}

          {monthlyNetProfit <= 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <label
                htmlFor="kur-manual-profit"
                className="block text-xs font-semibold text-[#0E234E]"
              >
                Estimasi Laba Bersih Usaha per Bulan (Untuk Uji DSCR)
              </label>
              <div className="flex rounded-xl bg-white border border-slate-200 overflow-hidden">
                <span className="px-3 bg-slate-100 flex items-center text-xs font-bold text-[#1E40AF]">
                  Rp
                </span>
                <input
                  id="kur-manual-profit"
                  type="text"
                  inputMode="numeric"
                  placeholder="Contoh: 8.500.000"
                  value={manualNetProfitText}
                  onChange={(e) => setManualNetProfitText(formatInputDots(e.target.value))}
                  className="w-full h-9 px-3 text-sm font-bold tabular-nums text-[#0E234E] focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Masukkan estimasi laba bersih bulanan agar perhitungan rasio kemampuan bayar (DSCR) langsung akurat.
              </p>
            </div>
          )}

          {activeTab === 'simulator' ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#0E234E]" htmlFor="plafon-range">
                    Batas Maksimal Pinjaman / Limit Kredit (Plafon)
                  </label>
                  <span
                    className={`text-base font-bold tabular-nums ${
                      plafon > 0 ? 'text-[#1E40AF]' : 'text-slate-400'
                    }`}
                  >
                    {formatIDR(plafon)}
                  </span>
                </div>
                <input
                  id="plafon-range"
                  type="range"
                  min={0}
                  max={150000000}
                  step={5000000}
                  value={plafon}
                  onChange={(e) => setPlafon(Number(e.target.value))}
                  className="w-full accent-[#1E40AF] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>Rp 0</span>
                  <span>Rp 50 jt</span>
                  <span>Rp 100 jt</span>
                  <span>Rp 150 jt</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#0E234E] block">
                  Pilih Tenor Pinjaman
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([12, 24, 36] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTenor(t)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        tenor === t
                          ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t} Bulan
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#EFF6FF] p-3.5 rounded-xl border border-[#BFDBFE]">
                <div>
                  <span className="text-[11px] font-medium text-slate-600 block">
                    Estimasi Cicilan per Bulan
                  </span>
                  <span
                    className={`text-xl font-extrabold tabular-nums mt-0.5 block ${
                      kurCalculation.monthlyInstallment > 0 ? 'text-[#0E234E]' : 'text-slate-400'
                    }`}
                  >
                    {formatIDR(kurCalculation.monthlyInstallment)}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    {plafon === 0
                      ? 'Geser slider batas pinjaman untuk menghitung cicilan'
                      : effectiveMonthlyNet > 0
                        ? `${kurCalculation.profitSharePercent.toFixed(1)}% dari laba bersih bulanan`
                        : 'Isi laba bersih di atas untuk hitung rasio'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-slate-600 block">
                    Rasio Kemampuan Bayar (DSCR)
                  </span>
                  <span
                    className={`text-xl font-extrabold tabular-nums mt-0.5 block ${
                      plafon === 0
                        ? 'text-slate-400'
                        : kurCalculation.isSafe
                          ? 'text-[#00875A]'
                          : 'text-amber-600'
                    }`}
                  >
                    {kurCalculation.dscr.toFixed(2)}x
                  </span>
                  <span
                    className={`text-[11px] mt-0.5 inline-flex items-center gap-1 font-medium ${
                      plafon === 0 ? 'text-slate-500' : 'text-slate-600'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${
                        plafon === 0
                          ? 'text-slate-400'
                          : kurCalculation.isSafe
                            ? 'text-[#00875A]'
                            : 'text-amber-600'
                      }`}
                    />
                    {plafon === 0
                      ? 'Batas pinjaman masih Rp 0'
                      : kurCalculation.isSafe
                        ? 'Aman & Lolos Standar Bank (>= 1.5x)'
                        : effectiveMonthlyNet > 0
                          ? 'Pertimbangkan tenor lebih panjang'
                          : 'Menunggu nominal laba bersih'}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-2">
                <span>
                  {plafon <= 100000000
                    ? 'Kategori: KUR Mikro (Tanpa agunan tambahan hingga Rp 100 juta).'
                    : 'Kategori: KUR Kecil (Memerlukan agunan tambahan & NPWP aktif).'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('syarat')}
                  className="text-[#1E40AF] font-bold hover:underline shrink-0 cursor-pointer"
                >
                  Cek Syarat Lengkap →
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4 text-xs">
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
                  kurEligibleFlag
                    ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#0E234E]'
                    : 'bg-amber-50/80 border-amber-200 text-amber-950'
                }`}
              >
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    kurEligibleFlag ? 'text-[#1E40AF]' : 'text-amber-600'
                  }`}
                />
                <div>
                  <div className="font-bold">
                    Ringkasan Kesiapan Data &amp; Syarat Pengajuan KUR
                    {activeOutletName ? ` · ${activeOutletName}` : ''}
                  </div>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {kurEligibleFlag
                      ? `Status: Layak · Data pembukuan aktif berturut-turut sudah tercatat ${effectiveTrailingMonths} bulan hingga ${currentMonthLabel} dan memenuhi syarat minimal 3 bulan terakhir.`
                      : kurReasonMessage ||
                        `Status: Belum Layak · Catatan aktif berturut-turut hingga ${currentMonthLabel} baru ${effectiveTrailingMonths} dari wajib 3 bulan terakhir berturut-turut.`}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {syaratStatements.map((item) => {
                  const cardTone =
                    item.tone === 'ok'
                      ? 'bg-emerald-50/45 border-emerald-200'
                      : item.tone === 'warn'
                        ? 'bg-amber-50/50 border-amber-200'
                        : 'bg-slate-50 border-slate-200';
                  const statusTone =
                    item.tone === 'ok'
                      ? 'text-[#00875A]'
                      : item.tone === 'warn'
                        ? 'text-amber-700'
                        : item.tone === 'info'
                          ? 'text-[#1E40AF]'
                          : 'text-slate-500';
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border space-y-1 ${cardTone}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold text-[#0E234E]">{item.title}</div>
                        <span className={`text-[11px] font-bold shrink-0 ${statusTone}`}>
                          {item.statusLabel}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{item.statement}</p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#0E234E]">
                    Perbandingan Cicilan untuk Limit {formatIDR(plafon || 25000000)}
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {[15000000, 25000000, 50000000, 100000000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPlafon(preset)}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                          plafon === preset
                            ? 'bg-[#1E40AF] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {preset / 1000000}jt
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 text-[#0E234E] font-bold">
                      <tr>
                        <th className="px-3 py-2">Tenor</th>
                        <th className="px-3 py-2 text-right">Cicilan / Bln</th>
                        <th className="px-3 py-2 text-right">DSCR</th>
                        <th className="px-3 py-2">Rekomendasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tenorComparison.map((row) => (
                        <tr key={row.tenor} className={tenor === row.tenor ? 'bg-blue-50/50' : ''}>
                          <td className="px-3 py-2 font-bold text-[#0E234E]">{row.tenor} Bulan</td>
                          <td className="px-3 py-2 text-right font-bold tabular-nums">
                            {formatIDR(row.monthlyInstallment)}
                          </td>
                          <td className="px-3 py-2 text-right font-bold tabular-nums">
                            {effectiveMonthlyNet > 0 ? `${row.dscr.toFixed(2)}x` : '—'}
                          </td>
                          <td className="px-3 py-2">
                            {plafon === 0 ? (
                              <span className="text-slate-400">Pilih limit</span>
                            ) : effectiveMonthlyNet <= 0 ? (
                              <span className="text-slate-500">Isi laba bersih</span>
                            ) : row.isSafe ? (
                              <span className="font-semibold text-[#00875A]">Aman &amp; Disetujui</span>
                            ) : (
                              <span className="font-semibold text-amber-600">Cicilan Terlalu Berat</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPlafon(activeTab === 'syarat' ? 25000000 : 0);
                setTenor(24);
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-500 hover:text-[#0E234E] hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              Reset Hitungan
            </button>
            <a
              href={consultationMailto}
              onClick={() =>
                onShowToast?.('Menyiapkan email konsultasi syarat & cicilan ke layanan@kredika.id.')
              }
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-blue-50 text-[#1E40AF] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Kirim Konsultasi Email</span>
            </a>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#0E234E] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
