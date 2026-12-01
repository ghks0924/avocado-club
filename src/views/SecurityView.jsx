import React from 'react';
import { KeyRound, Lock, UserCheck } from 'lucide-react';
import { ROLES } from '../constants/roles';

export function SecurityView({
  currentUserId,
  players,
  pwChangeForm,
  setPwChangeForm,
  onUpdateMyPassword,
  onAuthToggle,
}) {
  const currentUser = players.find((p) => p.id === currentUserId);

  return (
    <div className="max-w-lg mx-auto bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
      <div className="px-6 py-4 bg-avocado-olive text-avocado-ivory flex items-center gap-2.5">
        <KeyRound className="w-5 h-5 text-avocado-mustard" />
        <h2 className="font-display text-xl tracking-wide">내 개인 비밀번호 변경</h2>
      </div>

      <div className="p-6 lg:p-8 space-y-5">
        <p className="text-sm text-avocado-muted leading-relaxed font-medium">
          개인 연동 프로필 계정의 자격 비밀번호를 안전하게 변경할 수 있습니다.
        </p>

        {currentUserId ? (
          <form onSubmit={onUpdateMyPassword} className="space-y-4">
            <div className="bg-avocado-sage-soft border-2 border-avocado-sage p-3.5 rounded-xl flex items-center justify-between text-sm">
              <span className="font-bold text-avocado-muted flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-avocado-olive" />
                <span>대상 연동 프로필</span>
              </span>
              <span className="font-extrabold text-avocado-olive-dark">
                {currentUser?.name} ({ROLES[currentUser?.role]?.emojiLabel || '게스트'})
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-avocado-olive mb-1.5">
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
                className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-3 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-avocado-olive mb-1.5">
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
                className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-3 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-avocado-olive mb-1.5">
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
                className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-3 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
              />
            </div>

            {pwChangeForm.errorMsg && (
              <p className="text-rose-600 text-xs font-bold">
                {pwChangeForm.errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory font-bold text-sm py-3.5 rounded-xl shadow-poster transition-colors"
            >
              자격 비밀번호 저장 및 확정
            </button>
          </form>
        ) : (
          <div className="bg-avocado-mustard-soft border-2 border-avocado-mustard/70 p-6 rounded-2xl text-center space-y-3">
            <Lock className="w-8 h-8 mx-auto text-[#8B6208]" />
            <p className="text-sm text-[#7C590A] font-bold leading-relaxed">
              개인 비밀번호를 변경하시려면 먼저 상단의 [프로필 연동] 버튼을 통해 회원 본인 인증을 진행해 주셔야 합니다.
            </p>
            <button
              type="button"
              onClick={onAuthToggle}
              className="bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory px-5 py-2.5 rounded-xl text-xs font-bold shadow-poster transition-colors"
            >
              프로필 연동하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
