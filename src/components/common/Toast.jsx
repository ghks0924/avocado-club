import React from 'react';
import { AvocadoMascot } from '../icons/AvocadoIllustrations';

export function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 right-6 z-50 bg-avocado-olive text-avocado-ivory px-4 py-3 rounded-2xl shadow-poster-lg border-2 border-avocado-ink/80 flex items-center gap-2.5 text-sm font-bold animate-bounce"
      style={{ animationIterationCount: 1, animationDuration: '0.35s' }}
    >
      <AvocadoMascot className="w-6 h-6 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
