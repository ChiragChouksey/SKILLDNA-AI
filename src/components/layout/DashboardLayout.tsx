import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  ChevronDown,
  Compass,
  Dna,
  FileText,
  GraduationCap,
  HeartHandshake,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { BrandLogo } from '@/components/common/BrandLogo';
import { DemoBanner } from '@/components/common/DemoBanner';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { VoiceAssistant } from '@/components/common/VoiceAssistant';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/services/api';
import type { NotificationItem } from '@/types';

const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/transition-bridge', label: 'Transition Bridge', icon: Zap },
    ],
  },
  {
    label: 'Your skills',
    items: [
      { to: '/experience', label: 'My Experience', icon: Sparkles },
      { to: '/skilldna', label: 'SkillDNA Profile', icon: Dna },
      { to: '/skill-translator', label: 'Skill Translator', icon: Languages },
      { to: '/skill-evidence', label: 'Skill Evidence', icon: Star },
    ],
  },
  {
    label: 'Career exploration',
    items: [
      { to: '/career-match', label: 'Career Match', icon: Compass },
      { to: '/career-readiness', label: 'Career Readiness', icon: TrendingUp },
      { to: '/skill-gap', label: 'Skill Gap Analysis', icon: Target },
    ],
  },
  {
    label: 'Development',
    items: [
      { to: '/learning-roadmap', label: 'Learning Roadmap', icon: GraduationCap },
      { to: '/resume-builder', label: 'Resume Builder', icon: FileText },
      { to: '/mentorship', label: 'Mentorship', icon: Users },
      { to: '/opportunities', label: 'Opportunities', icon: Briefcase },
      { to: '/family-support', label: 'Family Support', icon: HeartHandshake },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const headerActionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerActionsRef.current && !headerActionsRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<NotificationItem[]>('/api/notifications')
      .then((data) => {
        if (active) setNotifications(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      toast.error('Failed to update notifications');
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PUT' });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out securely');
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('skill') && q.includes('gap')) navigate('/skill-gap');
    else if (q.includes('translat')) navigate('/skill-translator');
    else if (q.includes('evidenc')) navigate('/skill-evidence');
    else if (q.includes('readi')) navigate('/career-readiness');
    else if (q.includes('bridge') || q.includes('journey')) navigate('/transition-bridge');
    else if (q.includes('skill')) navigate('/skilldna');
    else if (q.includes('career') || q.includes('match')) navigate('/career-match');
    else if (q.includes('road') || q.includes('learn')) navigate('/learning-roadmap');
    else if (q.includes('resume')) navigate('/resume-builder');
    else if (q.includes('mentor')) navigate('/mentorship');
    else if (q.includes('opp') || q.includes('job') || q.includes('train')) navigate('/opportunities');
    else if (q.includes('exp')) navigate('/experience');
    else if (q.includes('set')) navigate('/settings');
    else if (q.includes('prof')) navigate('/profile');
    else navigate(`/opportunities?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const initials = (user?.fullName || 'User')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border-color)' }}
      >
        <div
          className="h-16 px-5 flex items-center justify-between shrink-0"
          style={{ borderBottom: '1px solid var(--border-color)' }}
        >
          <BrandLogo to="/dashboard" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Primary Sidebar">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p
                className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: 'var(--text-muted)' }}
              >
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}

          {user?.role === 'admin' && (
            <div>
              <p
                className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Administration
              </p>
              <NavLink
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span className="truncate">Admin Console</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--border-color)' }}>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--danger)';
              e.currentTarget.style.background = 'var(--danger-soft)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4"
          style={{
            background: 'color-mix(in srgb, var(--bg-primary) 94%, transparent)',
            borderBottom: '1px solid var(--border-color)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, careers, opportunities..."
                className="input-field pl-10 py-2"
                aria-label="Global search"
              />
            </form>
          </div>

          <div ref={headerActionsRef} className="flex items-center gap-2.5 relative">
            <ThemeToggle />

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileMenuOpen(false);
                }}
                className="relative p-2.5 rounded-lg transition-colors"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                }}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                    style={{ background: 'var(--accent-primary)' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 sm:w-96 p-4 z-50 rounded-xl"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div
                    className="flex items-center justify-between pb-2.5"
                    style={{ borderBottom: '1px solid var(--border-color)' }}
                  >
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-xs font-medium hover:underline"
                        style={{ color: 'var(--accent-secondary)' }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-[var(--border-color)]">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleMarkRead(n.id)}
                          className={`w-full text-left py-2.5 px-2 rounded-lg transition-colors hover:bg-[var(--bg-hover)] ${
                            n.isRead ? 'opacity-60' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                              {n.title}
                            </span>
                            {n.isDemo && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded"
                                style={{
                                  background: 'var(--bg-secondary)',
                                  border: '1px solid var(--border-color)',
                                  color: 'var(--text-muted)',
                                }}
                              >
                                Demo
                              </span>
                            )}
                          </div>
                          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-lg transition-colors"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                }}
                aria-label="User profile menu"
              >
                <div
                  className="w-7 h-7 rounded-md text-xs font-bold text-white flex items-center justify-center"
                  style={{ background: 'var(--accent-primary)' }}
                >
                  {initials}
                </div>
                <span
                  className="hidden sm:inline text-sm font-medium max-w-[140px] truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {user?.fullName}
                </span>
                <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 p-2 z-50 rounded-xl"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div className="px-3 py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {user?.fullName}
                    </p>
                    <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {user?.email}
                    </p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <User className="w-4 h-4" /> Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <ShieldAlert className="w-4 h-4" /> Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm mt-1 transition-colors"
                    style={{ color: 'var(--danger)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--danger-soft)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {isDemoMode && <DemoBanner />}
          {children}
        </main>
      </div>
      <VoiceAssistant />
    </div>
  );
}
