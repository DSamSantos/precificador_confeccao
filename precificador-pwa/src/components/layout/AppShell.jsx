import { Component } from 'preact';
import Header from './Header';
import FooterNav from './FooterNav';
import SunsetStripe from './SunsetStripe';
import { useTheme } from '@hooks/useTheme';

export default function AppShell({ children }) {
  useTheme(); // Initialize theme system

  return (
    <div class="app-shell">
      <Header />
      <main class="app-main" role="main">
        {children}
      </main>
      <SunsetStripe />
      <FooterNav />
      {/* Toast container - managed by useToast hook */}
      <div class="toast-container" id="toast-container" aria-live="polite" aria-atomic="true"></div>
    </div>
  );
}