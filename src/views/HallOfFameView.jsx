import React from 'react';
import { Trophy, CalendarRange, CheckCircle2 } from 'lucide-react';
import { ROLES } from '../constants/roles';
import { TIERS, TIER_ORDER } from '../constants/tiers';
import {
  getSeasonLabel,
  getSeasonDaysLeft,
  getCurrentSeasonKey,
} from '../utils/seasonUtils';
import { AvocadoMascot } from '../components/icons/AvocadoIllustrations';
import { TierBadge } from '../components/common/TierBadge';

export function HallOfFameView({
  seasonLeaderboardData,
  availableSeasonKeys,
  selectedSeason,
  setSelectedSeason,
  seasonSessionsCount,
  seasonTierMap,
  authLevel,
  onApplySeasonTiers,
}) {
  const isSixMonthSeason = selectedSeason !== 'ALL';
  const currentSeasonKey = getCurrentSeasonKey();
  const daysLeft =
    selectedSeason === currentSeasonKey
      ? getSeasonDaysLeft(selectedSeason)
      : null;

  const tierGroupedMembers = TIER_ORDER.reduce((acc, tierKey) => {
    acc[tierKey] = seasonLeaderboardData.filter(
      (p) => seasonTierMap.get(p.id) === tierKey
    );
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Poster-inspired Championship Banner */}
      <section className="bg-avocado-olive border-2 border-avocado-olive-dark text-avocado-ivory px-6 py-5 rounded-2xl shadow-poster-lg flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <AvocadoMascot partyHat className="w-16 h-16 shrink-0" />
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-avocado-mustard text-avocado-ink text-xs font-extrabold">
                6개월 시즌 4티어 랭킹제
              </span>
              {daysLeft !== null && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-avocado-ivory/15 border border-avocado-ivory/30 text-xs font-bold tabular-nums">
                  시즌 마감 D-{daysLeft}
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl lg:text-3xl tracking-wide">
              명예의 전당 · {getSeasonLabel(selectedSeason)}
            </h2>
            <p className="text-xs sm:text-sm text-avocado-cream/90 mt-0.5">
              정회원 7명 기준: 1위 마스터(1명) · 2~3위 골드(2명) · 4~5위 실버(2명) · 6~7위 브론즈(2명)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {authLevel === 'ADMIN' && isSixMonthSeason && seasonSessionsCount > 0 && (
            <button
              type="button"
              onClick={onApplySeasonTiers}
              className="inline-flex items-center gap-1.5 bg-avocado-mustard hover:bg-[#dcae36] text-avocado-ink px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-poster transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>이 시즌 순위로 유지 등급 확정</span>
            </button>
          )}
          <div className="bg-avocado-ivory/15 border border-avocado-ivory/30 px-4 py-2.5 rounded-xl text-sm font-extrabold tabular-nums">
            {seasonSessionsCount}경기 집계됨
          </div>
        </div>
      </section>

      {/* Season Selector Tabs */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-3.5 rounded-2xl shadow-poster flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-avocado-olive px-1">
          <CalendarRange className="w-4 h-4" />
          <span>시즌 조회 선택</span>
        </div>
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
      </section>

      {/* 4-Tier Allocation Summary (1 / 2 / 2 / 2) */}
      {isSixMonthSeason && (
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
                    {seasonSessionsCount === 0
                      ? '시즌 경기 기록 대기중'
                      : '배정 대상 없음'}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Top 3 Podium Cards */}
      {seasonLeaderboardData.length >= 3 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end pt-3">
          {/* 2nd Place */}
          <div className="bg-avocado-ivory border-2 border-slate-300 p-5 rounded-2xl shadow-poster text-center relative order-2 md:order-1">
            <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-extrabold mb-2">
              🥈 2ND PLACE
            </div>
            <div className="font-display text-2xl text-avocado-ink">
              {seasonLeaderboardData[1]?.name}
            </div>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <span className="text-xs text-avocado-muted font-bold">
                {ROLES[seasonLeaderboardData[1]?.role]?.emojiLabel}
              </span>
              <TierBadge tier={seasonLeaderboardData[1]?.tier} size="xs" />
            </div>
            <div className="font-display text-3xl text-slate-700 mt-3 tabular-nums">
              {seasonLeaderboardData[1]?.totalPoints}점
            </div>
            <div className="text-xs text-avocado-muted mt-3 pt-3 border-t border-avocado-sage/60 flex justify-around tabular-nums">
              <span>
                플레이:{' '}
                <strong className="text-avocado-ink">
                  {seasonLeaderboardData[1]?.playCount}회
                </strong>
              </span>
              <span>
                우승:{' '}
                <strong className="text-[#8B6208]">
                  {seasonLeaderboardData[1]?.wins}회
                </strong>
              </span>
            </div>
          </div>

          {/* 1st Place (Champion) */}
          <div className="bg-gradient-to-b from-avocado-mustard-soft to-avocado-ivory border-2 border-avocado-mustard p-6 rounded-2xl shadow-poster-lg text-center relative order-1 md:order-2 md:-translate-y-2">
            <div className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-avocado-mustard text-avocado-ink text-xs font-extrabold mb-2">
              🥇 CHAMPION
            </div>
            <div className="font-display text-3xl text-avocado-ink">
              {seasonLeaderboardData[0]?.name}
            </div>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <span className="text-xs text-[#8B6208] font-extrabold">
                {ROLES[seasonLeaderboardData[0]?.role]?.emojiLabel}
              </span>
              <TierBadge tier={seasonLeaderboardData[0]?.tier} size="xs" />
            </div>
            <div className="font-display text-4xl text-avocado-olive mt-3 tabular-nums">
              {seasonLeaderboardData[0]?.totalPoints}점
            </div>
            <div className="text-xs text-avocado-ink mt-3.5 pt-3 border-t border-avocado-mustard/50 flex justify-around tabular-nums">
              <span>
                플레이: <strong>{seasonLeaderboardData[0]?.playCount}회</strong>
              </span>
              <span>
                우승:{' '}
                <strong className="text-[#8B6208]">
                  {seasonLeaderboardData[0]?.wins}회
                </strong>
              </span>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="bg-avocado-ivory border-2 border-[#DFA775] p-5 rounded-2xl shadow-poster text-center relative order-3">
            <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#F5D6B8] text-[#7D4415] text-xs font-extrabold mb-2">
              🥉 3RD PLACE
            </div>
            <div className="font-display text-2xl text-avocado-ink">
              {seasonLeaderboardData[2]?.name}
            </div>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <span className="text-xs text-avocado-muted font-bold">
                {ROLES[seasonLeaderboardData[2]?.role]?.emojiLabel}
              </span>
              <TierBadge tier={seasonLeaderboardData[2]?.tier} size="xs" />
            </div>
            <div className="font-display text-3xl text-[#7D4415] mt-3 tabular-nums">
              {seasonLeaderboardData[2]?.totalPoints}점
            </div>
            <div className="text-xs text-avocado-muted mt-3 pt-3 border-t border-avocado-sage/60 flex justify-around tabular-nums">
              <span>
                플레이:{' '}
                <strong className="text-avocado-ink">
                  {seasonLeaderboardData[2]?.playCount}회
                </strong>
              </span>
              <span>
                우승:{' '}
                <strong className="text-[#8B6208]">
                  {seasonLeaderboardData[2]?.wins}회
                </strong>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Full Leaderboard Table */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-hidden shadow-poster">
        <div className="px-6 py-4 bg-avocado-paper/70 border-b-2 border-avocado-sage/70 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-avocado-olive" />
            <h3 className="font-display text-lg text-avocado-ink">
              전체 회원 순위표 ({getSeasonLabel(selectedSeason)})
            </h3>
          </div>
          <span className="text-xs font-bold text-avocado-muted">
            유지 등급: 현재 보유 티어 · 시즌 산정: 해당 기간 순위 기준
          </span>
        </div>

        <div className="overflow-x-auto">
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

              {seasonLeaderboardData.length === 0 && (
                <tr>
                  <td
                    colSpan={isSixMonthSeason ? 8 : 7}
                    className="py-14 text-center text-avocado-muted text-sm font-medium"
                  >
                    아직 기록된 경기 결과가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
