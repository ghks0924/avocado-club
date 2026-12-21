import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  Gamepad2,
  Pencil,
  Users,
  UserPlus,
  Check,
  PenSquare,
  Trophy,
} from 'lucide-react';
import { sortPlayersByRole } from '../../constants/roles';
import { getMemberDisplayInfo } from '../common/MemberBadge';
import {
  MEETING_TIME_OPTIONS,
  MEETING_LOCATION_OPTIONS,
} from '../../constants/board';
import { getMeetingDDayInfo } from '../../utils/dateUtils';

export function NextMeetingCard({
  nextMeeting,
  players,
  authLevel,
  onSaveNextMeeting,
  onQuickAddAttendee,
  onStartSessionFromMeeting,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickRole, setQuickRole] = useState('GUEST');
  const [form, setForm] = useState({
    date: '',
    time: '저녁',
    location: '강서타워 5층',
    gamesNote: '',
    memo: '',
    attendeeIds: [],
    isPromotion: false,
    promotionWeek: 1,
  });

  const openEditor = () => {
    setForm({
      date: nextMeeting?.date || new Date().toISOString().split('T')[0],
      time: MEETING_TIME_OPTIONS.includes(nextMeeting?.time)
        ? nextMeeting.time
        : '저녁',
      location: MEETING_LOCATION_OPTIONS.includes(nextMeeting?.location)
        ? nextMeeting.location
        : '강서타워 5층',
      gamesNote: nextMeeting?.gamesNote || '',
      memo: nextMeeting?.memo || '',
      attendeeIds: Array.isArray(nextMeeting?.attendeeIds)
        ? nextMeeting.attendeeIds
        : [],
      isPromotion: Boolean(nextMeeting?.isPromotion),
      promotionWeek: Number(nextMeeting?.promotionWeek || 1),
    });
    setQuickName('');
    setQuickRole('GUEST');
    setIsEditing(true);
  };

  const toggleAttendee = (playerId) => {
    setForm((prev) => {
      const exists = prev.attendeeIds.includes(playerId);
      return {
        ...prev,
        attendeeIds: exists
          ? prev.attendeeIds.filter((id) => id !== playerId)
          : [...prev.attendeeIds, playerId],
      };
    });
  };

  const handleQuickAdd = () => {
    if (!quickName.trim()) return;
    const newId = onQuickAddAttendee({ name: quickName, role: quickRole });
    if (newId) {
      setForm((prev) => ({
        ...prev,
        attendeeIds: prev.attendeeIds.includes(newId)
          ? prev.attendeeIds
          : [...prev.attendeeIds, newId],
      }));
      setQuickName('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onSaveNextMeeting(form);
    if (ok) {
      setIsEditing(false);
    }
  };

  const sortedPlayers = useMemo(() => sortPlayersByRole(players), [players]);

  const savedAttendees = useMemo(
    () =>
      sortPlayersByRole(
        (nextMeeting?.attendeeIds || [])
          .map((id) => players.find((p) => p.id === id))
          .filter(Boolean)
      ),
    [nextMeeting?.attendeeIds, players]
  );

  const hasSavedMeeting = Boolean(
    nextMeeting &&
      (nextMeeting.date ||
        nextMeeting.location ||
        nextMeeting.memo ||
        savedAttendees.length > 0)
  );

  const ddayInfo = getMeetingDDayInfo(nextMeeting?.date);

  return (
    <section
      id="next-meeting-card"
      className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden"
    >
      <div className="px-6 py-3.5 bg-avocado-mustard-soft border-b-2 border-avocado-mustard/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#8B6208]" />
          <h2 className="font-display text-lg text-avocado-ink">
            다음 모임 일정
          </h2>
          {ddayInfo && !isEditing && (
            <span
              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full tabular-nums ${
                ddayInfo.status === 'today'
                  ? 'bg-rose-600 text-white'
                  : ddayInfo.status === 'past'
                  ? 'bg-avocado-paper text-avocado-muted border border-avocado-sage'
                  : 'bg-avocado-olive text-avocado-mustard'
              }`}
            >
              {ddayInfo.label}
            </span>
          )}
          {nextMeeting?.isPromotion && !isEditing && (
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-avocado-olive text-avocado-ivory">
              <Trophy className="w-3 h-3 text-avocado-mustard" />
              <span>승급전 {nextMeeting.promotionWeek || 1}차전</span>
            </span>
          )}
          {savedAttendees.length > 0 && !isEditing && (
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/85 border border-avocado-mustard/70 text-[#7C590A] tabular-nums">
              참석 {savedAttendees.length}명
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isEditing && hasSavedMeeting && (
            <button
              type="button"
              onClick={() => onStartSessionFromMeeting(nextMeeting)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory px-3 py-1.5 rounded-xl shadow-sm transition-colors"
            >
              <PenSquare className="w-3.5 h-3.5 text-avocado-mustard" />
              <span>이 모임 점수 입력</span>
            </button>
          )}
          {authLevel !== 'GUEST' && !isEditing && (
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7C590A] bg-white/85 hover:bg-white px-3 py-1.5 rounded-xl border border-avocado-mustard/70 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{hasSavedMeeting ? '일정 수정' : '모임 생성'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-5">
        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1">
                  모임 날짜
                </label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1">
                  시간
                </label>
                <select
                  value={form.time}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, time: e.target.value }))
                  }
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                >
                  {MEETING_TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1">
                  장소
                </label>
                <select
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                >
                  {MEETING_LOCATION_OPTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1">
                  예정 게임
                </label>
                <input
                  type="text"
                  placeholder="예: 스컬킹, 카멜업"
                  value={form.gamesNote}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gamesNote: e.target.value }))
                  }
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1">
                  안내 메모
                </label>
                <input
                  type="text"
                  placeholder="예: 외부 장소 상세 주소나 안내사항"
                  value={form.memo}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, memo: e.target.value }))
                  }
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                />
              </div>
            </div>

            {/* 승급전 여부 체크박스 */}
            <div className="bg-avocado-mustard-soft/75 border-2 border-avocado-mustard/60 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isPromotion}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      isPromotion: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#546D31]"
                />
                <span className="text-xs sm:text-sm font-extrabold text-[#7C590A] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#8B6208]" />
                  <span>승급전 모임으로 진행 (한 달 4회 합산 반영)</span>
                </span>
              </label>

              {form.isPromotion && (
                <select
                  value={form.promotionWeek}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      promotionWeek: parseInt(e.target.value, 10) || 1,
                    }))
                  }
                  className="bg-avocado-ivory border border-avocado-mustard rounded-lg px-3 py-1.5 text-xs font-extrabold text-avocado-ink focus:outline-none"
                >
                  {[1, 2, 3, 4].map((w) => (
                    <option key={w} value={w}>
                      {w}차전 (4회 중 {w}번째)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Attendee Multi-Select + Quick New Member Input */}
            <div className="bg-avocado-cream/80 border-2 border-avocado-sage rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-avocado-olive flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>참석인원 선택 (회원 · 게스트)</span>
                </label>
                <span className="text-xs font-extrabold text-avocado-olive-dark bg-avocado-sage-soft px-2.5 py-0.5 rounded-full border border-avocado-sage tabular-nums">
                  {form.attendeeIds.length}명 선택됨
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {sortedPlayers.map((p) => {
                  const isSelected = form.attendeeIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleAttendee(p.id)}
                      className={`flex items-center justify-between p-2 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? 'bg-avocado-sage-soft border-avocado-olive text-avocado-olive-dark'
                          : 'bg-avocado-ivory border-avocado-sage/75 text-avocado-ink hover:border-avocado-olive/60'
                      }`}
                    >
                      <span className="min-w-0 pr-1">
                        <span className="block text-xs font-bold truncate">
                          {p.name}
                        </span>
                        <span className="block text-[10px] text-avocado-muted font-semibold truncate">
                          {getMemberDisplayInfo(p).emojiLabel}
                        </span>
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-avocado-olive border-avocado-olive text-white'
                            : 'border-avocado-sage bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Add New Attendee / Guest */}
              <div className="pt-2 border-t border-avocado-sage/70">
                <div className="text-[11px] font-bold text-avocado-muted mb-1.5 flex items-center gap-1">
                  <UserPlus className="w-3.5 h-3.5 text-avocado-olive" />
                  <span>목록에 없는 신규 게스트/인원 바로 추가</span>
                </div>
                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <input
                    type="text"
                    placeholder="신규 이름 입력 (예: 김신규)"
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleQuickAdd();
                      }
                    }}
                    className="flex-1 min-w-[140px] bg-avocado-ivory border border-avocado-sage rounded-xl px-3 py-1.5 text-xs font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                  <select
                    value={quickRole}
                    onChange={(e) => setQuickRole(e.target.value)}
                    className="bg-avocado-ivory border border-avocado-sage rounded-xl px-2.5 py-1.5 text-xs font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  >
                    <option value="GUEST">👤 게스트</option>
                    <option value="ASSOCIATE">🌱 준회원</option>
                    {authLevel === 'ADMIN' && (
                      <option value="REGULAR">🌳 정회원</option>
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className="bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 transition-colors"
                  >
                    + 추가
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink text-xs font-bold border border-avocado-sage transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold shadow-poster transition-colors"
              >
                모임 일정 저장
              </button>
            </div>
          </form>
        ) : hasSavedMeeting ? (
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

            {savedAttendees.length > 0 && (
              <div className="bg-avocado-cream/70 border border-avocado-sage rounded-xl p-3 space-y-2">
                <div className="text-[11px] font-extrabold text-avocado-olive flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>참석 예정 인원 ({savedAttendees.length}명)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {savedAttendees.map((p) => (
                    <span
                      key={p.id}
                      className="inline-flex items-center gap-1 bg-avocado-ivory px-2.5 py-1 rounded-full border border-avocado-sage text-xs font-bold text-avocado-ink"
                    >
                      <span>{p.name}</span>
                      <span className="text-[10px] text-avocado-muted">
                        ({getMemberDisplayInfo(p).label})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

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
  );
}
