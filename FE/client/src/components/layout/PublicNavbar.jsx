import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Moon, Sun, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../assets/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { canAccessApp } = useAuth();
  const { isDark, toggleDarkLight } = useTheme();

  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-brand-600' : 'text-ink-muted hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/features" className={navClass}>
            Features
          </NavLink>
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navClass}>
            Contact
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleDarkLight}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2/70 text-ink-2 hover:border-line-dark transition-colors"
            aria-label="Toggle dark/light mode"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {canAccessApp ? (
            <Link to="/dashboard" className="sl-btn-primary">
              Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="sl-btn-secondary">
                Sign In
              </Link>
              <Link to="/signup" className="sl-btn-primary">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 py-4 space-y-3 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/features" className={navClass} onClick={() => setMobileOpen(false)}>
              Features
            </NavLink>
            <NavLink to="/about" className={navClass} onClick={() => setMobileOpen(false)}>
              About
            </NavLink>
            <NavLink to="/contact" className={navClass} onClick={() => setMobileOpen(false)}>
              Contact
            </NavLink>
          </div>
          {!canAccessApp && (
            <div className="flex gap-2 pt-2 border-t border-line">
              <Link to="/login" className="sl-btn-secondary flex-1" onClick={() => setMobileOpen(false)}>
                Sign In
              </Link>
              <Link to="/signup" className="sl-btn-primary flex-1" onClick={() => setMobileOpen(false)}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
