import React, { useState } from 'react';
import {
  Vote,
  Plus,
  Trash2,
  Check,
  CalendarCheck2,
  X,
} from 'lucide-react';
import {
  MEETING_TIME_OPTIONS,
  MEETING_LOCATION_OPTIONS,
} from '../../constants/board';

export function MeetingPollCard({
  meetingPoll,
  players,
  currentUserId,
  authLevel,
  onCreatePoll,
  onToggleVote,
  onConfirmOption,
  onDeletePoll,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState([]);

  const startCreate = () => {
    const today = new Date().toISOString().split('T')[0];
    setTitle('다음 모임 일정 투표');
    setOptions([
      {
        id: `opt_${Date.now()}_0`,
        date: today,
        time: '저녁',
        location: '강서타워 5층',
      },
    ]);
    setIsCreating(true);
  };

  const addOptionRow = () => {
    const lastDate =
      options[options.length - 1]?.date ||
      new Date().toISOString().split('T')[0];
    setOptions((prev) => [
      ...prev,
      {
        id: `opt_${Date.now()}_${prev.length}`,
        date: lastDate,
        time: '저녁',
        location: '강서타워 5층',
      },
    ]);
  };

  const updateOption = (idx, field, val) => {
    setOptions((prev) =>
      prev.map((opt, i) => (i === idx ? { ...opt, [field]: val } : opt))
    );
  };

  const removeOption = (idx) => {
    if (options.length <= 1) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onCreatePoll({ title, options });
    if (ok) {
      setIsCreating(false);
    }
  };

  const playerMap = new Map(players.map((p) => [p.id, p]));
  const isClosed = meetingPoll?.status === 'CLOSED';

  return (
    <section
      id="meeting-poll-card"
      className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden"
    >
      <div className="px-6 py-3.5 bg-avocado-paper/75 border-b-2 border-avocado-sage/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm tracking-wide inline-flex items-center gap-1.5">
            <Vote className="w-3.5 h-3.5 text-avocado-mustard" />
            <span>모임 일정 투표</span>
          </span>
          {meetingPoll && !isCreating && (
            <span
              className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                isClosed
                  ? 'bg-avocado-paper text-avocado-muted border-avocado-sage'
                  : 'bg-avocado-sage-soft text-avocado-olive-dark border-avocado-sage'
              }`}
            >
              {isClosed ? '일정 확정됨' : '투표 진행중'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {authLevel !== 'GUEST' && !isCreating && (
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-avocado-olive bg-avocado-ivory hover:bg-avocado-sage-soft px-3 py-1.5 rounded-xl border border-avocado-sage transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{meetingPoll ? '새 투표 열기' : '투표 만들기'}</span>
            </button>
          )}
          {authLevel !== 'GUEST' && meetingPoll && !isCreating && (
            <button
              type="button"
              onClick={onDeletePoll}
              aria-label="투표 삭제"
              className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-xl border border-rose-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="p-5">
        {isCreating ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-avocado-olive mb-1">
                투표 제목
              </label>
              <input
                type="text"
                required
                placeholder="예: 12월 4주차 모임 일정 투표"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-avocado-olive">
                  후보 일정 목록 (복수 투표 가능)
                </label>
                <button
                  type="button"
                  onClick={addOptionRow}
                  className="text-xs font-extrabold text-avocado-olive hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>후보 추가</span>
                </button>
              </div>

              {options.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-avocado-cream/80 p-2.5 rounded-xl border border-avocado-sage"
                >
                  <div className="sm:col-span-5">
                    <input
                      type="date"
                      required
                      value={opt.date}
                      onChange={(e) =>
                        updateOption(idx, 'date', e.target.value)
                      }
                      className="w-full bg-avocado-ivory border border-avocado-sage rounded-lg px-2.5 py-1.5 text-xs font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={opt.time}
                      onChange={(e) =>
                        updateOption(idx, 'time', e.target.value)
                      }
                      className="w-full bg-avocado-ivory border border-avocado-sage rounded-lg px-2 py-1.5 text-xs font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                    >
                      {MEETING_TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={opt.location}
                      onChange={(e) =>
                        updateOption(idx, 'location', e.target.value)
                      }
                      className="w-full bg-avocado-ivory border border-avocado-sage rounded-lg px-2 py-1.5 text-xs font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                    >
                      {MEETING_LOCATION_OPTIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeOption(idx)}
                      disabled={options.length <= 1}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                      aria-label="후보 제거"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 rounded-xl bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink text-xs font-bold border border-avocado-sage"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold shadow-poster"
              >
                투표 시작하기
              </button>
            </div>
          </form>
        ) : meetingPoll ? (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-extrabold text-base text-avocado-ink">
                {meetingPoll.title}
              </h3>
              <span className="text-xs text-avocado-muted font-semibold">
                제안: {meetingPoll.createdBy || '회원'} · 복수 선택 가능
              </span>
            </div>

            {!currentUserId && !isClosed && (
              <div className="bg-avocado-mustard-soft border border-avocado-mustard/70 rounded-xl px-3.5 py-2 text-xs font-bold text-[#7C590A]">
                상단의 [프로필 연동]을 완료하면 원하는 날짜에 투표할 수 있습니다.
              </div>
            )}

            <div className="space-y-2.5">
              {meetingPoll.options.map((opt) => {
                const voters = Array.isArray(meetingPoll.votes?.[opt.id])
                  ? meetingPoll.votes[opt.id]
                  : [];
                const hasVoted = Boolean(
                  currentUserId && voters.includes(currentUserId)
                );

                return (
                  <div
                    key={opt.id}
                    className={`p-3.5 rounded-xl border-2 transition-all space-y-2 ${
                      hasVoted
                        ? 'bg-avocado-sage-soft/70 border-avocado-olive'
                        : 'bg-avocado-cream/65 border-avocado-sage/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-avocado-ink tabular-nums">
                          {opt.date}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-avocado-ivory border border-avocado-sage text-avocado-olive">
                          {opt.time}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-avocado-ivory border border-avocado-sage text-avocado-ink">
                          {opt.location}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-avocado-olive tabular-nums">
                          {voters.length}표
                        </span>

                        {!isClosed && (
                          <button
                            type="button"
                            onClick={() => onToggleVote(opt.id)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                              hasVoted
                                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                                : 'bg-avocado-ivory hover:bg-avocado-sage-soft text-avocado-ink border border-avocado-sage'
                            }`}
                          >
                            {hasVoted && <Check className="w-3.5 h-3.5" />}
                            <span>{hasVoted ? '투표함' : '가능해요'}</span>
                          </button>
                        )}

                        {authLevel !== 'GUEST' && !isClosed && (
                          <button
                            type="button"
                            onClick={() => onConfirmOption(opt)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-avocado-mustard hover:bg-[#dcae36] text-avocado-ink transition-colors"
                          >
                            <CalendarCheck2 className="w-3.5 h-3.5" />
                            <span>모임 확정</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {voters.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {voters.map((pid) => {
                          const member = playerMap.get(pid);
                          return (
                            <span
                              key={pid}
                              className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/85 border border-avocado-sage text-avocado-ink"
                            >
                              {member?.name || '회원'}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 bg-avocado-cream/60 rounded-xl border border-dashed border-avocado-sage text-xs font-bold text-avocado-muted">
            진행중인 모임 일정 투표가 없습니다. 우측 상단 버튼으로 투표를 열어보세요!
          </div>
        )}
      </div>
    </section>
  );
}
