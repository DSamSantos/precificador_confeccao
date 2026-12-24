import { Component } from 'preact';
import Header from './Header';
import FooterNav from './FooterNav';
import SunsetStripe from './SunsetStripe';
import { useTheme } from '@hooks/useTheme';
import { ToastContainer } from '@components/common/Toast';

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
      <ToastContainer />
    </div>
  );
}