import React from 'react';
import { ModalWrapper } from './ModalWrapper';

export function ConfirmModal({ confirmModal, onClose }) {
  return (
    <ModalWrapper
      isOpen={confirmModal.isOpen}
      onClose={onClose}
      title={`⚠️ ${confirmModal.title}`}
      headerTone="mustard"
    >
      <p className="text-sm text-avocado-ink mb-6 leading-relaxed font-medium">
        {confirmModal.message}
      </p>
      <div className="flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-xl bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink text-sm font-bold border border-avocado-sage transition-colors"
        >
          취소
        </button>
        <button
          type="button"
          onClick={confirmModal.onConfirm}
          className="px-5 py-2.5 rounded-xl bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-sm font-bold shadow-poster transition-colors"
        >
          확인
        </button>
      </div>
    </ModalWrapper>
  );
}
