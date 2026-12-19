import React from 'react';
import {
  Trophy,
  CalendarRange,
  CheckCircle2,
  PenSquare,
  CalendarDays,
} from 'lucide-react';
import { ROLES } from '../constants/roles';
import { TIERS, TIER_ORDER } from '../constants/tiers';
import {
  getSeasonLabel,
  getSeasonDaysLeft,
  getCurrentSeasonKey,
  getMonthLabel,
  getCurrentMonthKey,
} from '../utils/seasonUtils';
import { AvocadoMascot } from '../components/icons/AvocadoIllustrations';
import { TierBadge } from '../components/common/TierBadge';
import { HistoryView } from './HistoryView';

export function HallOfFameView({
  viewMode,
  setViewMode,
  // Monthly 4-round promotion props
  selectedPromotionMonth,
  setSelectedPromotionMonth,
  availablePromotionMonths,
  monthlyPromotionData,
  onStartPromotionRound,
  onApplyPromotionTiers,
  // 6-month / all-time cumulative props
  seasonLeaderboardData,
  availableSeasonKeys,
  selectedSeason,
  setSelectedSeason,
  seasonSessionsCount,
  seasonTierMap,
  authLevel,
  onApplySeasonTiers,
  // Embedded History props
  historyProps,
}) {

  const isSixMonthSeason = selectedSeason !== 'ALL';
  const currentSeasonKey = getCurrentSeasonKey();
  const daysLeft =
    selectedSeason === currentSeasonKey
      ? getSeasonDaysLeft(selectedSeason)
      : null;

  const currentMonthKey = getCurrentMonthKey();
  const { promoSessions, roundMeta, ranked, tierMap, completedRoundsCount } =
    monthlyPromotionData;

  const activeTierMap = viewMode === 'monthly' ? tierMap : seasonTierMap;
  const activeRanked = viewMode === 'monthly' ? ranked : seasonLeaderboardData;
  const hasActiveSessions =
    viewMode === 'monthly' ? promoSessions.length > 0 : seasonSessionsCount > 0;

  const tierGroupedMembers = TIER_ORDER.reduce((acc, tierKey) => {
    acc[tierKey] = activeRanked.filter(
      (p) => activeTierMap.get(p.id) === tierKey
    );
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Top Unified Mode Switch + Month / Season Selector */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-4 rounded-2xl shadow-poster flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
          <button
            type="button"
            onClick={() => setViewMode('monthly')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all ${
              viewMode === 'monthly'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            🏆 승급전 (월 4회 종합)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('history')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all ${
              viewMode === 'history'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            📋 모임 이력
          </button>
          <button
            type="button"
            onClick={() => setViewMode('season')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all ${
              viewMode === 'season'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            📊 6개월 시즌 · 전체 누적
          </button>
        </div>

        {viewMode === 'monthly' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-avocado-olive inline-flex items-center gap-1">
              <CalendarRange className="w-4 h-4" />
              <span>승급전 월:</span>
            </span>
            <div className="flex flex-wrap gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
              {availablePromotionMonths.map((mKey) => (
                <button
                  key={mKey}
                  type="button"
                  onClick={() => setSelectedPromotionMonth(mKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                    selectedPromotionMonth === mKey
                      ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                      : 'text-avocado-muted hover:text-avocado-ink'
                  }`}
                >
                  {getMonthLabel(mKey)}
                  {mKey === currentMonthKey ? ' · 이번 달' : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'season' && (
          <div className="flex flex-wrap gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
            {availableSeasonKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedSeason(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                  selectedSeason === key
                    ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                    : 'text-avocado-muted hover:text-avocado-ink'
                }`}
              >
                {getSeasonLabel(key)}
                {key === currentSeasonKey ? ' · 진행중' : ''}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedSeason('ALL')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                selectedSeason === 'ALL'
                  ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                  : 'text-avocado-muted hover:text-avocado-ink'
              }`}
            >
              역대 통합
            </button>
          </div>
        )}
      </section>

      {viewMode === 'history' ? (
        <HistoryView {...historyProps} />
      ) : (
        <>
          {/* Poster-inspired Promotion Banner */}
          <section className="bg-avocado-olive border-2 border-avocado-olive-dark text-avocado-ivory px-6 py-5 rounded-2xl shadow-poster-lg flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <AvocadoMascot partyHat className="w-16 h-16 shrink-0" />
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-avocado-mustard text-avocado-ink text-xs font-extrabold">
                    {viewMode === 'monthly'
                      ? '월간 4회 승급전 시스템'
                      : '6개월 시즌 · 역대 누적'}
                  </span>
                  {viewMode === 'monthly' ? (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-avocado-ivory/15 border border-avocado-ivory/30 text-xs font-bold tabular-nums">
                      {completedRoundsCount} / 4차전 완료
                    </span>
                  ) : (
                    daysLeft !== null && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-avocado-ivory/15 border border-avocado-ivory/30 text-xs font-bold tabular-nums">
                        시즌 마감 D-{daysLeft}
                      </span>
                    )
                  )}
                </div>
                <h2 className="font-display text-2xl lg:text-3xl tracking-wide">
                  승급전 ·{' '}
                  {viewMode === 'monthly'
                    ? getMonthLabel(selectedPromotionMonth)
                    : getSeasonLabel(selectedSeason)}
                </h2>
                <p className="text-xs sm:text-sm text-avocado-cream/90 mt-0.5">
                  한 달 4번의 승급전 중 상위 3개 점수 합계 기준 · 1위 마스터(1) · 2~3위 골드(2) · 4~5위 실버(2) · 6~7위 브론즈(2)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {authLevel === 'ADMIN' &&
                hasActiveSessions &&
                (viewMode === 'monthly' || isSixMonthSeason) && (
                  <button
                    type="button"
                    onClick={
                      viewMode === 'monthly'
                        ? onApplyPromotionTiers
                        : onApplySeasonTiers
                    }
                    className="inline-flex items-center gap-1.5 bg-avocado-mustard hover:bg-[#dcae36] text-avocado-ink px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-poster transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>이 결과로 유지 등급 확정</span>
                  </button>
                )}
            </div>
          </section>

      {/* Monthly Mode: 4-Round Progress & Direct Input Cards */}
      {viewMode === 'monthly' && (
        <section
          aria-label="월간 승급전 4차전 현황"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {[1, 2, 3, 4].map((roundNum) => {
            const meta = roundMeta[roundNum];
            const isDone = meta.sessions.length > 0;
            return (
              <div
                key={roundNum}
                className={`border-2 rounded-2xl p-4 shadow-poster flex flex-col justify-between gap-3 ${
                  isDone
                    ? 'bg-avocado-ivory border-avocado-olive'
                    : 'bg-avocado-cream/80 border-dashed border-avocado-sage'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm">
                      {roundNum}차전
                    </span>
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        isDone
                          ? 'bg-avocado-sage-soft text-avocado-olive-dark border border-avocado-sage'
                          : 'bg-avocado-paper text-avocado-muted'
                      }`}
                    >
                      {isDone ? '입력 완료' : '미진행'}
                    </span>
                  </div>

                  {isDone ? (
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-avocado-muted flex items-center gap-1 tabular-nums">
                        <CalendarDays className="w-3.5 h-3.5 text-avocado-olive" />
                        <span>{meta.dates.join(', ')}</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {meta.gameNames.map((gName, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-extrabold text-avocado-olive-dark bg-avocado-sage-soft px-2 py-0.5 rounded-full border border-avocado-sage"
                          >
                            {gName}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-avocado-muted font-medium">
                      아직 {roundNum}차전 점수가 입력되지 않았습니다.
                    </p>
                  )}
                </div>

                {authLevel !== 'GUEST' && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartPromotionRound(selectedPromotionMonth, roundNum)
                    }
                    className={`w-full py-2 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isDone
                        ? 'bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink border border-avocado-sage'
                        : 'bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory shadow-sm'
                    }`}
                  >
                    <PenSquare className="w-3.5 h-3.5" />
                    <span>{isDone ? `${roundNum}차전 추가 입력` : `${roundNum}차전 점수 입력`}</span>
                  </button>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* 4-Tier Allocation Summary (1 / 2 / 2 / 2) */}
      {(viewMode === 'monthly' || isSixMonthSeason) && (
        <section
          aria-label="4티어 배정 현황"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {TIER_ORDER.map((tierKey) => {
            const meta = TIERS[tierKey];
            const members = tierGroupedMembers[tierKey] || [];
            return (
              <div
                key={tierKey}
                className={`border-2 rounded-2xl p-4 shadow-poster ${meta.cardColor}`}
              >
                <div className="flex items-center justify-between border-b border-current/15 pb-2.5 mb-2.5">
                  <span className="font-display text-lg">{meta.emojiLabel}</span>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-white/70 border border-current/15 tabular-nums">
                    정원 {meta.quota}명
                  </span>
                </div>
                {members.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {members.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1 bg-white/85 px-2.5 py-1 rounded-xl border border-current/15 text-xs font-extrabold text-avocado-ink tabular-nums"
                      >
                        <span>{m.name}</span>
                        <span className="text-avocado-olive">{m.totalPoints}점</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs opacity-75 font-semibold">
                    {!hasActiveSessions ? '경기 기록 대기중' : '배정 대상 없음'}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Scoreboard Table */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-hidden shadow-poster">
        <div className="px-6 py-4 bg-avocado-paper/70 border-b-2 border-avocado-sage/70 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-avocado-olive" />
            <h3 className="font-display text-lg text-avocado-ink">
              {viewMode === 'monthly'
                ? `${getMonthLabel(selectedPromotionMonth)} 승급전 4회차 종합 순위표`
                : `전체 회원 순위표 (${getSeasonLabel(selectedSeason)})`}
            </h3>
          </div>
          <span className="text-xs font-bold text-avocado-muted">
            {viewMode === 'monthly'
              ? '상위 3개 회차 점수 합산 (미반영 회차는 옅게 표시)'
              : '유지 등급: 현재 보유 티어 · 시즌 산정: 해당 기간 순위 기준'}
          </span>
        </div>

        <div className="overflow-x-auto">
          {viewMode === 'monthly' ? (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-avocado-cream/90 text-avocado-muted text-xs border-b-2 border-avocado-sage/70">
                  <th className="py-3.5 px-4 font-extrabold w-16 text-center">순위</th>
                  <th className="py-3.5 px-4 font-extrabold">플레이어</th>
                  <th className="py-3.5 px-3 font-extrabold text-center">현재 유지</th>
                  <th className="py-3.5 px-3 font-extrabold text-center">1차전</th>
                  <th className="py-3.5 px-3 font-extrabold text-center">2차전</th>
                  <th className="py-3.5 px-3 font-extrabold text-center">3차전</th>
                  <th className="py-3.5 px-3 font-extrabold text-center">4차전</th>
                  <th className="py-3.5 px-4 font-extrabold text-center">종합 점수</th>
                  <th className="py-3.5 px-4 font-extrabold text-center">예상 승급 티어</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-avocado-sage/45 text-sm">
                {ranked.map((player, idx) => {
                  const rank = idx + 1;
                  const expectedTier = tierMap.get(player.id) || '';
                  let rankBadge =
                    'text-avocado-ink bg-avocado-paper border border-avocado-sage';
                  let medal = '';
                  if (rank === 1) {
                    medal = '🥇';
                    rankBadge =
                      'bg-avocado-mustard-soft text-[#7C590A] border border-avocado-mustard font-black';
                  } else if (rank === 2) {
                    medal = '🥈';
                    rankBadge =
                      'bg-slate-100 text-slate-800 border border-slate-300 font-black';
                  } else if (rank === 3) {
                    medal = '🥉';
                    rankBadge =
                      'bg-[#F5D6B8] text-[#7D4415] border border-[#DFA775] font-black';
                  }

                  return (
                    <tr
                      key={player.id}
                      className="hover:bg-avocado-paper/45 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs tabular-nums ${rankBadge}`}
                        >
                          {medal || rank}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-avocado-ink">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base">{player.name}</span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                              ROLES[player.role]?.badgeColor
                            }`}
                          >
                            {ROLES[player.role]?.emojiLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <TierBadge tier={player.tier} size="xs" showEmpty />
                      </td>
                      {[1, 2, 3, 4].map((w) => {
                        const val = player.roundScores[w];
                        const isCounted = player.countedWeeks?.[w] ?? true;
                        return (
                          <td
                            key={w}
                            title={
                              val !== null && !isCounted
                                ? '상위 3개 점수 합산에서 제외된 회차입니다.'
                                : undefined
                            }
                            className={`py-3.5 px-3 text-center tabular-nums ${
                              val === null
                                ? 'text-avocado-muted/50 font-bold'
                                : isCounted
                                ? 'text-avocado-ink font-extrabold'
                                : 'text-avocado-muted/40 font-normal'
                            }`}
                          >
                            {val !== null ? <span>{val}점</span> : <span>-</span>}
                          </td>
                        );
                      })}
                      <td className="py-3.5 px-4 text-center font-display text-xl text-avocado-olive tabular-nums">
                        {player.totalPoints}
                        <span className="text-xs font-sans font-bold text-avocado-muted ml-1">
                          점
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <TierBadge tier={expectedTier} size="sm" showEmpty />
                      </td>
                    </tr>
                  );
                })}
                {ranked.length === 0 && (
                  <tr>
                    <td
                      colSpan="9"
                      className="py-14 text-center text-avocado-muted text-sm font-medium"
                    >
                      등록된 회원이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-avocado-cream/90 text-avocado-muted text-xs border-b-2 border-avocado-sage/70">
                  <th className="py-3.5 px-4 font-extrabold w-16 text-center">순위</th>
                  <th className="py-3.5 px-4 font-extrabold">플레이어</th>
                  <th className="py-3.5 px-4 font-extrabold text-center">유지 등급</th>
                  {isSixMonthSeason && (
                    <th className="py-3.5 px-4 font-extrabold text-center">
                      시즌 산정 티어
                    </th>
                  )}
                  <th className="py-3.5 px-4 font-extrabold text-center">누적 총점</th>
                  <th className="py-3.5 px-4 font-extrabold text-center">플레이 횟수</th>
                  <th className="py-3.5 px-4 font-extrabold text-center">우승 (1위)</th>
                  <th className="py-3.5 px-4 font-extrabold text-center">평균 기대 순위</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-avocado-sage/45 text-sm">
                {seasonLeaderboardData.map((player, idx) => {
                  const rank = idx + 1;
                  const expectedRank = player.playCount
                    ? (player.totalRank / player.playCount).toFixed(1)
                    : '-';
                  const computedSeasonTier = seasonTierMap.get(player.id) || '';

                  let rankBadge =
                    'text-avocado-ink bg-avocado-paper border border-avocado-sage';
                  let medal = '';
                  if (rank === 1) {
                    medal = '🥇';
                    rankBadge =
                      'bg-avocado-mustard-soft text-[#7C590A] border border-avocado-mustard font-black';
                  } else if (rank === 2) {
                    medal = '🥈';
                    rankBadge =
                      'bg-slate-100 text-slate-800 border border-slate-300 font-black';
                  } else if (rank === 3) {
                    medal = '🥉';
                    rankBadge =
                      'bg-[#F5D6B8] text-[#7D4415] border border-[#DFA775] font-black';
                  }

                  return (
                    <tr
                      key={player.id}
                      className="hover:bg-avocado-paper/45 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs tabular-nums ${rankBadge}`}
                        >
                          {medal || rank}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-avocado-ink">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base">{player.name}</span>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                              ROLES[player.role]?.badgeColor
                            }`}
                          >
                            {ROLES[player.role]?.emojiLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <TierBadge tier={player.tier} size="sm" showEmpty />
                      </td>
                      {isSixMonthSeason && (
                        <td className="py-3.5 px-4 text-center">
                          <TierBadge tier={computedSeasonTier} size="sm" showEmpty />
                        </td>
                      )}
                      <td className="py-3.5 px-4 text-center font-display text-xl text-avocado-olive tabular-nums">
                        {player.totalPoints}
                        <span className="text-xs font-sans font-bold text-avocado-muted ml-1">
                          점
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center text-avocado-ink font-bold tabular-nums">
                        {player.playCount}회
                      </td>
                      <td className="py-3.5 px-4 text-center font-extrabold text-[#8B6208] tabular-nums">
                        {player.wins}회
                      </td>
                      <td className="py-3.5 px-4 text-center text-avocado-muted font-semibold tabular-nums">
                        {expectedRank !== '-' ? `${expectedRank}위` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
        </>
      )}
    </div>
  );
}
