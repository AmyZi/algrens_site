'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import CarDetailView from '@/components/CarDetailView';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Only ever rendered after a click, so there is no server render to match.
export default function CarModal({ car, similar = [], onClose, onSelect }) {
  const overlayRef = useRef(null);
  const dialogRef  = useRef(null);
  const closeRef   = useRef(onClose);
  closeRef.current = onClose;

  // Lock page scroll, move focus in, put it back on close.
  useEffect(() => {
    const trigger = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const htmlOverflow = document.documentElement.style.overflow;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    // html has overflow-x:hidden globally, so it (not body) holds the viewport scroll
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    dialogRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current?.(); return; }
      if (e.key !== 'Tab') return;
      const nodes = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last  = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      if (trigger instanceof HTMLElement && document.contains(trigger)) trigger.focus();
    };
  }, []);

  // Switching to a similar car: back to the top.
  useEffect(() => {
    dialogRef.current?.scrollTo({ top: 0 });
  }, [car.id]);

  return createPortal(
    <div
      ref={overlayRef}
      className="cmodal"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={dialogRef}
        className="cmodal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cdv-title"
        tabIndex={-1}
      >
        <div className="cmodal__bar">
          <button type="button" className="cmodal__close" onClick={onClose} aria-label="Stäng">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <CarDetailView key={car.id} car={car} variant="modal" similar={similar} onSelectSimilar={onSelect} />
      </div>
    </div>,
    document.body
  );
}