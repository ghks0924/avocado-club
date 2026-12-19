import React, { useMemo } from 'react';
import { Check, Lock, Save, Users, Trophy } from 'lucide-react';
import { ROLES, sortPlayersByRole } from '../constants/roles';

export function RecordView({
  authLevel,
  sessionDate,
  setSessionDate,
  sessionIsPromotion,
  setSessionIsPromotion,
  sessionPromotionMonth,
  setSessionPromotionMonth,
  sessionPromotionWeek,
  setSessionPromotionWeek,
  games,
  selectedGameId,
  setSelectedGameId,
  playCount,
  setPlayCount,
  players,
  selectedPlayers,
  onPlayerCheckbox,
  activeRound,
  setActiveRound,
  roundScores,
  onRoundScoreChange,
  onSaveSession,
  onRequireAuthToast,
}) {
  const currentGame = games.find((g) => g.id === selectedGameId);
  const sortedPlayers = useMemo(() => sortPlayersByRole(players), [players]);
  const orderedSelectedPlayers = useMemo(
    () =>
      sortPlayersByRole(
        selectedPlayers
          .map((pId) => players.find((player) => player.id === pId))
          .filter(Boolean)
      ),
    [selectedPlayers, players]
  );

  return (
    <div className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
      {/* Banner Header */}
      <div className="px-6 py-4 bg-avocado-paper/75 border-b-2 border-avocado-sage flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm tracking-wide">
            경기 세션 등록 워크스페이스
          </span>
          <p className="text-xs text-avocado-muted font-medium mt-1.5">
            플레이한 보드게임과 참가자를 선택한 뒤, 회차별 획득 점수를 입력하면 자동으로 순위가 계산됩니다.
          </p>
        </div>

        {authLevel === 'GUEST' && (
          <span className="inline-flex items-center gap-1.5 text-rose-700 text-xs font-bold bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
            <Lock className="w-3.5 h-3.5" />
            <span>편집 불가 (정회원 인증 필요)</span>
          </span>
        )}
      </div>

      <div className="p-6 space-y-6">
        {authLevel === 'GUEST' && (
          <div className="bg-avocado-mustard-soft border-2 border-avocado-mustard/70 rounded-xl p-4 text-sm text-[#7C590A] font-bold">
            현재 조회 전용 게스트 모드입니다. 경기 기록을 저장하려면 우측 상단의 [프로필 연동]을 통해 정회원 인증을 완료해 주세요.
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Setup & Players (5 cols) */}
          <div className="xl:col-span-5 space-y-5 bg-avocado-cream/80 p-5 rounded-2xl border-2 border-avocado-sage/80">
            <div className="flex items-center gap-2 border-b border-avocado-sage/70 pb-3">
              <span className="w-6 h-6 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm flex items-center justify-center">
                1
              </span>
              <h2 className="font-display text-lg text-avocado-ink">
                기본 정보 및 참가자 설정
              </h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                플레이 일자
              </label>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => {
                  const nextDate = e.target.value;
                  setSessionDate(nextDate);
                  if (nextDate && nextDate.length >= 7) {
                    setSessionPromotionMonth(nextDate.slice(0, 7));
                  }
                }}
                className="w-full bg-avocado-ivory border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive cursor-pointer"
              />
            </div>

            {/* 승급전 여부 & 월/차수 */}
            <div className="bg-avocado-mustard-soft/75 border-2 border-avocado-mustard/60 rounded-xl p-3.5 space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sessionIsPromotion}
                  onChange={(e) => setSessionIsPromotion(e.target.checked)}
                  className="w-4 h-4 accent-[#546D31]"
                />
                <span className="text-xs sm:text-sm font-extrabold text-[#7C590A] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#8B6208]" />
                  <span>승급전 경기로 기록 (한 달 4회 종합 합산)</span>
                </span>
              </label>

              {sessionIsPromotion && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7C590A] mb-1">
                      승급전 대상 월
                    </label>
                    <input
                      type="month"
                      value={sessionPromotionMonth}
                      onChange={(e) => setSessionPromotionMonth(e.target.value)}
                      className="w-full bg-avocado-ivory border border-avocado-mustard rounded-lg px-2.5 py-1.5 text-xs font-extrabold text-avocado-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7C590A] mb-1">
                      회차 (4회 중)
                    </label>
                    <select
                      value={sessionPromotionWeek}
                      onChange={(e) =>
                        setSessionPromotionWeek(
                          parseInt(e.target.value, 10) || 1
                        )
                      }
                      className="w-full bg-avocado-ivory border border-avocado-mustard rounded-lg px-2.5 py-1.5 text-xs font-extrabold text-avocado-ink focus:outline-none"
                    >
                      {[1, 2, 3, 4].map((w) => (
                        <option key={w} value={w}>
                          {w}차전
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-avocado-olive">
                  플레이 보드게임
                </label>
                <span className="text-xs text-avocado-muted font-semibold tabular-nums">
                  총 {games.length}종 등록됨
                </span>
              </div>
              <select
                value={selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value)}
                className="w-full bg-avocado-ivory border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
              >
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.genre || '전략'} / {g.playersRange}인)
                  </option>
                ))}
              </select>

              {currentGame && (
                <div className="mt-2.5 p-3 bg-avocado-ivory border border-avocado-sage rounded-xl text-xs text-avocado-muted space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-avocado-olive">
                      {currentGame.genre}
                    </span>
                    <span className="text-avocado-sage">|</span>
                    <span>
                      추천 인원:{' '}
                      <strong className="text-avocado-ink">
                        {currentGame.bestPlayers || currentGame.playersRange}인
                      </strong>
                    </span>
                    <span className="text-avocado-sage">|</span>
                    <span>
                      소유:{' '}
                      <strong className="text-avocado-ink">
                        {currentGame.owner || '동아리'}
                      </strong>
                    </span>
                  </div>
                  {currentGame.desc && (
                    <p className="text-avocado-muted leading-relaxed">
                      {currentGame.desc}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                총 플레이 회차 (라운드 수)
              </label>
              <select
                value={playCount}
                onChange={(e) => setPlayCount(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-avocado-ivory border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <option key={num} value={num}>
                    {num}회차 경기 (합산)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-avocado-olive">
                  참가 멤버 선택
                </label>
                <span className="text-xs font-extrabold text-avocado-olive-dark bg-avocado-sage-soft px-2.5 py-0.5 rounded-full border border-avocado-sage tabular-nums">
                  {selectedPlayers.length}명 선택됨
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                {sortedPlayers.map((p) => {
                  const isSelected = selectedPlayers.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onPlayerCheckbox(p.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? 'bg-avocado-sage-soft border-avocado-olive text-avocado-olive-dark shadow-sm'
                          : 'bg-avocado-ivory hover:bg-avocado-paper/60 border-avocado-sage/80 text-avocado-ink'
                      }`}
                    >
                      <span className="min-w-0 pr-1.5">
                        <span className="block text-sm font-bold truncate">
                          {p.name}
                        </span>
                        <span
                          className={`inline-block mt-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                            ROLES[p.role]?.badgeColor
                          }`}
                        >
                          {ROLES[p.role]?.emojiLabel}
                        </span>
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-avocado-olive border-avocado-olive text-avocado-ivory'
                            : 'border-avocado-sage bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Pane: Round Scores & Matrix Summary (7 cols) */}
          <div className="xl:col-span-7 space-y-5">
            <div className="flex items-center gap-2 border-b border-avocado-sage/70 pb-3">
              <span className="w-6 h-6 rounded-full bg-avocado-mustard text-avocado-ink font-display text-sm flex items-center justify-center">
                2
              </span>
              <h2 className="font-display text-lg text-avocado-ink">
                회차별 점수 입력 및 실시간 합산
              </h2>
            </div>

            {selectedPlayers.length === 0 ? (
              <div className="text-center py-20 bg-avocado-cream/70 rounded-2xl border-2 border-dashed border-avocado-sage text-avocado-muted space-y-2.5">
                <Users className="w-10 h-10 mx-auto text-avocado-olive/60" />
                <p className="text-sm font-bold">
                  좌측 패널에서 참가 멤버를 2명 이상 선택해 주세요.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {playCount > 1 && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-avocado-muted">
                      기록할 회차 탭 선택
                    </label>
                    <div className="flex flex-wrap gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
                      {[...Array(playCount)].map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveRound(idx)}
                          className={`flex-1 min-w-[70px] py-2 text-xs font-extrabold rounded-lg transition-all ${
                            activeRound === idx
                              ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                              : 'text-avocado-muted hover:text-avocado-ink hover:bg-avocado-ivory/60'
                          }`}
                        >
                          {idx + 1}회차
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active Round Inputs */}
                <div className="bg-avocado-cream/75 border-2 border-avocado-sage p-5 rounded-2xl space-y-3.5">
                  <div className="flex justify-between items-center border-b border-avocado-sage/70 pb-2.5">
                    <h3 className="text-sm font-extrabold text-avocado-olive">
                      {activeRound + 1}회차 각 플레이어 획득 점수
                    </h3>
                    <span className="text-xs text-avocado-muted font-semibold">
                      Tab 키로 다음 칸 이동
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {orderedSelectedPlayers.map((p) => {
                      const pId = p.id;
                      const currentRoundScore =
                        roundScores[activeRound]?.[pId] ?? '';
                      return (
                        <div
                          key={pId}
                          className="bg-avocado-ivory border-2 border-avocado-sage/80 px-4 py-3 rounded-xl flex items-center justify-between hover:border-avocado-olive transition-colors"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-sm text-avocado-ink truncate">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-avocado-muted font-semibold">
                              {ROLES[p.role]?.emojiLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <input
                              type="number"
                              inputMode="numeric"
                              placeholder="0"
                              value={currentRoundScore}
                              onChange={(e) =>
                                onRoundScoreChange(
                                  activeRound,
                                  pId,
                                  e.target.value
                                )
                              }
                              className="w-24 bg-avocado-cream border-2 border-avocado-sage rounded-lg py-1.5 px-3 text-right text-avocado-ink font-extrabold text-sm tabular-nums focus:outline-none focus:border-avocado-olive focus:bg-white"
                            />
                            <span className="text-xs text-avocado-muted font-bold">
                              점
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Summary Matrix Table */}
                <div className="p-5 bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-x-auto">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-extrabold text-avocado-ink">
                      실시간 종합 점수 집계 현황
                    </h3>
                    <span className="text-xs text-avocado-olive bg-avocado-sage-soft px-2.5 py-0.5 rounded-full font-bold">
                      자동 합산
                    </span>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-avocado-sage text-avocado-muted text-xs">
                        <th className="py-2.5 px-3 font-bold">플레이어</th>
                        {[...Array(playCount)].map((_, rIdx) => (
                          <th key={rIdx} className="py-2.5 px-3 font-bold text-center">
                            {rIdx + 1}R
                          </th>
                        ))}
                        <th className="py-2.5 px-3 font-bold text-right text-avocado-olive">
                          총 합계
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-avocado-sage/50 text-sm">
                      {orderedSelectedPlayers.map((p) => {
                        const pId = p.id;
                        let totalSum = 0;
                        return (
                          <tr key={pId} className="hover:bg-avocado-paper/40">
                            <td className="py-2.5 px-3 font-bold text-avocado-ink">
                              {p.name}
                            </td>
                            {[...Array(playCount)].map((_, rIdx) => {
                              const score = roundScores[rIdx]?.[pId] || 0;
                              totalSum += score;
                              return (
                                <td
                                  key={rIdx}
                                  className="py-2.5 px-3 text-center text-avocado-muted font-semibold tabular-nums"
                                >
                                  {score}점
                                </td>
                              );
                            })}
                            <td className="py-2.5 px-3 text-right font-extrabold text-avocado-olive tabular-nums">
                              {totalSum}점
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Save Action */}
                <div>
                  {authLevel !== 'GUEST' ? (
                    <button
                      type="button"
                      onClick={onSaveSession}
                      disabled={selectedPlayers.length < 2}
                      className={`w-full py-4 px-6 rounded-xl font-display text-lg tracking-wide inline-flex items-center justify-center gap-2 transition-all ${
                        selectedPlayers.length >= 2
                          ? 'bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory shadow-poster-lg cursor-pointer'
                          : 'bg-avocado-paper text-avocado-muted border-2 border-avocado-sage cursor-not-allowed'
                      }`}
                    >
                      <Save className="w-5 h-5 text-avocado-mustard" />
                      <span>경기 세션 종료 및 순위 합산 저장</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onRequireAuthToast}
                      disabled={selectedPlayers.length < 2}
                      className={`w-full py-4 px-6 rounded-xl font-bold text-sm transition-all ${
                        selectedPlayers.length >= 2
                          ? 'bg-avocado-mustard-soft border-2 border-avocado-mustard text-[#7C590A]'
                          : 'bg-avocado-paper text-avocado-muted border-2 border-avocado-sage cursor-not-allowed'
                      }`}
                    >
                      정회원 로그인 시 등록 가능
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
