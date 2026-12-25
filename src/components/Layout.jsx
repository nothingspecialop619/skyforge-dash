import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Play } from 'lucide-react';
import { GoogleSaveButton } from './GoogleSaveButton';

export function Layout({ children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-deep/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Skyforge Dash" className="h-9 w-9" />
            <div className="leading-none">
              <div className="sf-title text-sm sm:text-base font-extrabold tracking-widest sf-grad">SKYFORGE DASH</div>
              <div className="text-[10px] tracking-[0.2em] text-slate-400 uppercase mt-0.5">Boss Sky Runner</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {[['/', 'Home'], ['/hangar', 'Hangar & Upgrades'], ['/guide', 'Pilot Guide']].map(([to, lbl]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `px-3.5 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-pulse/20 text-sky-200 border border-pulse/40' : 'text-slate-300 hover:text-white'}`}>{lbl}</NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <GoogleSaveButton />
            <Link to="/play" className="sf-btn py-2 px-4 text-xs sm:text-sm"><Play className="w-3.5 h-3.5 fill-current" /> Launch</Link>
          </div>
        </div>
        <nav className="flex md:hidden items-center justify-center gap-1 border-t border-line/60 px-3 py-1.5 bg-deep/90">
          {[['/', 'Home'], ['/hangar', 'Hangar'], ['/guide', 'Guide']].map(([to, lbl]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex-1 text-center px-2.5 py-1.5 rounded-lg text-xs font-medium ${isActive ? 'bg-pulse/20 text-sky-200 border border-pulse/40' : 'text-slate-300 hover:text-white'}`}>{lbl}</NavLink>
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-16 border-t border-line bg-hull/70">
        <div className="mx-auto max-w-7xl px-4 py-10 grid sm:grid-cols-3 gap-8 text-xs text-slate-400">
          <div className="space-y-2">
            <div className="sf-title text-sm font-bold sf-grad">SKYFORGE DASH</div>
            <p>High-speed 60fps sci-fi runner with 4 sky zones, Sentinel Boss Drones, Hyper-Dash, daily missions, and free aircraft upgrades. Zero login, zero shop payments.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="font-semibold text-slate-200 uppercase text-[11px] mb-1">Explore</div>
            <Link to="/play" className="hover:text-sky-300">Play Skyforge Dash</Link>
            <Link to="/hangar" className="hover:text-sky-300">Hangar, Ships & Trails</Link>
            <Link to="/guide" className="hover:text-sky-300">Boss & Upgrade Guide</Link>
            <Link to="/privacy" className="hover:text-sky-300">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-sky-300">Terms of Service</Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="font-semibold text-slate-200 uppercase text-[11px] mb-1">More Free Games</div>
            <a href="https://asterion-zone.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-sky-300">Asterion Zone (Battle Royale) ↗</a>
            <a href="https://ember-realm.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-sky-300">Ember Realm (Fantasy RPG) ↗</a>
            <a href="https://crown-merge-lab.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-sky-300">Crown Merge Lab (2048 Suite) ↗</a>
            <a href="https://dhan-kuber-rummy-live.vercel.app/games" target="_blank" rel="noopener noreferrer" className="hover:text-sky-300">Dhan Kuber 9-Game Hub ↗</a>
          </div>
        </div>
        <div className="border-t border-line/60 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} Skyforge Dash • 100% Free Browser Game • Supported by Google AdSense
        </div>
      </footer>
    </div>
  );
}
