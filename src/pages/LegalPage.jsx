import React from 'react';
import { Link } from 'react-router-dom';

export function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <div className="sf-card p-6 sm:p-8 space-y-4">
        <h1 className="sf-title text-2xl sm:text-3xl font-bold sf-grad">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="text-xs text-slate-400">Last updated: {new Date().toISOString().slice(0, 10)}</p>

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong>Skyforge Dash</strong> is a free-to-play browser game. We do not require accounts, passwords, email addresses, or payment details.
            </p>
            <p>
              <strong>Local Storage:</strong> Your Sky Shards, high score, unlocked ships, exhaust trails, upgrades, and daily mission progress are stored solely in your own browser&apos;s local storage and are never transmitted to our servers.
            </p>
            <p>
              <strong>Google AdSense &amp; Cookies:</strong> This website displays advertisements served by Google AdSense. Google and its partners may use cookies to serve ads based on a user&apos;s prior visits to this or other websites. You can manage or opt out of personalized advertising at{' '}
              <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-sky-300 underline">
                Google Ad Settings
              </a>.
            </p>
            <p>
              <strong>Third-Party Links:</strong> Our footer includes links to sister free-to-play browser games. Those sites maintain their own privacy notices.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              By accessing and playing <strong>Skyforge Dash</strong>, you agree to use the game solely for personal, non-commercial entertainment.
            </p>
            <p>
              All Sky Shards, ships, exhaust trails, and upgrades are purely virtual, non-transferable progress items with zero monetary value. There are no cash shops, deposits, or real-money payouts on this website.
            </p>
            <p>
              The service is provided &quot;as is&quot; without warranties of uninterrupted availability. Browser storage clearing will reset locally saved progress.
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-line">
          <Link to="/" className="sf-ghost text-xs">← Back to Skyforge Dash</Link>
        </div>
      </div>
    </div>
  );
}
