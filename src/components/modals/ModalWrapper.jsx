import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function ModalWrapper({
  isOpen,
  onClose,
  title,
  maxWidthClass = 'max-w-md',
  headerTone = 'olive',
  children,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const headerClass =
    headerTone === 'mustard'
      ? 'bg-avocado-mustard text-avocado-ink'
      : 'bg-avocado-olive text-avocado-ivory';

  return (
    <div
      className="fixed inset-0 bg-avocado-ink/45 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-avocado-ivory border-2 border-avocado-olive rounded-2xl ${maxWidthClass} w-full shadow-poster-lg overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`px-5 py-3.5 flex items-center justify-between border-b-2 border-avocado-olive/20 ${headerClass}`}>
          <h3 className="font-display text-lg tracking-wide">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="p-1 rounded-lg hover:bg-black/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
