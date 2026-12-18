import React from 'react';
import { ModalWrapper } from './ModalWrapper';
import { ROLE_OPTIONS } from '../../constants/roles';
import { TIER_OPTIONS, isTierEligibleRole } from '../../constants/tiers';

export function EditRoleModal({
  editRoleModal,
  setEditRoleModal,
  onSaveRole,
}) {
  const closeModal = () =>
    setEditRoleModal({
      isOpen: false,
      player: null,
      selectedRole: 'REGULAR',
      selectedTier: '',
    });

  const tierEligible = isTierEligibleRole(editRoleModal.selectedRole);

  return (
    <ModalWrapper
      isOpen={editRoleModal.isOpen}
      onClose={closeModal}
      title="회원 등급 및 티어 수정"
      maxWidthClass="max-w-sm"
    >
      <p className="text-sm text-avocado-muted mb-4 font-medium">
        <strong className="text-avocado-ink">{editRoleModal.player?.name}</strong> 부원의 동아리 직급과 6개월 유지 티어를 수정합니다.
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-avocado-olive mb-1.5">
            동아리 직급/역할
          </label>
          <select
            value={editRoleModal.selectedRole}
            onChange={(e) => {
              const nextRole = e.target.value;
              setEditRoleModal((prev) => ({
                ...prev,
                selectedRole: nextRole,
                selectedTier: isTierEligibleRole(nextRole)
                  ? prev.selectedTier
                  : '',
              }));
            }}
            className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-avocado-olive mb-1.5">
            6개월 유지 랭킹 티어
          </label>
          <select
            value={tierEligible ? editRoleModal.selectedTier || '' : ''}
            disabled={!tierEligible}
            onChange={(e) =>
              setEditRoleModal((prev) => ({
                ...prev,
                selectedTier: e.target.value,
              }))
            }
            className={`w-full border-2 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none ${
              tierEligible
                ? 'bg-avocado-cream border-avocado-sage text-avocado-ink focus:border-avocado-olive'
                : 'bg-avocado-paper/70 border-avocado-sage/60 text-avocado-muted cursor-not-allowed'
            }`}
          >
            {TIER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {!tierEligible && (
            <p className="text-[11px] text-avocado-muted font-medium mt-1">
              준회원 및 게스트는 시즌 티어 배정 대상에서 제외됩니다.
            </p>
          )}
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
            변경 내용 저장
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}
