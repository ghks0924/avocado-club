import React from 'react';
import {
  Gamepad2,
  Users,
  CalendarDays,
  ArrowRight,
  MessageSquare,
  PenSquare,
  Trophy,
  Trash2,
  Send,
} from 'lucide-react';
import { ROLES } from '../constants/roles';
import { formatDate } from '../utils/dateUtils';
import {
  AvocadoMascot,
  MeepleIcon,
  PosterDiceIcon,
} from '../components/icons/AvocadoIllustrations';

export function DashboardView({
  uniqueDatesCount,
  gamesCount,
  fullMemberCount,
  associateAndGuestCount,
  recentDailyMeetings,
  leaderboardData,
  players,
  comments,
  activeCommentDate,
  setActiveCommentDate,
  commentTextInput,
  setCommentTextInput,
  currentUserId,
  authLevel,
  onAddComment,
  onDeleteComment,
  onNavigateTab,
  onSelectRecord,
  onSelectGames,
}) {
  const recentThree = recentDailyMeetings.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Metric Cards */}
      <section aria-label="핵심 지표" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl p-5 shadow-poster flex items-center justify-between hover:border-avocado-olive transition-colors">
          <div>
            <div className="text-xs font-extrabold text-avocado-muted tracking-wide">
              총 누적 모임 수
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl text-avocado-olive">
                {uniqueDatesCount}
              </span>
              <span className="text-sm font-bold text-avocado-muted">회차</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-avocado-sage-soft border border-avocado-sage flex items-center justify-center">
            <PosterDiceIcon className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl p-5 shadow-poster flex items-center justify-between hover:border-avocado-mustard transition-colors">
          <div>
            <div className="text-xs font-extrabold text-avocado-muted tracking-wide">
              보유 보드게임
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl text-avocado-olive">
                {gamesCount}
              </span>
              <span className="text-sm font-bold text-avocado-muted">종</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-avocado-mustard-soft border border-avocado-mustard/60 flex items-center justify-center text-[#8B6208]">
            <Gamepad2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl p-5 shadow-poster flex items-center justify-between hover:border-avocado-olive transition-colors">
          <div>
            <div className="text-xs font-extrabold text-avocado-muted tracking-wide">
              활동 정회원 (운영진 포함)
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl text-avocado-olive">
                {fullMemberCount}
              </span>
              <span className="text-sm font-bold text-avocado-muted">명</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-avocado-sage-soft border border-avocado-sage flex items-center justify-center">
            <AvocadoMascot className="w-9 h-9" />
          </div>
        </div>

        <div className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl p-5 shadow-poster flex items-center justify-between hover:border-avocado-olive transition-colors">
          <div>
            <div className="text-xs font-extrabold text-avocado-muted tracking-wide">
              준회원 & 게스트
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl text-avocado-olive">
                {associateAndGuestCount}
              </span>
              <span className="text-sm font-bold text-avocado-muted">명</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E9F0FA] border border-[#B0C8E8] flex items-center justify-center text-[#28538C]">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* Main 12-Col PC Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Recent Daily Meetings (7 cols) */}
        <section className="xl:col-span-7 bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
          <div className="px-6 py-4 bg-avocado-paper/70 border-b-2 border-avocado-sage/70 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm tracking-wide">
                  최근 모임 종합 순위
                </span>
                <span className="text-xs font-bold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1 rounded-full border border-avocado-sage">
                  최근 {recentThree.length}회
                </span>
              </div>
              <p className="text-xs text-avocado-muted font-medium mt-1.5">
                최근 진행된 보드게임 세션 결과와 모임 후기 댓글입니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('history')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-avocado-olive hover:text-avocado-olive-dark bg-avocado-ivory px-3 py-1.5 rounded-xl border border-avocado-sage hover:border-avocado-olive transition-colors"
            >
              <span>전체 내역 보기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {recentThree.map((meeting) => {
              const hasComments = comments[meeting.date] || [];
              const isCommentOpen = activeCommentDate === meeting.date;

              return (
                <div
                  key={meeting.date}
                  className="border-2 border-avocado-sage/80 rounded-2xl p-4 bg-avocado-cream/55 hover:bg-avocado-ivory transition-colors"
                >
                  <div className="flex flex-wrap justify-between items-center gap-2 border-b border-avocado-sage/70 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-avocado-olive" />
                      <span className="text-sm font-extrabold text-avocado-ink tabular-nums">
                        {formatDate(meeting.date)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {meeting.games.map((gName, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-bold text-avocado-olive-dark bg-avocado-sage-soft px-2.5 py-0.5 border border-avocado-sage rounded-full"
                        >
                          {gName}
                        </span>
                      ))}
                    </div>
                  </div>

                  {!isCommentOpen ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-xs text-avocado-muted border-b border-avocado-sage/60">
                            <th className="py-2 px-2 font-bold w-14 text-center">순위</th>
                            <th className="py-2 px-2 font-bold">플레이어</th>
                            <th className="py-2 px-2 font-bold text-right pr-3">종합 승점</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-avocado-sage/40 text-sm">
                          {meeting.players.map((sp) => {
                            const plObj = players.find((p) => p.id === sp.playerId);
                            const rankBadge =
                              sp.rank === 1
                                ? 'bg-avocado-mustard text-avocado-ink border border-[#C89B27]'
                                : sp.rank === 2
                                ? 'bg-slate-200 text-slate-800 border border-slate-300'
                                : sp.rank === 3
                                ? 'bg-[#F5D6B8] text-[#7D4415] border border-[#DFA775]'
                                : 'bg-avocado-paper text-avocado-muted border border-avocado-sage';
                            return (
                              <tr key={sp.playerId} className="hover:bg-avocado-paper/40 transition-colors">
                                <td className="py-2.5 px-2 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-extrabold text-xs tabular-nums ${rankBadge}`}
                                  >
                                    {sp.rank}
                                  </span>
                                </td>
                                <td className="py-2.5 px-2 font-bold text-avocado-ink">
                                  <div className="flex items-center gap-2">
                                    <span>{plObj?.name || '탈퇴원'}</span>
                                    {plObj && (
                                      <span
                                        className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                                          ROLES[plObj.role]?.badgeColor
                                        }`}
                                      >
                                        {ROLES[plObj.role]?.emojiLabel}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2.5 px-2 text-right pr-3 font-extrabold text-avocado-olive tabular-nums">
                                  {sp.points}점
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div className="overflow-y-auto space-y-2 pr-1 max-h-48">
                        {hasComments.map((c) => {
                          const writer = players.find((p) => p.id === c.playerId);
                          return (
                            <div
                              key={c.id}
                              className="bg-avocado-ivory border border-avocado-sage p-3 rounded-xl text-sm relative"
                            >
                              <div className="flex justify-between items-center mb-1 pr-7">
                                <span className="font-bold text-avocado-ink flex items-center gap-1.5">
                                  <span>{writer?.name || '기타'}</span>
                                  {writer && (
                                    <span
                                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                        ROLES[writer.role]?.badgeColor
                                      }`}
                                    >
                                      {ROLES[writer.role]?.emojiLabel}
                                    </span>
                                  )}
                                </span>
                                <span className="text-xs text-avocado-muted tabular-nums">
                                  {c.timestamp}
                                </span>
                              </div>
                              <p className="text-sm text-avocado-ink/90 leading-relaxed break-all pr-7">
                                {c.text}
                              </p>
                              {authLevel !== 'GUEST' && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteComment(meeting.date, c.id)}
                                  aria-label="댓글 삭제"
                                  className="absolute top-2.5 right-2.5 text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                        {hasComments.length === 0 && (
                          <div className="text-center py-6 text-avocado-muted text-sm font-medium">
                            아직 등록된 댓글이 없습니다. 첫 번째 소감을 남겨보세요!
                          </div>
                        )}
                      </div>

                      {currentUserId ? (
                        <div className="flex gap-2 items-center bg-avocado-ivory p-2 rounded-xl border border-avocado-sage">
                          <span className="text-xs font-bold text-avocado-olive bg-avocado-sage-soft px-3 py-2 rounded-lg shrink-0">
                            {players.find((p) => p.id === currentUserId)?.name || '기타'}
                          </span>
                          <input
                            type="text"
                            placeholder="모임 후기나 댓글을 남겨보세요..."
                            value={commentTextInput}
                            onChange={(e) => setCommentTextInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                onAddComment(meeting.date);
                              }
                            }}
                            className="flex-grow bg-avocado-cream border border-avocado-sage text-sm font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-avocado-olive"
                          />
                          <button
                            type="button"
                            onClick={() => onAddComment(meeting.date)}
                            className="bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold px-3.5 py-2 rounded-lg shrink-0 inline-flex items-center gap-1 transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>등록</span>
                          </button>
                        </div>
                      ) : (
                        <div className="bg-avocado-mustard-soft border border-avocado-mustard/70 p-3 rounded-xl text-center">
                          <p className="text-xs text-[#7C590A] font-bold">
                            댓글 작성을 위해서는 상단의 [프로필 연동] 버튼을 통해 본인 인증을 먼저 진행해 주세요.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 mt-3 border-t border-avocado-sage/60 text-xs font-bold text-avocado-muted">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCommentDate(isCommentOpen ? null : meeting.date)
                      }
                      className="text-avocado-olive-dark bg-avocado-sage-soft hover:bg-avocado-sage/50 px-3 py-1.5 rounded-xl border border-avocado-sage inline-flex items-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {isCommentOpen
                          ? '순위표로 돌아가기'
                          : `댓글 ${hasComments.length}개 ${
                              hasComments.length > 0 ? '확인' : '작성'
                            }`}
                      </span>
                    </button>
                    <span className="tabular-nums">총 {meeting.players.length}명 참여</span>
                  </div>
                </div>
              );
            })}

            {recentDailyMeetings.length === 0 && (
              <div className="text-center py-16 bg-avocado-cream/70 rounded-2xl border-2 border-dashed border-avocado-sage text-avocado-muted text-sm font-bold">
                등록된 최근 모임 기록이 아직 없습니다. 첫 경기를 기록해 보세요!
              </div>
            )}
          </div>
        </section>

        {/* Right: Quick Action Poster Card + TOP 5 Leaderboard (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          {/* Quick Actions Card (Poster Olive Banner Style) */}
          <section className="bg-avocado-olive border-2 border-avocado-olive-dark text-avocado-ivory rounded-2xl p-5 shadow-poster-lg space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-avocado-mustard text-avocado-ink text-[11px] font-extrabold mb-1.5">
                  <MeepleIcon color="#546D31" className="w-3.5 h-3.5" />
                  <span>아보카도 빠른 실행</span>
                </div>
                <h2 className="font-display text-xl tracking-wide">
                  오늘 모임, 어디서부터 시작할까요?
                </h2>
              </div>
              <AvocadoMascot partyHat className="w-14 h-14 shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onSelectRecord}
                className="bg-avocado-ivory/15 hover:bg-avocado-ivory/25 border border-avocado-ivory/25 p-3.5 rounded-xl font-bold text-sm flex items-center gap-2.5 transition-colors text-left"
              >
                <PenSquare className="w-4 h-4 text-avocado-mustard shrink-0" />
                <span>점수 입력하기</span>
              </button>
              <button
                type="button"
                onClick={onSelectGames}
                className="bg-avocado-ivory/15 hover:bg-avocado-ivory/25 border border-avocado-ivory/25 p-3.5 rounded-xl font-bold text-sm flex items-center gap-2.5 transition-colors text-left"
              >
                <Gamepad2 className="w-4 h-4 text-avocado-mustard shrink-0" />
                <span>게임 라이브러리</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('hof')}
                className="bg-avocado-ivory/15 hover:bg-avocado-ivory/25 border border-avocado-ivory/25 p-3.5 rounded-xl font-bold text-sm flex items-center gap-2.5 transition-colors text-left"
              >
                <Trophy className="w-4 h-4 text-avocado-mustard shrink-0" />
                <span>전체 랭킹 보기</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('players')}
                className="bg-avocado-ivory/15 hover:bg-avocado-ivory/25 border border-avocado-ivory/25 p-3.5 rounded-xl font-bold text-sm flex items-center gap-2.5 transition-colors text-left"
              >
                <Users className="w-4 h-4 text-avocado-mustard shrink-0" />
                <span>동호회 회원 명단</span>
              </button>
            </div>
          </section>

          {/* Hall of Fame TOP 5 */}
          <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
            <div className="px-5 py-3.5 bg-avocado-mustard-soft border-b-2 border-avocado-mustard/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#8B6208]" />
                <h2 className="font-display text-lg text-avocado-ink">
                  명예의 전당 TOP 5
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('hof')}
                className="text-xs font-extrabold text-avocado-olive hover:underline"
              >
                더보기 →
              </button>
            </div>

            <div className="p-4 divide-y divide-avocado-sage/40">
              {leaderboardData.slice(0, 5).map((player, idx) => {
                const rank = idx + 1;
                const rankLabel =
                  rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}위`;
                return (
                  <div
                    key={player.id}
                    className="py-3 px-2 flex items-center justify-between hover:bg-avocado-cream/70 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base font-black w-8 text-center shrink-0 tabular-nums">
                        {rankLabel}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-avocado-ink flex items-center gap-1.5">
                          <span className="truncate">{player.name}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                              ROLES[player.role]?.badgeColor
                            }`}
                          >
                            {ROLES[player.role]?.emojiLabel}
                          </span>
                        </div>
                        <div className="text-xs text-avocado-muted font-medium mt-0.5 tabular-nums">
                          {player.playCount}회 플레이 · 1위 {player.wins}회
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="font-display text-lg text-avocado-olive tabular-nums">
                        {player.totalPoints}점
                      </span>
                    </div>
                  </div>
                );
              })}

              {leaderboardData.length === 0 && (
                <div className="text-center py-10 text-avocado-muted text-sm font-medium">
                  아직 등록된 랭킹 데이터가 없습니다.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
