import { Link } from 'react-router-dom';
import { BrandLogo } from '../../assets/BrandLogo';

export function PublicFooter() {
  
  return (
    <footer className="border-t border-line bg-surface py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          
          <div className="md:col-span-1">
            <BrandLogo />
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Personal finance intelligence & subscription leak detection built to help you keep more of what you earn.
            </p>
          </div>
          
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link to="/features" className="hover:text-brand-600">Features</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link></li>
              <li><Link to="/analytics" className="hover:text-brand-600">Analytics & Reports</Link></li>
              <li><Link to="/optimizer" className="hover:text-brand-600">Cost Leak Detector</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Company</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link to="/about" className="hover:text-brand-600">About</Link></li>
              <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link to="/login" className="hover:text-brand-600">Sign In</Link></li>
              <li><Link to="/signup" className="hover:text-brand-600">Create Account</Link></li>
              <li><Link to="/profile" className="hover:text-brand-600">Profile & Settings</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SpendLens. All rights reserved.</p>
          <p>Track smarter. Cut leaks. Build wealth.</p>
        </div>
        
      </div>
    </footer>
  );
}
