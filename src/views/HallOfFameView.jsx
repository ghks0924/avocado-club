import React from 'react';
import { Trophy } from 'lucide-react';
import { ROLES } from '../constants/roles';
import { AvocadoMascot } from '../components/icons/AvocadoIllustrations';

export function HallOfFameView({ leaderboardData }) {
  return (
    <div className="space-y-6">
      {/* Poster-inspired Championship Banner */}
      <section className="bg-avocado-olive border-2 border-avocado-olive-dark text-avocado-ivory px-6 py-5 rounded-2xl shadow-poster-lg flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <AvocadoMascot partyHat className="w-16 h-16 shrink-0" />
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-avocado-mustard text-avocado-ink text-xs font-extrabold mb-1">
              아보카도 공식 랭킹
            </span>
            <h2 className="font-display text-2xl lg:text-3xl tracking-wide">
              명예의 전당 종합 순위표
            </h2>
            <p className="text-xs sm:text-sm text-avocado-cream/90 mt-0.5">
              참가한 모든 모임 결과를 누적 점수와 우승 기록으로 집계한 공식 순위입니다.
            </p>
          </div>
        </div>

        <div className="bg-avocado-ivory/15 border border-avocado-ivory/30 px-4 py-2.5 rounded-xl text-sm font-extrabold tabular-nums">
          총 {leaderboardData.length}명의 플레이어
        </div>
      </section>

      {/* Top 3 Podium Cards */}
      {leaderboardData.length >= 3 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end pt-4">
          {/* 2nd Place */}
          <div className="bg-avocado-ivory border-2 border-slate-300 p-5 rounded-2xl shadow-poster text-center relative order-2 md:order-1">
            <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-extrabold mb-2">
              🥈 2ND PLACE
            </div>
            <div className="font-display text-2xl text-avocado-ink">
              {leaderboardData[1]?.name}
            </div>
            <div className="text-xs text-avocado-muted font-bold mt-0.5">
              {ROLES[leaderboardData[1]?.role]?.emojiLabel}
            </div>
            <div className="font-display text-3xl text-slate-700 mt-3 tabular-nums">
              {leaderboardData[1]?.totalPoints}점
            </div>
            <div className="text-xs text-avocado-muted mt-3 pt-3 border-t border-avocado-sage/60 flex justify-around tabular-nums">
              <span>
                플레이: <strong className="text-avocado-ink">{leaderboardData[1]?.playCount}회</strong>
              </span>
              <span>
                우승: <strong className="text-[#8B6208]">{leaderboardData[1]?.wins}회</strong>
              </span>
            </div>
          </div>

          {/* 1st Place (Champion) */}
          <div className="bg-gradient-to-b from-avocado-mustard-soft to-avocado-ivory border-2 border-avocado-mustard p-6 rounded-2xl shadow-poster-lg text-center relative order-1 md:order-2 md:-translate-y-2">
            <div className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-avocado-mustard text-avocado-ink text-xs font-extrabold mb-2">
              🥇 CHAMPION
            </div>
            <div className="font-display text-3xl text-avocado-ink">
              {leaderboardData[0]?.name}
            </div>
            <div className="text-xs text-[#8B6208] font-extrabold mt-0.5">
              {ROLES[leaderboardData[0]?.role]?.emojiLabel}
            </div>
            <div className="font-display text-4xl text-avocado-olive mt-3 tabular-nums">
              {leaderboardData[0]?.totalPoints}점
            </div>
            <div className="text-xs text-avocado-ink mt-3.5 pt-3 border-t border-avocado-mustard/50 flex justify-around tabular-nums">
              <span>
                플레이: <strong>{leaderboardData[0]?.playCount}회</strong>
              </span>
              <span>
                우승: <strong className="text-[#8B6208]">{leaderboardData[0]?.wins}회</strong>
              </span>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="bg-avocado-ivory border-2 border-[#DFA775] p-5 rounded-2xl shadow-poster text-center relative order-3">
            <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#F5D6B8] text-[#7D4415] text-xs font-extrabold mb-2">
              🥉 3RD PLACE
            </div>
            <div className="font-display text-2xl text-avocado-ink">
              {leaderboardData[2]?.name}
            </div>
            <div className="text-xs text-avocado-muted font-bold mt-0.5">
              {ROLES[leaderboardData[2]?.role]?.emojiLabel}
            </div>
            <div className="font-display text-3xl text-[#7D4415] mt-3 tabular-nums">
              {leaderboardData[2]?.totalPoints}점
            </div>
            <div className="text-xs text-avocado-muted mt-3 pt-3 border-t border-avocado-sage/60 flex justify-around tabular-nums">
              <span>
                플레이: <strong className="text-avocado-ink">{leaderboardData[2]?.playCount}회</strong>
              </span>
              <span>
                우승: <strong className="text-[#8B6208]">{leaderboardData[2]?.wins}회</strong>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Full Leaderboard Table */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-hidden shadow-poster">
        <div className="px-6 py-4 bg-avocado-paper/70 border-b-2 border-avocado-sage/70 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-avocado-olive" />
            <h3 className="font-display text-lg text-avocado-ink">전체 회원 순위표</h3>
          </div>
          <span className="text-xs font-bold text-avocado-muted">실시간 누적 집계</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-avocado-cream/90 text-avocado-muted text-xs border-b-2 border-avocado-sage/70">
                <th className="py-3.5 px-5 font-extrabold w-20 text-center">순위</th>
                <th className="py-3.5 px-5 font-extrabold">플레이어</th>
                <th className="py-3.5 px-5 font-extrabold text-center">누적 총점</th>
                <th className="py-3.5 px-5 font-extrabold text-center">플레이 횟수</th>
                <th className="py-3.5 px-5 font-extrabold text-center">우승 (1위)</th>
                <th className="py-3.5 px-5 font-extrabold text-center">평균 기대 순위</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-avocado-sage/45 text-sm">
              {leaderboardData.map((player, idx) => {
                const rank = idx + 1;
                const expectedRank = player.playCount
                  ? (player.totalRank / player.playCount).toFixed(1)
                  : '-';

                let rankBadge = 'text-avocado-ink bg-avocado-paper border border-avocado-sage';
                let medal = '';
                if (rank === 1) {
                  medal = '🥇';
                  rankBadge = 'bg-avocado-mustard-soft text-[#7C590A] border border-avocado-mustard font-black';
                } else if (rank === 2) {
                  medal = '🥈';
                  rankBadge = 'bg-slate-100 text-slate-800 border border-slate-300 font-black';
                } else if (rank === 3) {
                  medal = '🥉';
                  rankBadge = 'bg-[#F5D6B8] text-[#7D4415] border border-[#DFA775] font-black';
                }

                return (
                  <tr key={player.id} className="hover:bg-avocado-paper/45 transition-colors">
                    <td className="py-3.5 px-5 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs tabular-nums ${rankBadge}`}
                      >
                        {medal || rank}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-bold text-avocado-ink">
                      <div className="flex items-center gap-2.5">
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
                    <td className="py-3.5 px-5 text-center font-display text-xl text-avocado-olive tabular-nums">
                      {player.totalPoints}
                      <span className="text-xs font-sans font-bold text-avocado-muted ml-1">점</span>
                    </td>
                    <td className="py-3.5 px-5 text-center text-avocado-ink font-bold tabular-nums">
                      {player.playCount}회
                    </td>
                    <td className="py-3.5 px-5 text-center font-extrabold text-[#8B6208] tabular-nums">
                      {player.wins}회
                    </td>
                    <td className="py-3.5 px-5 text-center text-avocado-muted font-semibold tabular-nums">
                      {expectedRank !== '-' ? `${expectedRank}위` : '-'}
                    </td>
                  </tr>
                );
              })}

              {leaderboardData.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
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
