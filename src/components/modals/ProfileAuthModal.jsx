import React, { useState, useEffect } from 'react';
import { KeyRound, UserCheck } from 'lucide-react';
import { ModalWrapper } from './ModalWrapper';
import { getMemberDisplayInfo } from '../common/MemberBadge';

export function ProfileAuthModal({
  profileModal,
  setProfileModal,
  players,
  currentUserId,
  onSaveProfile,
  onLogoutProfile,
  pwChangeForm,
  setPwChangeForm,
  onUpdateMyPassword,
}) {
  const [modalTab, setModalTab] = useState('profile'); // 'profile' | 'password'

  useEffect(() => {
    if (profileModal.isOpen) {
      setModalTab('profile');
    }
  }, [profileModal.isOpen]);

  const closeModal = () =>
    setProfileModal({
      isOpen: false,
      selectedPlayerId: '',
      passwordInput: '',
      errorMsg: '',
      allowPasswordChange: false,
    });

  const canShowPasswordTab = Boolean(
    currentUserId && profileModal.allowPasswordChange
  );
  const currentUser = players.find((p) => p.id === currentUserId);

  return (
    <ModalWrapper
      isOpen={profileModal.isOpen}
      onClose={closeModal}
      title={
        modalTab === 'password' && canShowPasswordTab
          ? '내 개인 비밀번호 변경'
          : '내 프로필 기기 연동'
      }
    >
      {canShowPasswordTab && (
        <div className="flex gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage mb-5">
          <button
            type="button"
            onClick={() => setModalTab('profile')}
            className={`flex-1 py-2 rounded-lg text-xs font-extrabold transition-all ${
              modalTab === 'profile'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            👤 프로필 연동
          </button>
          <button
            type="button"
            onClick={() => setModalTab('password')}
            className={`flex-1 py-2 rounded-lg text-xs font-extrabold transition-all inline-flex items-center justify-center gap-1 ${
              modalTab === 'password'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>비밀번호 변경</span>
          </button>
        </div>
      )}

      {modalTab === 'password' && canShowPasswordTab ? (
        <form onSubmit={onUpdateMyPassword} className="space-y-4">
          <div className="bg-avocado-sage-soft border border-avocado-sage p-3 rounded-xl flex items-center justify-between text-xs">
            <span className="font-bold text-avocado-muted flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-avocado-olive" />
              <span>연동 프로필</span>
            </span>
            <span className="font-extrabold text-avocado-olive-dark">
              {currentUser?.name} ({getMemberDisplayInfo(currentUser).emojiLabel})
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              현재 비밀번호
            </label>
            <input
              type="password"
              required
              placeholder="기존 비밀번호 입력"
              value={pwChangeForm.currentPassword}
              onChange={(e) =>
                setPwChangeForm((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                  errorMsg: '',
                }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-2.5 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              새 비밀번호
            </label>
            <input
              type="password"
              required
              placeholder="변경할 새 비밀번호 입력"
              value={pwChangeForm.newPassword}
              onChange={(e) =>
                setPwChangeForm((prev) => ({
                  ...prev,
                  newPassword: e.target.value,
                  errorMsg: '',
                }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-2.5 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              새 비밀번호 확인
            </label>
            <input
              type="password"
              required
              placeholder="새 비밀번호 다시 기입"
              value={pwChangeForm.confirmPassword}
              onChange={(e) =>
                setPwChangeForm((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                  errorMsg: '',
                }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-2.5 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>

          {pwChangeForm.errorMsg && (
            <p className="text-rose-600 text-xs font-bold">
              {pwChangeForm.errorMsg}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink py-2.5 rounded-xl text-sm font-bold border border-avocado-sage transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory py-2.5 rounded-xl text-sm font-bold shadow-poster transition-colors"
            >
              비밀번호 저장
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-sm text-avocado-muted mb-5 leading-relaxed font-medium">
            목록에서 본인의 이름을 선택하고 개인 비밀번호를 입력해 주세요. 한 번 인증하면 이 브라우저에서{' '}
            <strong className="text-avocado-olive">1년간 로그인이 유지</strong>됩니다.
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
                    {p.name} ({getMemberDisplayInfo(p).emojiLabel})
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
              <p className="text-rose-600 text-xs font-bold">
                {profileModal.errorMsg}
              </p>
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
        </>
      )}
    </ModalWrapper>
  );
}
