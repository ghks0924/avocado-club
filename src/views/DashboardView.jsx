import React, { useState } from 'react';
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
  Megaphone,
  Pin,
  MapPin,
  Clock,
  Pencil,
} from 'lucide-react';
import { ROLES } from '../constants/roles';
import { TIERS, TIER_ORDER } from '../constants/tiers';
import { BOARD_CATEGORIES } from '../constants/board';
import { getSeasonLabel } from '../utils/seasonUtils';
import { formatDate } from '../utils/dateUtils';
import {
  AvocadoMascot,
  MeepleIcon,
  PosterDiceIcon,
} from '../components/icons/AvocadoIllustrations';
import { TierBadge } from '../components/common/TierBadge';

export function DashboardView({
  uniqueDatesCount,
  fullMemberCount,
  associateAndGuestCount,
  recentDailyMeetings,
  leaderboardData,
  currentSeasonKey,
  currentSeasonTierMap,
  players,
  comments,
  notices,
  nextMeeting,
  activeCommentDate,
  setActiveCommentDate,
  commentTextInput,
  setCommentTextInput,
  currentUserId,
  authLevel,
  onAddComment,
  onDeleteComment,
  onSaveNextMeeting,
  onNavigateTab,
  onSelectRecord,
  onSelectGames,
}) {
  const latestMeeting = recentDailyMeetings[0] || null;
  const topNotices = notices.slice(0, 3);

  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    time: '',
    location: '',
    gamesNote: '',
    memo: '',
  });

  const openScheduleEditor = () => {
    setScheduleForm({
      date: nextMeeting?.date || new Date().toISOString().split('T')[0],
      time: nextMeeting?.time || '',
      location: nextMeeting?.location || '',
      gamesNote: nextMeeting?.gamesNote || '',
      memo: nextMeeting?.memo || '',
    });
    setIsEditingSchedule(true);
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    const ok = onSaveNextMeeting(scheduleForm);
    if (ok) {
      setIsEditingSchedule(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top 3 KPI Metric Cards */}
      <section aria-label="핵심 지표" className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        {/* Left Column (7 cols): 1. 공지사항 2. 다음 모임 일정 3. 가장 최근 모임 */}
        <div className="xl:col-span-7 space-y-6">
          {/* 1. 공지사항 & 운영규칙 카드 */}
          <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
            <div className="px-6 py-3.5 bg-avocado-paper/75 border-b-2 border-avocado-sage/70 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm tracking-wide inline-flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-avocado-mustard" />
                  <span>공지사항 & 운영규칙</span>
                </span>
                <span className="text-xs font-bold text-avocado-olive bg-avocado-sage-soft px-2.5 py-0.5 rounded-full border border-avocado-sage tabular-nums">
                  {notices.length}건
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('board')}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-avocado-olive hover:text-avocado-olive-dark bg-avocado-ivory px-3 py-1.5 rounded-xl border border-avocado-sage hover:border-avocado-olive transition-colors"
              >
                <span>게시판 전체 보기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-2.5">
              {topNotices.map((notice) => {
                const cat =
                  BOARD_CATEGORIES[notice.category] || BOARD_CATEGORIES.NOTICE;
                return (
                  <button
                    key={notice.id}
                    type="button"
                    onClick={() => onNavigateTab('board')}
                    className="w-full text-left p-3.5 rounded-xl border-2 border-avocado-sage/75 bg-avocado-cream/60 hover:bg-avocado-sage-soft/45 hover:border-avocado-olive transition-all flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {notice.isPinned && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-avocado-mustard text-avocado-ink">
                            <Pin className="w-2.5 h-2.5" />
                            <span>고정</span>
                          </span>
                        )}
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${cat.badgeColor}`}
                        >
                          {cat.emojiLabel}
                        </span>
                        <span className="font-extrabold text-sm text-avocado-ink truncate">
                          {notice.title}
                        </span>
                      </div>
                      <p className="text-xs text-avocado-muted line-clamp-1">
                        {notice.content}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-avocado-muted shrink-0 tabular-nums">
                      {formatDate(notice.createdAt)}
                    </span>
                  </button>
                );
              })}

              {topNotices.length === 0 && (
                <div className="text-center py-6 bg-avocado-cream/60 rounded-xl border border-dashed border-avocado-sage space-y-2">
                  <p className="text-xs font-bold text-avocado-muted">
                    등록된 공지사항이나 운영규칙이 없습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('board')}
                    className="text-xs font-extrabold text-avocado-olive hover:underline"
                  >
                    게시판에 첫 글 작성하기 →
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 2. 다음 모임 일정 카드 */}
          <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
            <div className="px-6 py-3.5 bg-avocado-mustard-soft border-b-2 border-avocado-mustard/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#8B6208]" />
                <h2 className="font-display text-lg text-avocado-ink">
                  다음 모임 일정
                </h2>
              </div>
              {authLevel !== 'GUEST' && !isEditingSchedule && (
                <button
                  type="button"
                  onClick={openScheduleEditor}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7C590A] bg-white/80 hover:bg-white px-3 py-1.5 rounded-xl border border-avocado-mustard/70 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{nextMeeting?.date ? '일정 수정' : '일정 등록'}</span>
                </button>
              )}
            </div>

            <div className="p-5">
              {isEditingSchedule ? (
                <form onSubmit={handleScheduleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-avocado-olive mb-1">
                        모임 날짜
                      </label>
                      <input
                        type="date"
                        required
                        value={scheduleForm.date}
                        onChange={(e) =>
                          setScheduleForm((prev) => ({
                            ...prev,
                            date: e.target.value,
                          }))
                        }
                        className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-avocado-olive mb-1">
                        시간
                      </label>
                      <input
                        type="text"
                        placeholder="예: 오후 6:30"
                        value={scheduleForm.time}
                        onChange={(e) =>
                          setScheduleForm((prev) => ({
                            ...prev,
                            time: e.target.value,
                          }))
                        }
                        className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-avocado-olive mb-1">
                        장소
                      </label>
                      <input
                        type="text"
                        placeholder="예: 사내 라운지 / 보드게임 카페"
                        value={scheduleForm.location}
                        onChange={(e) =>
                          setScheduleForm((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }))
                        }
                        className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-avocado-olive mb-1">
                        예정 게임
                      </label>
                      <input
                        type="text"
                        placeholder="예: 스컬킹, 카멜업"
                        value={scheduleForm.gamesNote}
                        onChange={(e) =>
                          setScheduleForm((prev) => ({
                            ...prev,
                            gamesNote: e.target.value,
                          }))
                        }
                        className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-avocado-olive mb-1">
                      안내 메모
                    </label>
                    <input
                      type="text"
                      placeholder="예: 챔피언전 3주차 진행 예정! 늦지 않게 모여요"
                      value={scheduleForm.memo}
                      onChange={(e) =>
                        setScheduleForm((prev) => ({
                          ...prev,
                          memo: e.target.value,
                        }))
                      }
                      className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditingSchedule(false)}
                      className="px-4 py-2 rounded-xl bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink text-xs font-bold border border-avocado-sage transition-colors"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold shadow-poster transition-colors"
                    >
                      일정 저장
                    </button>
                  </div>
                </form>
              ) : nextMeeting && (nextMeeting.date || nextMeeting.location || nextMeeting.memo) ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-avocado-cream/80 border border-avocado-sage rounded-xl p-3">
                      <div className="text-[11px] font-bold text-avocado-muted flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-avocado-olive" />
                        <span>일시</span>
                      </div>
                      <div className="text-sm font-extrabold text-avocado-ink mt-1 tabular-nums">
                        {nextMeeting.date || '미정'}
                      </div>
                      {nextMeeting.time && (
                        <div className="text-xs font-bold text-avocado-olive mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{nextMeeting.time}</span>
                        </div>
                      )}
                    </div>

                    <div className="bg-avocado-cream/80 border border-avocado-sage rounded-xl p-3">
                      <div className="text-[11px] font-bold text-avocado-muted flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-avocado-olive" />
                        <span>장소</span>
                      </div>
                      <div className="text-sm font-extrabold text-avocado-ink mt-1">
                        {nextMeeting.location || '미정'}
                      </div>
                    </div>

                    <div className="bg-avocado-cream/80 border border-avocado-sage rounded-xl p-3">
                      <div className="text-[11px] font-bold text-avocado-muted flex items-center gap-1">
                        <Gamepad2 className="w-3.5 h-3.5 text-avocado-olive" />
                        <span>예정 게임</span>
                      </div>
                      <div className="text-sm font-extrabold text-avocado-olive mt-1">
                        {nextMeeting.gamesNote || '현장 결정'}
                      </div>
                    </div>
                  </div>

                  {nextMeeting.memo && (
                    <div className="bg-avocado-sage-soft/75 border border-avocado-sage rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-avocado-ink">
                      💡 {nextMeeting.memo}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 bg-avocado-cream/60 rounded-xl border border-dashed border-avocado-sage text-xs font-bold text-avocado-muted">
                  예정된 다음 모임 일정이 아직 등록되지 않았습니다.
                </div>
              )}
            </div>
          </section>

          {/* 3. 가장 최근 모임 (1건) */}
          <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
            <div className="px-6 py-3.5 bg-avocado-paper/70 border-b-2 border-avocado-sage/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm tracking-wide">
                  가장 최근 모임
                </span>
                {latestMeeting && (
                  <span className="text-xs font-extrabold text-avocado-ink bg-avocado-ivory px-2.5 py-1 rounded-full border border-avocado-sage tabular-nums">
                    {formatDate(latestMeeting.date)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('history')}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-avocado-olive hover:text-avocado-olive-dark bg-avocado-ivory px-3 py-1.5 rounded-xl border border-avocado-sage hover:border-avocado-olive transition-colors"
              >
                <span>전체 히스토리</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5">
              {latestMeeting ? (() => {
                const hasComments = comments[latestMeeting.date] || [];
                const isCommentOpen = activeCommentDate === latestMeeting.date;

                return (
                  <div className="border-2 border-avocado-sage/80 rounded-2xl p-4 bg-avocado-cream/55">
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-avocado-sage/70 pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-avocado-olive" />
                        <span className="text-sm font-extrabold text-avocado-ink tabular-nums">
                          {formatDate(latestMeeting.date)}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {latestMeeting.games.map((gName, idx) => (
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
                            {latestMeeting.players.map((sp) => {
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
                                    <div className="flex flex-wrap items-center gap-1.5">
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
                                      <TierBadge tier={plObj?.tier} size="xs" />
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
                                    onClick={() => onDeleteComment(latestMeeting.date, c.id)}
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
                                  onAddComment(latestMeeting.date);
                                }
                              }}
                              className="flex-grow bg-avocado-cream border border-avocado-sage text-sm font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-avocado-olive"
                            />
                            <button
                              type="button"
                              onClick={() => onAddComment(latestMeeting.date)}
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
                          setActiveCommentDate(
                            isCommentOpen ? null : latestMeeting.date
                          )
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
                      <span className="tabular-nums">
                        총 {latestMeeting.players.length}명 참여
                      </span>
                    </div>
                  </div>
                );
              })() : (
                <div className="text-center py-10 bg-avocado-cream/70 rounded-2xl border-2 border-dashed border-avocado-sage text-avocado-muted text-sm font-bold">
                  등록된 모임 기록이 아직 없습니다. 첫 경기를 기록해 보세요!
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Quick Actions + 4-Tier Table */}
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

          {/* 4-Tier Table Card */}
          <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
            {(() => {
              const hasConfirmedTiers = players.some((p) => Boolean(p.tier));
              const scoreById = new Map(
                leaderboardData.map((p) => [p.id, p.totalPoints])
              );

              return (
                <>
                  <div className="px-5 py-3.5 bg-avocado-mustard-soft border-b-2 border-avocado-mustard/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Trophy className="w-4 h-4 text-[#8B6208] shrink-0" />
                      <h2 className="font-display text-lg text-avocado-ink truncate">
                        시즌 티어 표
                      </h2>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/80 border border-avocado-mustard/70 text-[#7C590A] shrink-0">
                        {hasConfirmedTiers
                          ? '공식 유지'
                          : `${getSeasonLabel(currentSeasonKey).split(' ')[0]} 예상`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('hof')}
                      className="text-xs font-extrabold text-avocado-olive hover:underline shrink-0"
                    >
                      전체 보기 →
                    </button>
                  </div>

                  <div className="p-4">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="text-xs text-avocado-muted border-b-2 border-avocado-sage/70">
                            <th className="py-2 px-2.5 font-extrabold w-28">등급</th>
                            <th className="py-2 px-2.5 font-extrabold w-14 text-center">정원</th>
                            <th className="py-2 px-2.5 font-extrabold">해당 회원</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-avocado-sage/45 text-sm">
                          {TIER_ORDER.map((tierKey) => {
                            const meta = TIERS[tierKey];
                            const members = hasConfirmedTiers
                              ? players
                                  .filter((p) => p.tier === tierKey)
                                  .sort(
                                    (a, b) =>
                                      (scoreById.get(b.id) || 0) -
                                      (scoreById.get(a.id) || 0)
                                  )
                              : leaderboardData.filter(
                                  (p) => currentSeasonTierMap.get(p.id) === tierKey
                                );

                            return (
                              <tr
                                key={tierKey}
                                className="hover:bg-avocado-cream/65 transition-colors"
                              >
                                <td className="py-3 px-2.5 align-middle">
                                  <TierBadge tier={tierKey} size="sm" />
                                </td>
                                <td className="py-3 px-2.5 text-center text-xs font-extrabold text-avocado-muted tabular-nums align-middle">
                                  {meta.quota}명
                                </td>
                                <td className="py-3 px-2.5 align-middle">
                                  {members.length > 0 ? (
                                    <div className="flex flex-wrap gap-1.5">
                                      {members.map((m) => (
                                        <span
                                          key={m.id}
                                          className="inline-flex items-center gap-1.5 bg-avocado-cream px-2.5 py-1 rounded-xl border border-avocado-sage text-xs font-bold text-avocado-ink"
                                        >
                                          <span>{m.name}</span>
                                          <span className="text-[11px] font-extrabold text-avocado-olive tabular-nums">
                                            {scoreById.get(m.id) ?? 0}점
                                          </span>
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-avocado-muted font-medium">
                                      배정 대기중
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              );
            })()}
          </section>
        </div>
      </div>
    </div>
  );
}
