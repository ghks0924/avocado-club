import React from 'react';
import { ModalWrapper } from './ModalWrapper';
import { ROLE_OPTIONS } from '../../constants/roles';

export function EditRoleModal({
  editRoleModal,
  setEditRoleModal,
  onSaveRole,
}) {
  const closeModal = () =>
    setEditRoleModal({ isOpen: false, player: null, selectedRole: 'REGULAR' });

  return (
    <ModalWrapper
      isOpen={editRoleModal.isOpen}
      onClose={closeModal}
      title="회원 등급 수정"
      maxWidthClass="max-w-sm"
    >
      <p className="text-sm text-avocado-muted mb-4 font-medium">
        <strong className="text-avocado-ink">{editRoleModal.player?.name}</strong> 부원의 동아리 등급 및 직급을 변경합니다.
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-avocado-olive mb-1.5">
            변경할 등급 선택
          </label>
          <select
            value={editRoleModal.selectedRole}
            onChange={(e) =>
              setEditRoleModal((prev) => ({
                ...prev,
                selectedRole: e.target.value,
              }))
            }
            className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="flex-1 bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink py-2.5 rounded-xl text-sm font-bold border border-avocado-sage transition-colors"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onSaveRole}
            className="flex-1 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory py-2.5 rounded-xl text-sm font-bold shadow-poster transition-colors"
          >
            등급 변경 저장
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}
