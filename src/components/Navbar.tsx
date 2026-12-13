import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Building2,
  ChevronDown,
  LogOut,
  MoreVertical,
  RefreshCw,
  Store,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { PageRoute, UserProfile } from '../types';
import { ProfileTab } from './ProfileModal';
import { BlueFrameParticles } from './BlueFrameParticles';
import { PWAInstallButton } from './PWAInstallButton';
import { SplashLogoStage } from './SplashIntro';

export type BerandaSectionId = 'top' | 'kelayakan' | 'langkah' | 'bantuan';
export type LandingSectionId = 'hero' | 'fitur' | 'cara-kerja' | 'tentang' | 'faq';

interface NavbarProps {
  isLoggedIn: boolean;
  userProfile: UserProfile;
  outletsCount: number;
  logoStage?: SplashLogoStage;
  activeRoute: PageRoute;
  activeBerandaSection: BerandaSectionId;
  activeLandingSection: LandingSectionId;
  onSelectBerandaSection: (section: BerandaSectionId) => void;
  onSelectLandingSection: (section: LandingSectionId) => void;
  isOnline?: boolean;
  isSyncing?: boolean;
  pendingSyncCount?: number;
  lastSyncedAt?: string | null;
  notificationCount?: number;
  onSyncNow?: () => void;
  onOpenOfflineNotice?: () => void;
  onOpenNotifications?: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenProfile: (tab: ProfileTab) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isLoggedIn,
  userProfile,
  outletsCount,
  logoStage = 'ready',
  activeRoute,
  activeBerandaSection,
  activeLandingSection,
  onSelectBerandaSection,
  onSelectLandingSection,
  isOnline = true,
  isSyncing = false,
  pendingSyncCount = 0,
  lastSyncedAt = null,
  notificationCount = 0,
  onSyncNow,
  onOpenOfflineNotice,
  onOpenNotifications,
  onOpenAuth,
  onOpenProfile,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [networkMenuOpen, setNetworkMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
        setNetworkMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
        setNetworkMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleBerandaLink = (section: BerandaSectionId) => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
    onSelectBerandaSection(section);
  };

  const handleLandingLink = (section: LandingSectionId) => {
    setMobileOpen(false);
    onSelectLandingSection(section);
  };

  const loggedInNavItems: {
    id: string;
    label: string;
    compactLabel?: string;
    isActive: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'beranda',
      label: 'Beranda',
      isActive: activeRoute === 'beranda' && activeBerandaSection === 'top',
      onClick: () => handleBerandaLink('top'),
    },
    {
      id: 'kelayakan',
      label: 'Daftar Dokumen',
      isActive: activeRoute === 'beranda' && activeBerandaSection === 'kelayakan',
      onClick: () => handleBerandaLink('kelayakan'),
    },
    {
      id: 'langkah',
      label: 'Penjelasan Langkah Cepat',
      compactLabel: 'Langkah Cepat',
      isActive: activeRoute === 'beranda' && activeBerandaSection === 'langkah',
      onClick: () => handleBerandaLink('langkah'),
    },
    {
      id: 'bantuan',
      label: 'Pusat Bantuan',
      isActive: activeRoute === 'beranda' && activeBerandaSection === 'bantuan',
      onClick: () => handleBerandaLink('bantuan'),
    },
  ];

  const landingNavItems: {
    id: string;
    label: string;
    compactLabel?: string;
    isActive: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'hero',
      label: 'Beranda',
      isActive: activeLandingSection === 'hero',
      onClick: () => handleLandingLink('hero'),
    },
    {
      id: 'fitur',
      label: 'Fitur',
      isActive: activeLandingSection === 'fitur',
      onClick: () => handleLandingLink('fitur'),
    },
    {
      id: 'cara-kerja',
      label: '4 Langkah Hitung',
      compactLabel: '4 Langkah',
      isActive: activeLandingSection === 'cara-kerja',
      onClick: () => handleLandingLink('cara-kerja'),
    },
    {
      id: 'tentang',
      label: 'Tentang',
      isActive: activeLandingSection === 'tentang',
      onClick: () => handleLandingLink('tentang'),
    },
    {
      id: 'faq',
      label: 'FAQ',
      isActive: activeLandingSection === 'faq',
      onClick: () => handleLandingLink('faq'),
    },
  ];

  const activeNavItems = isLoggedIn ? loggedInNavItems : landingNavItems;

  const isSubPage =
    isLoggedIn &&
    (activeRoute === 'transaksi' || activeRoute === 'piutang' || activeRoute === 'utang');

  const subPageTitle =
    activeRoute === 'transaksi'
      ? 'Catatan Transaksi & Rekap Bulanan'
      : activeRoute === 'piutang'
        ? 'Kelola Piutang Pelanggan'
        : activeRoute === 'utang'
          ? 'Kelola Utang Usaha'
          : '';

  const initials =
    userProfile.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'UM';

  const shortOwnerName = userProfile.fullName.trim().split(/\s+/)[0] || 'Profil';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-3 sm:px-6 pt-3 sm:pt-4 pb-2">
      <div className="max-w-7xl mx-auto pointer-events-auto relative rounded-3xl px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3 sm:gap-4 text-white shadow-lg shadow-blue-950/20 bg-[linear-gradient(135deg,#0E234E_0%,#153370_50%,#1E40AF_100%)] border border-blue-400/25 transition-all">
        {/* Animated moving pattern backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <div className="kredika-nav-pattern absolute -inset-12 opacity-25" />
          <div className="kredika-nav-sheen absolute inset-y-0 -inset-x-1/2 opacity-40" />
          <BlueFrameParticles density="header" />
        </div>

        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => (isLoggedIn ? handleBerandaLink('top') : handleLandingLink('hero'))}
          className="relative z-10 flex items-center text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-xl text-left"
        >
          <span
            id="kredika-navbar-logo"
            className={`relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white shadow-xs flex items-center justify-center transition-opacity duration-400 ease-out ${
              logoStage === 'hidden' ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 sm:w-6 sm:h-6"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="2 17 8.5 10.5 13.5 15.5 22 7" stroke="#00A06F" />
              <path d="M 22 7 L 16 7" stroke="#3B82F6" />
              <path d="M 22 7 L 22 13" stroke="#3B82F6" />
            </svg>
          </span>
          <span className="ml-2 sm:ml-2.5">
            <span className="block text-[15px] sm:text-lg font-extrabold tracking-tight leading-none">
              Kredika
            </span>
            <span className="block text-[9px] sm:text-[10px] font-medium text-blue-100/85 leading-tight mt-0.5">
              Pembukuan &amp; KUR UMKM
            </span>
          </span>
        </button>

        {/* Zone 2: Desktop Navigation or Subpage Title */}
        <div className="relative z-10 hidden md:flex items-center justify-center flex-1 min-w-0">
          {isSubPage ? (
            <div className="group/back flex items-center gap-3 px-4 py-1 rounded-2xl">
              <button
                type="button"
                onClick={() => handleBerandaLink('top')}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap opacity-0 -translate-x-2 pointer-events-none group-hover/back:opacity-100 group-hover/back:translate-x-0 group-hover/back:pointer-events-auto focus-visible:opacity-100 focus-visible:translate-x-0 focus-visible:pointer-events-auto"
              >
                ← Kembali ke Beranda
              </button>
              <span className="text-sm font-bold text-white truncate">{subPageTitle}</span>
            </div>
          ) : (
            <nav aria-label="Navigasi utama" className="flex items-center gap-0.5 lg:gap-1">
              {activeNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`px-2 lg:px-3 py-1.5 rounded-xl text-[11px] lg:text-xs xl:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    item.isActive
                      ? 'bg-white text-[#0E234E] shadow-xs'
                      : 'text-blue-100 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {item.compactLabel ? (
                    <>
                      <span className="lg:hidden">{item.compactLabel}</span>
                      <span className="hidden lg:inline">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </button>
              ))}
            </nav>
          )}
        </div>

        {/* Zone 3: Actions & Profile */}
        <div ref={profileRef} className="relative z-10 flex items-center gap-1 sm:gap-2 shrink-0">
          {/* PWA Install Button (when installable or iOS) */}
          <div className="hidden sm:flex items-center">
            <PWAInstallButton variant="navbar" />
          </div>

          {/* PWA Wi-Fi / Network Sync Icon (Always visible: slow green blink online, fast red blink offline) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                if (!isOnline && onOpenOfflineNotice) {
                  onOpenOfflineNotice();
                } else {
                  setNetworkMenuOpen((prev) => !prev);
                }
              }}
              aria-label="Status koneksi dan sinkronisasi PWA"
              title={isOnline ? 'Wi-Fi Aktif · Online' : 'Wi-Fi Terputus · Offline'}
              className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isOnline
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-[#4ADE80] border border-emerald-400/45'
                  : 'bg-red-500/25 hover:bg-red-500/35 text-[#F87171] border border-red-400/55'
              }`}
            >
              {isOnline ? (
                <Wifi
                  strokeWidth={2.4}
                  className="w-[18px] h-[18px] text-[#4ADE80] kredika-wifi-online-blink"
                />
              ) : (
                <WifiOff
                  strokeWidth={2.4}
                  className="w-[18px] h-[18px] text-[#F87171] kredika-wifi-offline-blink"
                />
              )}
              {isLoggedIn && pendingSyncCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-500 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-[#132E67] tabular-nums">
                  {pendingSyncCount}
                </span>
              )}
            </button>

            {networkMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white text-[#0E234E] shadow-xl border border-slate-200 p-3.5 space-y-2.5 z-50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">
                    {isLoggedIn ? 'Sinkronisasi Offline' : 'Status Koneksi PWA'}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isOnline ? 'bg-emerald-50 text-[#00875A]' : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {!isOnline
                    ? 'Wi-Fi / internet terputus. Perubahan tetap aman tersimpan di perangkat.'
                    : isLoggedIn
                      ? pendingSyncCount > 0
                        ? `${pendingSyncCount} perubahan menunggu sinkronisasi.`
                        : lastSyncedAt
                          ? `Semua catatan tersimpan aman. Sinkron terakhir: ${lastSyncedAt}.`
                          : 'Semua catatan pembukuan tersimpan aman di perangkat.'
                      : 'Koneksi Wi-Fi aktif. Aplikasi PWA Kredika siap digunakan dan mendukung mode offline.'}
                </p>
                {isLoggedIn && onSyncNow && (
                  <button
                    type="button"
                    onClick={() => {
                      onSyncNow();
                      setNetworkMenuOpen(false);
                    }}
                    className="w-full py-2 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>Sinkronkan Sekarang</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {isLoggedIn ? (
            <>

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setNetworkMenuOpen(false);
                  onOpenNotifications?.();
                }}
                aria-label="Notifikasi pengingat"
                className="relative w-9 h-9 rounded-xl bg-white/12 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-[#132E67] tabular-nums">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </span>
                )}
              </button>

              {/* Profile Menu Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNetworkMenuOpen(false);
                    setProfileMenuOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-white/12 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-lg bg-white text-[#1E40AF] font-extrabold text-xs flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  <span className="hidden sm:inline text-xs font-bold max-w-[90px] truncate">
                    {shortOwnerName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white text-[#0E234E] shadow-xl border border-slate-200 overflow-hidden z-50">
                    <div className="px-4 py-3 bg-[#F8FAFC] border-b border-slate-100">
                      <div className="text-xs font-bold truncate">{userProfile.fullName}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {userProfile.businessName}
                      </div>
                    </div>
                    <div className="p-1.5 space-y-0.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenProfile('profil');
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center gap-2 text-left cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#1E40AF]" />
                        <span>Profil Saya</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenProfile('toko');
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Store className="w-3.5 h-3.5 text-[#1E40AF]" />
                          <span>Toko-Toko Saya</span>
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-[#1E40AF]">
                          {outletsCount}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenProfile('datadiri');
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center gap-2 text-left cursor-pointer"
                      >
                        <Building2 className="w-3.5 h-3.5 text-[#1E40AF]" />
                        <span>Data Diri &amp; Usaha</span>
                      </button>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center gap-2 text-left cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Keluar Akun</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-3 lg:px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-3.5 lg:px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-[#0E234E] text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                Daftar Gratis
              </button>
            </div>
          )}

          {/* Android / Mobile Three-Dots Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu navigasi'}
            className="md:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/12 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Android / Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden max-w-7xl mx-auto mt-2 pointer-events-auto rounded-2xl bg-white text-[#0E234E] shadow-xl border border-slate-200 p-3 space-y-2">
          {isSubPage && (
            <button
              type="button"
              onClick={() => handleBerandaLink('top')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF6FF] text-[#1E40AF] text-xs font-bold text-left cursor-pointer"
            >
              ← Kembali ke Beranda ({subPageTitle})
            </button>
          )}
          <div className="flex flex-col gap-1">
            {activeNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                  item.isActive
                    ? 'bg-[#0E234E] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {!isLoggedIn && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="py-2.5 rounded-xl bg-slate-100 text-[#0E234E] text-xs font-bold cursor-pointer"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('register');
                }}
                className="py-2.5 rounded-xl bg-[#1E40AF] text-white text-xs font-bold cursor-pointer"
              >
                Daftar Gratis
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
