import React from 'react';
import { ModalWrapper } from './ModalWrapper';
import { AvocadoMascot } from '../icons/AvocadoIllustrations';

export function FunAlertModal({ funAlertModal, onClose }) {
  return (
    <ModalWrapper
      isOpen={funAlertModal.isOpen}
      onClose={onClose}
      title="접근 권한 안내"
      maxWidthClass="max-w-sm"
    >
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <AvocadoMascot className="w-16 h-16" />
        </div>
        <p className="text-sm text-avocado-ink leading-relaxed whitespace-pre-line font-medium">
          {funAlertModal.message}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="w-full bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory py-3 rounded-xl text-sm font-bold shadow-poster transition-colors"
        >
          확인했습니다
        </button>
      </div>
    </ModalWrapper>
  );
}
