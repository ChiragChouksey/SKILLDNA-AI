import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const scrollOrLink = (id: string) => {
    setMobileOpen(false);
    if (isHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        background: 'color-mix(in srgb, var(--bg-primary) 94%, transparent)',
        borderColor: 'var(--border-color)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <BrandLogo to="/" />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          <Link
            to="/"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Home
          </Link>
          {isHome ? (
            <>
              <button
                type="button"
                onClick={() => scrollOrLink('how-it-works')}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollOrLink('features')}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Features
              </button>
              <Link
                to="/opportunities"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Career Opportunities
              </Link>
              <button
                type="button"
                onClick={() => scrollOrLink('about')}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                About Us
              </button>
              <Link
                to="/contact"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Contact Us
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/#how-it-works"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                How It Works
              </Link>
              <Link
                to="/#features"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Features
              </Link>
              <Link
                to="/opportunities"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Career Opportunities
              </Link>
              <Link
                to="/#about"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Contact Us
              </Link>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-1"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
        >
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Home
          </Link>
          <Link
            to="/#how-it-works"
            onClick={() => scrollOrLink('how-it-works')}
            className="block px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            How It Works
          </Link>
          <Link
            to="/#features"
            onClick={() => scrollOrLink('features')}
            className="block px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            Features
          </Link>
          <Link
            to="/opportunities"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            Career Opportunities
          </Link>
          <Link
            to="/#about"
            onClick={() => scrollOrLink('about')}
            className="block px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            About Us
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            Contact Us
          </Link>
          <div className="pt-3 mt-2 flex flex-col gap-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
