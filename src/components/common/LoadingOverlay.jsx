import React from 'react';
import { AvocadoMascot } from '../icons/AvocadoIllustrations';

export function LoadingOverlay({ isLoading }) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-avocado-ink/25 backdrop-blur-[2px] z-50 flex flex-col items-center justify-center gap-3">
      <div className="bg-avocado-ivory border-2 border-avocado-olive rounded-2xl px-6 py-5 shadow-poster-lg flex flex-col items-center gap-3">
        <AvocadoMascot className="w-14 h-14 animate-bounce" />
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-avocado-olive border-t-transparent" />
          <span className="text-sm font-bold text-avocado-ink">
            구글 시트 데이터 동기화 중...
          </span>
        </div>
      </div>
    </div>
  );
}
