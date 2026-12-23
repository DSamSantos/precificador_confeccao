import { useState, useEffect } from 'preact/hooks';
import { createPortal } from 'preact/compat';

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
 */
export function Sheet({ open, onClose, title, children, className = '' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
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
      <div className={`sheet open ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby={title ? 'sheet-title' : undefined} onClick={handleWrapperClick}>
        <div className="sheet-content">
          {title && (
            <div className="sheet-header">
              <h2 id="sheet-title" className="text-title-md">{title}</h2>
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
