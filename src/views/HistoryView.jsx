import React from 'react';
import { CalendarDays, MessageSquare, Trash2, Send } from 'lucide-react';
import { ROLES } from '../constants/roles';
import { formatDate } from '../utils/dateUtils';

export function HistoryView({
  recentDailyMeetings,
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
}) {
  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm">
              전체 모임 히스토리
            </span>
            <span className="text-xs font-extrabold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1 rounded-full border border-avocado-sage tabular-nums">
              총 {recentDailyMeetings.length}회차
            </span>
          </div>
          <p className="text-xs text-avocado-muted font-medium mt-1.5">
            역대 모든 모임의 게임 결과와 부원들의 후기 댓글을 한곳에서 조회할 수 있습니다.
          </p>
        </div>

        {authLevel === 'ADMIN' && (
          <span className="text-[#7C590A] bg-avocado-mustard-soft text-xs font-extrabold px-3.5 py-1.5 rounded-xl border border-avocado-mustard">
            👑 운영진 일괄 삭제 권한 활성
          </span>
        )}
      </section>

      {/* 2-Column PC History Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {recentDailyMeetings.map((meeting) => {
          const hasComments = comments[meeting.date] || [];
          const isCommentOpen = activeCommentDate === meeting.date;

          return (
            <div
              key={meeting.date}
              className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-hidden shadow-poster hover:border-avocado-olive transition-colors"
            >
              <div className="bg-avocado-paper/80 px-5 py-3.5 border-b-2 border-avocado-sage/70 flex flex-wrap justify-between items-center gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-avocado-ivory border border-avocado-sage text-avocado-ink text-xs px-3 py-1 rounded-xl font-extrabold inline-flex items-center gap-1.5 tabular-nums">
                    <CalendarDays className="w-3.5 h-3.5 text-avocado-olive" />
                    <span>{formatDate(meeting.date)}</span>
                  </span>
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

                {authLevel === 'ADMIN' && (
                  <button
                    type="button"
                    onClick={() => onDeleteDailySessions(meeting.date)}
                    className="text-xs text-rose-600 hover:text-rose-700 font-bold px-2.5 py-1 rounded-lg hover:bg-rose-50 inline-flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>일괄 삭제</span>
                  </button>
                )}
              </div>

              <div className="p-5 space-y-4">
                {!isCommentOpen ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {meeting.players.map((sp) => {
                      const plObj = players.find((p) => p.id === sp.playerId);
                      let badgeBg =
                        'bg-avocado-cream border-avocado-sage text-avocado-ink';
                      if (sp.rank === 1) {
                        badgeBg =
                          'bg-avocado-mustard-soft border-avocado-mustard text-[#7C590A]';
                      } else if (sp.rank === 2) {
                        badgeBg =
                          'bg-slate-100 border-slate-300 text-slate-800';
                      } else if (sp.rank === 3) {
                        badgeBg =
                          'bg-[#F9E7D6] border-[#DFA775] text-[#7D4415]';
                      }

                      return (
                        <div
                          key={sp.playerId}
                          className={`p-2.5 rounded-xl border-2 flex items-center gap-2.5 ${badgeBg}`}
                        >
                          <span className="w-6 h-6 rounded-full bg-avocado-ivory border border-current/20 font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                            {sp.rank}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-xs sm:text-sm truncate">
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
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2 pr-1 max-h-52 overflow-y-auto">
                      {hasComments.map((c) => {
                        const writer = players.find((p) => p.id === c.playerId);
                        return (
                          <div
                            key={c.id}
                            className="bg-avocado-cream/80 p-3 rounded-xl text-sm relative border border-avocado-sage"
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
                            <p className="text-avocado-ink/90 leading-relaxed break-all pr-7">
                              {c.text}
                            </p>

                            {(authLevel === 'ADMIN' ||
                              currentUserId === c.playerId) && (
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
                          등록된 댓글이 아직 없습니다.
                        </div>
                      )}
                    </div>

                    {currentUserId ? (
                      <div className="bg-avocado-cream p-2 rounded-xl border border-avocado-sage flex gap-2 items-center">
                        <span className="text-xs font-bold text-avocado-olive bg-avocado-sage-soft px-3 py-2 rounded-lg shrink-0">
                          {players.find((p) => p.id === currentUserId)?.name || '기타'}
                        </span>
                        <input
                          type="text"
                          placeholder="댓글을 작성해 주세요..."
                          value={commentTextInput}
                          onChange={(e) => setCommentTextInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              onAddComment(meeting.date);
                            }
                          }}
                          className="flex-grow bg-avocado-ivory border border-avocado-sage text-sm font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-avocado-olive"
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
                          댓글 작성을 위해서는 상단의 [프로필 연동] 버튼을 통해 본인 인증을 먼저 진행해 주십시오.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-avocado-sage/60 flex justify-between items-center text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveCommentDate(isCommentOpen ? null : meeting.date)
                    }
                    className="text-avocado-olive-dark bg-avocado-sage-soft hover:bg-avocado-sage/50 px-3 py-1.5 rounded-xl border border-avocado-sage inline-flex items-center gap-1.5 font-bold transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>
                      {isCommentOpen
                        ? '순위 요약 보기'
                        : `댓글 ${hasComments.length}개 확인`}
                    </span>
                  </button>
                  <span className="text-avocado-muted font-bold tabular-nums">
                    총 {meeting.players.length}명 참여
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {recentDailyMeetings.length === 0 && (
          <div className="col-span-full bg-avocado-ivory border-2 border-dashed border-avocado-sage p-16 text-center text-avocado-muted rounded-2xl text-sm font-bold">
            등록된 모임 기록이 없습니다. 먼저 첫 경기를 기록해 보세요!
          </div>
        )}
      </section>
    </div>
  );
}
