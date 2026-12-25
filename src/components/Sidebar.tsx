import {
  LayoutDashboard,
  Users,
  Lightbulb,
  FileText,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { NavPage, UserProfile } from '../types';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  onCloseMobile: () => void;
  profile: UserProfile | null;
  onLogout: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'competitors', label: 'Competitors', icon: Users },
  { id: 'insights', label: 'Market Insights', icon: Lightbulb },
  { id: 'reports', label: 'Reports', icon: FileText },
];

export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#4169E1" />
      <path
        d="M9 21L14.5 11L19.5 17L23.5 11.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="11.5" r="2" fill="#FFFFFF" />
    </svg>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SQ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
  profile,
  onLogout,
}: SidebarProps) {
  const handleNavClick = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const displayName = profile?.fullName || 'StratIQ User';
  const displayEmail = profile?.email || '';
  const initials = getInitials(displayName);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2.5 bg-deep-navy text-pure-white border-b border-neutral-20 sticky top-0 z-30">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-2 focus-visible:outline-electric-blue rounded"
        >
          <BrandLogo size={28} />
          <span className="text-[15px] font-semibold leading-tight text-pure-white whitespace-nowrap shrink-0">
            StratIQ
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          className="p-2 rounded text-pure-white hover:bg-neutral-20 transition-colors"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-deep-navy/50 z-40"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Compact Left Sidebar (Dark) */}
      <aside
        aria-label="Sidebar"
        className={`${
          mobileOpen ? 'flex' : 'hidden'
        } lg:flex flex-col w-60 shrink-0 min-h-screen lg:h-screen bg-deep-navy text-pure-white border-r border-neutral-20 justify-between fixed lg:sticky top-0 left-0 z-50 lg:z-20`}
      >
        <div className="p-6 flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNavClick('overview')}
              className="flex items-center gap-2.5 text-left rounded"
            >
              <BrandLogo size={32} />
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold text-pure-white leading-tight whitespace-nowrap">
                  StratIQ
                </span>
                <span className="text-[12px] font-medium text-neutral-70 leading-tight whitespace-nowrap">
                  Market Research
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="lg:hidden p-1 rounded text-neutral-70 hover:text-pure-white hover:bg-neutral-20 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Primary Navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-[14px] font-medium transition-colors text-left whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-electric-blue text-pure-white'
                      : 'text-neutral-70 hover:bg-neutral-20 hover:text-pure-white'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile Footer */}
        <div className="p-5 border-t border-neutral-20 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-electric-blue text-pure-white flex items-center justify-center shrink-0">
              <span className="text-[12px] font-medium">{initials}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[14px] font-semibold text-pure-white truncate">
                {displayName}
              </span>
              <span className="text-[12px] font-medium text-neutral-70 truncate">
                {displayEmail || profile?.jobTitle || 'Growth Analyst'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-[13px] font-medium text-neutral-70 border border-neutral-20 hover:bg-neutral-20 hover:text-pure-white transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
