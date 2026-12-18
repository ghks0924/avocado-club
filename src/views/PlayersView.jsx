import React from 'react';
import { UserPlus, Lock, Pencil, Trash2 } from 'lucide-react';
import { ROLES, ROLE_OPTIONS } from '../constants/roles';
import { formatDate } from '../utils/dateUtils';
import { getPlayerStats } from '../utils/statsUtils';
import { TierBadge } from '../components/common/TierBadge';

const FILTER_OPTIONS = [
  { key: 'ALL', label: '전체' },
  { key: 'REGULAR', label: '정회원' },
  { key: 'ASSOCIATE', label: '준회원' },
  { key: 'GUEST', label: '게스트' },
];

export function PlayersView({
  filteredPlayers,
  memberFilter,
  setMemberFilter,
  authLevel,
  newPlayerName,
  setNewPlayerName,
  newPlayerRole,
  setNewPlayerRole,
  onAddPlayer,
  onOpenEditRoleModal,
  onDeletePlayer,
  onAuthToggle,
  sessions,
}) {
  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm">
              동아리 회원 관리
            </span>
            <span className="text-xs font-extrabold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1 rounded-full border border-avocado-sage tabular-nums">
              {filteredPlayers.length}명
            </span>
          </div>
          <p className="text-xs text-avocado-muted font-medium mt-1.5">
            등급별 부원 목록을 확인하고 개인별 활동 전적을 조회할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setMemberFilter(opt.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                memberFilter === opt.key
                  ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                  : 'text-avocado-muted hover:text-avocado-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Add Member Form (4 cols) */}
        <section className="xl:col-span-4 bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster space-y-4">
          <div className="flex justify-between items-center border-b border-avocado-sage/70 pb-3">
            <h2 className="font-display text-lg text-avocado-ink flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-avocado-olive" />
              <span>신규 회원 등록</span>
            </h2>
            {authLevel !== 'ADMIN' && (
              <span className="text-rose-700 bg-rose-50 text-xs font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
                운영진 전용
              </span>
            )}
          </div>

          {authLevel === 'ADMIN' ? (
            <form onSubmit={onAddPlayer} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                  회원 이름 (닉네임)
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 홍길동 대리"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                  동아리 직급/역할 설정
                </label>
                <select
                  value={newPlayerRole}
                  onChange={(e) => setNewPlayerRole(e.target.value)}
                  className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory font-bold text-sm py-3 rounded-xl shadow-poster transition-colors"
              >
                회원 등록 완료
              </button>
            </form>
          ) : (
            <div className="text-center py-8 bg-avocado-cream/80 rounded-xl border-2 border-dashed border-avocado-sage p-4 space-y-3">
              <Lock className="w-7 h-7 mx-auto text-avocado-muted" />
              <p className="text-xs text-avocado-muted font-semibold leading-relaxed">
                회원 등록 및 등급 수정 권한은 회장 또는 총무 로그인 상태에서만 가능합니다.
              </p>
              <button
                type="button"
                onClick={onAuthToggle}
                className="text-xs font-extrabold bg-avocado-mustard-soft text-[#7C590A] px-4 py-2 rounded-xl border border-avocado-mustard hover:bg-avocado-mustard/30 transition-colors"
              >
                운영진 로그인
              </button>
            </div>
          )}
        </section>

        {/* Right: Players Cards Grid (8 cols) */}
        <section className="xl:col-span-8">
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
            {filteredPlayers.map((p) => {
              const stats = getPlayerStats(p.id, sessions);
              const winRate = stats.playCount
                ? Math.round((stats.wins / stats.playCount) * 100)
                : 0;

              return (
                <div
                  key={p.id}
                  className="bg-avocado-ivory border-2 border-avocado-sage p-4 rounded-2xl shadow-poster hover:border-avocado-olive transition-all flex flex-col justify-between gap-3.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="font-extrabold text-avocado-ink text-base truncate">
                        {p.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                            ROLES[p.role]?.badgeColor
                          }`}
                        >
                          {ROLES[p.role]?.emojiLabel}
                        </span>
                        <TierBadge tier={p.tier} size="xs" />
                      </div>
                      <div className="text-xs text-avocado-muted mt-1.5 tabular-nums">
                        가입일: {formatDate(p.joinDate) || '기본'}
                      </div>
                    </div>

                    {authLevel === 'ADMIN' && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenEditRoleModal(p)}
                          className="text-xs text-avocado-olive-dark font-bold bg-avocado-sage-soft hover:bg-avocado-sage/60 px-2.5 py-1 rounded-lg border border-avocado-sage inline-flex items-center gap-1 transition-colors"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>수정</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePlayer(p)}
                          className="text-xs text-rose-600 font-bold hover:bg-rose-50 px-2 py-1 rounded-lg inline-flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>삭제</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-avocado-sage/60 text-center bg-avocado-cream/80 p-2.5 rounded-xl tabular-nums">
                    <div>
                      <div className="font-bold text-avocado-muted text-[11px]">총점</div>
                      <div className="text-sm font-extrabold text-avocado-olive mt-0.5">
                        {stats.totalPoints}점
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-avocado-muted text-[11px]">참여</div>
                      <div className="text-sm font-extrabold text-avocado-ink mt-0.5">
                        {stats.playCount}회
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-avocado-muted text-[11px]">승률</div>
                      <div className="text-sm font-extrabold text-[#8B6208] mt-0.5">
                        {winRate}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredPlayers.length === 0 && (
              <div className="col-span-full bg-avocado-ivory border-2 border-dashed border-avocado-sage rounded-2xl p-12 text-center text-sm font-bold text-avocado-muted">
                해당 등급에 등록된 회원이 없습니다.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
