import React from 'react';
import { ModalWrapper } from './ModalWrapper';
import { ROLES } from '../../constants/roles';

export function ProfileAuthModal({
  profileModal,
  setProfileModal,
  players,
  currentUserId,
  onSaveProfile,
  onLogoutProfile,
}) {
  const closeModal = () =>
    setProfileModal({
      isOpen: false,
      selectedPlayerId: '',
      passwordInput: '',
      errorMsg: '',
    });

  return (
    <ModalWrapper
      isOpen={profileModal.isOpen}
      onClose={closeModal}
      title="내 프로필 기기 연동"
    >
      <p className="text-sm text-avocado-muted mb-5 leading-relaxed font-medium">
        목록에서 본인의 이름을 선택하고 개인 비밀번호를 입력해 주세요. 한 번 인증하면 이 브라우저에서 <strong className="text-avocado-olive">1년간 로그인이 유지</strong>됩니다.
      </p>

      <form onSubmit={onSaveProfile} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-avocado-olive mb-1.5">
            멤버 선택
          </label>
          <select
            value={profileModal.selectedPlayerId}
            onChange={(e) =>
              setProfileModal((prev) => ({
                ...prev,
                selectedPlayerId: e.target.value,
                errorMsg: '',
              }))
            }
            className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
            required
          >
            <option value="">-- 내 이름 선택 --</option>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({ROLES[p.role]?.emojiLabel || '👤 게스트'})
              </option>
            ))}
          </select>
        </div>

        {profileModal.selectedPlayerId && (
          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1.5">
              개인 비밀번호
            </label>
            <input
              type="password"
              required
              placeholder="개인 비밀번호 입력 (초기 비밀번호: 1234)"
              value={profileModal.passwordInput}
              onChange={(e) =>
                setProfileModal((prev) => ({
                  ...prev,
                  passwordInput: e.target.value,
                  errorMsg: '',
                }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-2.5 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>
        )}

        {profileModal.errorMsg && (
          <p className="text-rose-600 text-xs font-bold">{profileModal.errorMsg}</p>
        )}

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="flex-1 bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink py-2.5 rounded-xl text-sm font-bold border border-avocado-sage transition-colors"
          >
            취소
          </button>
          {currentUserId && (
            <button
              type="button"
              onClick={onLogoutProfile}
              className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-700 py-2.5 rounded-xl text-sm font-bold border border-rose-200 transition-colors"
            >
              연동 해제
            </button>
          )}
          <button
            type="submit"
            className="flex-1 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory py-2.5 rounded-xl text-sm font-bold shadow-poster transition-colors"
          >
            인증 완료
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}
