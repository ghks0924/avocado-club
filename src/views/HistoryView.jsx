import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  MessageSquare,
  Trash2,
  Send,
  PenSquare,
  Trophy,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { formatDate } from '../utils/dateUtils';
import { MemberBadge } from '../components/common/MemberBadge';

export function HistoryView({
  recentDailyMeetings,
  nextMeeting,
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
  onDeleteDailySessions,
  onStartSessionFromMeeting,
  focusRequest,
  onClearFocusRequest,
  onNotify,
}) {
  const [expandedDate, setExpandedDate] = useState(null);
  const [highlightedDate, setHighlightedDate] = useState(null);

  useEffect(() => {
    if (!focusRequest?.targetId) return undefined;
    const targetDate = formatDate(focusRequest.targetId);
    const exists = recentDailyMeetings.some(
      (m) => formatDate(m.date) === targetDate
    );
    if (!exists) {
      onNotify?.('⚠️ 삭제되었거나 찾을 수 없는 모임 기록입니다.');
      onClearFocusRequest?.();
      return undefined;
    }
    setExpandedDate(targetDate);
    setActiveCommentDate(targetDate);
    setHighlightedDate(targetDate);
    const scrollTimer = setTimeout(() => {
      document
        .getElementById(`history-row-${targetDate}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    const clearTimer = setTimeout(() => {
      setHighlightedDate(null);
      onClearFocusRequest?.();
    }, 2400);
    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [focusRequest, recentDailyMeetings, setActiveCommentDate, onClearFocusRequest, onNotify]);

  const toggleExpand = (date) => {
    setExpandedDate((prev) => (prev === date ? null : date));
    setActiveCommentDate(date);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm">
              모임 이력
            </span>
            <span className="text-xs font-extrabold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1 rounded-full border border-avocado-sage tabular-nums">
              총 {recentDailyMeetings.length}회차
            </span>
          </div>
          <p className="text-xs text-avocado-muted font-medium mt-1.5">
            예정된 모임과 역대 모임 기록을 표로 확인하고, 각 모임에서 바로 점수 입력으로 연결할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {authLevel === 'ADMIN' && (
            <span className="text-[#7C590A] bg-avocado-mustard-soft text-xs font-extrabold px-3 py-1.5 rounded-xl border border-avocado-mustard">
              👑 운영진 일괄 삭제 가능
            </span>
          )}
          {authLevel !== 'GUEST' && (
            <button
              type="button"
              onClick={() =>
                onStartSessionFromMeeting({
                  date: new Date().toISOString().split('T')[0],
                  attendeeIds: [],
                  isPromotion: false,
                })
              }
              className="inline-flex items-center gap-1.5 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory px-4 py-2 rounded-xl text-xs font-bold shadow-poster transition-colors"
            >
              <PenSquare className="w-3.5 h-3.5 text-avocado-mustard" />
              <span>새 모임 점수 입력</span>
            </button>
          )}
        </div>
      </section>

      {/* Upcoming Meeting Quick Connect Banner */}
      {nextMeeting && (nextMeeting.date || (nextMeeting.attendeeIds || []).length > 0) && (
        <section className="bg-avocado-mustard-soft border-2 border-avocado-mustard rounded-2xl p-4 shadow-poster flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-full bg-avocado-olive text-avocado-ivory text-xs font-extrabold">
              예정 모임
            </span>
            {nextMeeting.isPromotion && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#7C590A] border border-avocado-mustard text-xs font-extrabold">
                <Trophy className="w-3 h-3" />
                <span>승급전 {nextMeeting.promotionWeek || 1}차전</span>
              </span>
            )}
            <span className="text-sm font-extrabold text-avocado-ink tabular-nums">
              {nextMeeting.date || '날짜 미정'} · {nextMeeting.time || '저녁'} ·{' '}
              {nextMeeting.location || '강서타워 5층'}
            </span>
            {(nextMeeting.attendeeIds || []).length > 0 && (
              <span className="text-xs font-bold text-[#7C590A] tabular-nums">
                (참석 예정 {nextMeeting.attendeeIds.length}명)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onStartSessionFromMeeting(nextMeeting)}
            className="inline-flex items-center gap-1.5 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm transition-colors"
          >
            <PenSquare className="w-3.5 h-3.5 text-avocado-mustard" />
            <span>이 모임 점수 입력하기</span>
          </button>
        </section>
      )}

      {/* History Data Table */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-hidden shadow-poster">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-avocado-cream/90 text-avocado-muted text-xs border-b-2 border-avocado-sage/70">
                <th className="py-3.5 px-4 font-extrabold">모임 일자</th>
                <th className="py-3.5 px-3 font-extrabold">모임 구분</th>
                <th className="py-3.5 px-4 font-extrabold">플레이 게임</th>
                <th className="py-3.5 px-4 font-extrabold">1위 및 참여 인원</th>
                <th className="py-3.5 px-3 font-extrabold text-center">댓글</th>
                <th className="py-3.5 px-4 font-extrabold text-right">점수 입력 · 관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-avocado-sage/50 text-sm">
              {recentDailyMeetings.map((meeting) => {
                const hasComments = comments[meeting.date] || [];
                const isExpanded = expandedDate === meeting.date;
                const winner = meeting.players[0];
                const winnerObj = winner
                  ? players.find((p) => p.id === winner.playerId)
                  : null;
                const participantIds = meeting.players.map((sp) => sp.playerId);

                return (
                  <React.Fragment key={meeting.date}>
                    <tr
                      id={`history-row-${formatDate(meeting.date)}`}
                      className={`transition-colors ${
                        highlightedDate === formatDate(meeting.date)
                          ? 'bg-avocado-mustard-soft/80 ring-2 ring-inset ring-avocado-mustard'
                          : isExpanded
                          ? 'bg-avocado-sage-soft/45'
                          : 'hover:bg-avocado-paper/45'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-extrabold text-avocado-ink whitespace-nowrap tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="w-4 h-4 text-avocado-olive" />
                          <span>{formatDate(meeting.date)}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {meeting.hasPromotion ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-avocado-mustard-soft border border-avocado-mustard text-[#7C590A] text-xs font-extrabold">
                            <Trophy className="w-3 h-3" />
                            <span>
                              승급전
                              {meeting.promotionWeeks?.length > 0
                                ? ` ${meeting.promotionWeeks.join(',')}차`
                                : ''}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-avocado-paper border border-avocado-sage text-avocado-muted text-xs font-bold">
                            일반 모임
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {meeting.games.map((gName, idx) => (
                            <span
                              key={idx}
                              className="text-xs font-bold text-avocado-olive-dark bg-avocado-sage-soft px-2.5 py-0.5 border border-avocado-sage rounded-full"
                            >
                              {gName}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {winnerObj && (
                            <span className="inline-flex items-center gap-1 bg-avocado-mustard-soft border border-avocado-mustard/70 px-2.5 py-0.5 rounded-full text-xs font-extrabold text-[#7C590A] tabular-nums">
                              🥇 {winnerObj.name} ({winner.points}점)
                            </span>
                          )}
                          <span className="text-xs font-bold text-avocado-muted tabular-nums">
                            총 {meeting.players.length}명
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleExpand(meeting.date)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-avocado-sage-soft hover:bg-avocado-sage/60 text-avocado-olive-dark border border-avocado-sage text-xs font-bold transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{hasComments.length}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onStartSessionFromMeeting({
                                date: meeting.date,
                                attendeeIds: participantIds,
                                isPromotion: meeting.hasPromotion,
                                promotionWeek: meeting.promotionWeeks?.[0] || 1,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold transition-colors"
                          >
                            <PenSquare className="w-3 h-3 text-avocado-mustard" />
                            <span>점수 입력</span>
                          </button>

                          {authLevel === 'ADMIN' && (
                            <button
                              type="button"
                              onClick={() => onDeleteDailySessions(meeting.date)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>삭제</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-avocado-cream/75">
                        <td colSpan="6" className="p-5 border-t border-avocado-sage/60">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* Player Rankings */}
                            <div className="lg:col-span-6 space-y-2">
                              <div className="text-xs font-extrabold text-avocado-olive">
                                상세 순위 ({meeting.players.length}명)
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {meeting.players.map((sp) => {
                                  const plObj = players.find(
                                    (p) => p.id === sp.playerId
                                  );
                                  return (
                                    <div
                                      key={sp.playerId}
                                      className="p-2.5 rounded-xl bg-avocado-ivory border border-avocado-sage flex items-center gap-2"
                                    >
                                      <span className="w-6 h-6 rounded-full bg-avocado-paper border border-avocado-sage font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                                        {sp.rank}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-avocado-ink truncate">
                                          {plObj?.name || '탈퇴원'}
                                        </div>
                                        <div className="text-xs font-extrabold text-avocado-olive tabular-nums">
                                          {sp.points}점
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Comments */}
                            <div className="lg:col-span-6 space-y-2.5">
                              <div className="text-xs font-extrabold text-avocado-olive">
                                모임 댓글 ({hasComments.length})
                              </div>

                              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                                {hasComments.map((c) => {
                                  const writer = players.find(
                                    (p) => p.id === c.playerId
                                  );
                                  return (
                                    <div
                                      key={c.id}
                                      className="bg-avocado-ivory p-2.5 rounded-xl text-xs relative border border-avocado-sage"
                                    >
                                      <div className="flex justify-between items-center mb-1 pr-6">
                                        <span className="font-bold text-avocado-ink flex items-center gap-1.5">
                                          <span>{writer?.name || '기타'}</span>
                                          <MemberBadge player={writer} size="xs" />
                                        </span>
                                        <span className="text-[11px] text-avocado-muted tabular-nums">
                                          {c.timestamp}
                                        </span>
                                      </div>
                                      <p className="text-avocado-ink/90 break-all pr-6">
                                        {c.text}
                                      </p>
                                      {(authLevel === 'ADMIN' ||
                                        currentUserId === c.playerId) && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onDeleteComment(meeting.date, c.id)
                                          }
                                          aria-label="댓글 삭제"
                                          className="absolute top-2 right-2 text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                                {hasComments.length === 0 && (
                                  <div className="text-center py-4 bg-avocado-ivory/70 rounded-xl border border-dashed border-avocado-sage text-xs text-avocado-muted font-medium">
                                    등록된 댓글이 없습니다.
                                  </div>
                                )}
                              </div>

                              {currentUserId ? (
                                <div className="bg-avocado-ivory p-2 rounded-xl border border-avocado-sage flex gap-2 items-center">
                                  <span className="text-xs font-bold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1.5 rounded-lg shrink-0">
                                    {players.find((p) => p.id === currentUserId)?.name || '회원'}
                                  </span>
                                  <input
                                    type="text"
                                    placeholder="댓글을 작성해 주세요..."
                                    value={
                                      activeCommentDate === meeting.date
                                        ? commentTextInput
                                        : ''
                                    }
                                    onFocus={() => setActiveCommentDate(meeting.date)}
                                    onChange={(e) => {
                                      setActiveCommentDate(meeting.date);
                                      setCommentTextInput(e.target.value);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        onAddComment(meeting.date);
                                      }
                                    }}
                                    className="flex-grow bg-avocado-cream border border-avocado-sage text-xs font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-avocado-olive"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => onAddComment(meeting.date)}
                                    className="bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold px-3 py-1.5 rounded-lg shrink-0 inline-flex items-center gap-1"
                                  >
                                    <Send className="w-3 h-3" />
                                    <span>등록</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="bg-avocado-mustard-soft border border-avocado-mustard/70 p-2.5 rounded-xl text-center text-xs text-[#7C590A] font-bold">
                                  상단의 [프로필 연동] 후 댓글 작성이 가능합니다.
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}

              {recentDailyMeetings.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-16 text-center text-avocado-muted text-sm font-bold"
                  >
                    등록된 모임 기록이 없습니다. 먼저 첫 경기를 기록해 보세요!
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
