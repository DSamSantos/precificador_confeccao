import { Component } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { createPortal } from 'preact/compat';

let toastId = 0;
const toasts = [];

/**
 * Toast Container — Renders all toasts
 */
export function ToastContainer() {
  const [activeToasts, setActiveToasts] = useState([]);

  useEffect(() => {
    const unsubscribe = () => { /* no-op for now */ };
    // In a real app, you'd subscribe to a global toast store
    return unsubscribe;
  }, []);

  return (
    <div className="toast-container" id="toast-container" aria-live="polite" aria-atomic="true">
      {activeToasts.map(toast => (
        <Toast key={toast.id} {...toast} />
      ))}
    </div>
  );
}

/**
 * Individual Toast
 */
export function Toast({ id, message, type = 'info', duration = 4000, onClose }) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => { setVisible(false); onClose?.(id); }, 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [id]);

  if (!visible && exiting) return null;

  const typeClasses = {
    success: 'success',
    error: 'error',
    warning: 'warning',
    info: 'info'
  };

  const icons = {
    success: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
    error: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>,
    warning: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
    info: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
  };

  return (
    <div
      className={`toast ${typeClasses[type] || ''} ${exiting ? 'exiting' : ''} show`}
      role="alert"
      aria-live="polite"
    >
      <span className="toast-icon" aria-hidden="true">{icons[type] || icons.info}</span>
      <span className="toast-message">{message}</span>
      <button type="button" className="btn-ghost btn-sm" onClick={() => { setExiting(true); onClose?.(id); }} aria-label="Fechar">
        ×
      </button>
    </div>
  );
}

/**
 * Toast Hook — Simple API for showing toasts
 */
export function useToast() {
  const showToast = (message, type = 'info', duration = 4000) => {
    const id = ++toastId;
    // In a real implementation, this would update a global signal
    console.log(`[Toast] ${type}: ${message}`);
    return id;
  };

  return { showToast, success: (msg) => showToast(msg, 'success'), error: (msg) => showToast(msg, 'error'), warning: (msg) => showToast(msg, 'warning'), info: (msg) => showToast(msg, 'info') };
}