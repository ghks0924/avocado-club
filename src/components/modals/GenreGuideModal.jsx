import React from 'react';
import { ModalWrapper } from './ModalWrapper';
import { GENRE_GUIDES } from '../../constants/defaultGames';

export function GenreGuideModal({ isOpen, onClose }) {
  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="보드게임 장르 가이드"
      maxWidthClass="max-w-xl"
      headerTone="mustard"
    >
      <div className="space-y-4">
        {GENRE_GUIDES.map((guide) => (
          <div
            key={guide.title}
            className="p-3.5 rounded-xl bg-avocado-cream border border-avocado-sage"
          >
            <h4 className="font-bold text-sm text-avocado-olive mb-1">
              {guide.title}
            </h4>
            <p className="text-sm text-avocado-ink/85 leading-relaxed">
              {guide.desc}
            </p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory py-2.5 rounded-xl text-sm font-bold shadow-poster transition-colors"
      >
        설명 창 닫기
      </button>
    </ModalWrapper>
  );
}
