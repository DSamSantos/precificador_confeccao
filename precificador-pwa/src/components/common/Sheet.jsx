import { useState, useEffect, useRef } from 'preact/hooks';
import { createPortal } from 'preact/compat';

let lastFocusedElement = null;
let scrollBarWidth = 0;

/**
 * Sheet Backdrop — no pointer events, click handled by Sheet wrapper
 */
export function SheetBackdrop({ open }) {
  if (!open) return null;

  return (
    <div
      className="sheet-backdrop open"
      aria-hidden="true"
    />
  );
}

/**
 * Bottom Sheet — Native feel with drag handle
 * Accessibility: focus trap, initial focus, focus restoration, scroll lock,
 * unique aria-labelledby, Escape to close.
 */
export function Sheet({ open, onClose, title, children, className = '' }) {
  const sheetRef = useRef(null);
  const titleId = useRef(`sheet-title-${Math.random().toString(36).slice(2, 9)}`);

  // Focus trap + scroll lock on open
  useEffect(() => {
    if (!open) return undefined;

    // Save last focused element for restoration
    lastFocusedElement = document.activeElement;

    // Scroll lock
    const scrollBarWidthVal = window.innerWidth - document.documentElement.clientWidth;
    scrollBarWidth = scrollBarWidthVal;
    if (scrollBarWidthVal > 0) {
      document.body.style.paddingRight = `${scrollBarWidthVal}px`;
    }
    document.body.style.overflow = 'hidden';

    // Escape to close
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
      // Tab trap: cycle focus within the sheet
      if (e.key === 'Tab') {
        const sheet = sheetRef.current;
        if (!sheet) return;
        const focusable = sheet.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // Initial focus: move focus to the sheet container (or close button)
    const sheet = sheetRef.current;
    if (sheet) {
      sheet.setAttribute('tabindex', '-1');
      sheet.focus({ preventScroll: true });
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore scroll
      document.body.style.overflow = '';
      if (scrollBarWidth > 0) {
        document.body.style.paddingRight = '';
      }
      // Restore focus
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
      lastFocusedElement = null;
    };
  }, [open, onClose]);

  if (!open) return null;

  // Click on the sheet surface (outside its content) closes it
  const handleWrapperClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose?.();
    }
  };

  const sheetContent = (
    <>
      <div className="sheet-backdrop open" aria-hidden="true" onClick={onClose} />
      <div
        ref={sheetRef}
        className={`sheet open ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId.current}
        onClick={handleWrapperClick}
      >
        <div className="sheet-content">
          {title && (
            <div className="sheet-header">
              <h2 id={titleId.current} className="text-title-md">{title}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fechar">×</button>
            </div>
          )}
          {children}
        </div>
      </div>
    </>
  );

  return createPortal(sheetContent, document.body);
}

/**
 * Sheet Trigger — Button that opens a sheet
 */
export function SheetTrigger({ children, sheetContent, title, ...props }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        {...props}
      >
        {children}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        {sheetContent}
      </Sheet>
    </>
  );
}
