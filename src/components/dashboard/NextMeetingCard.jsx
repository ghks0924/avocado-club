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
  Search,
  X,
  PlusCircle,
} from 'lucide-react';
import { sortPlayersByRole } from '../../constants/roles';
import { getMemberDisplayInfo } from '../common/MemberBadge';
import {
  MEETING_TIME_OPTIONS,
  MEETING_LOCATION_OPTIONS,
} from '../../constants/board';
import { getMeetingDDayInfo } from '../../utils/dateUtils';

function parseGamesNote(gamesNote) {
  if (!gamesNote) return [];
  const seen = new Set();
  return String(gamesNote)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => {
      if (!s) return false;
      const key = s.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function NextMeetingCard({
  nextMeeting,
  players,
  games = [],
  authLevel,
  onSaveNextMeeting,
  onQuickAddAttendee,
  onQuickAddGame,
  onStartSessionFromMeeting,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickRole, setQuickRole] = useState('GUEST');
  const [gameSearch, setGameSearch] = useState('');
  const [quickGameName, setQuickGameName] = useState('');
  const [selectedGames, setSelectedGames] = useState([]);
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
    const parsedGames = parseGamesNote(nextMeeting?.gamesNote);
    setForm({
      date: nextMeeting?.date || new Date().toISOString().split('T')[0],
      time: MEETING_TIME_OPTIONS.includes(nextMeeting?.time)
        ? nextMeeting.time
        : '저녁',
      location: MEETING_LOCATION_OPTIONS.includes(nextMeeting?.location)
        ? nextMeeting.location
        : '강서타워 5층',
      gamesNote: parsedGames.join(', '),
      memo: nextMeeting?.memo || '',
      attendeeIds: Array.isArray(nextMeeting?.attendeeIds)
        ? nextMeeting.attendeeIds
        : [],
      isPromotion: Boolean(nextMeeting?.isPromotion),
      promotionWeek: Number(nextMeeting?.promotionWeek || 1),
    });
    setSelectedGames(parsedGames);
    setGameSearch('');
    setQuickGameName('');
    setQuickName('');
    setQuickRole('GUEST');
    setIsEditing(true);
  };

  const toggleGame = (gameName) => {
    setSelectedGames((prev) => {
      const targetKey = gameName.trim().toLowerCase();
      const exists = prev.some((n) => n.trim().toLowerCase() === targetKey);
      return exists
        ? prev.filter((n) => n.trim().toLowerCase() !== targetKey)
        : [...prev, gameName.trim()];
    });
  };

  const handleQuickGameAdd = (rawTitle) => {
    const title = (rawTitle ?? quickGameName).trim();
    if (!title) return;
    if (onQuickAddGame) {
      const added = onQuickAddGame(title);
      if (added?.name) {
        setSelectedGames((prev) => {
          const targetKey = added.name.trim().toLowerCase();
          return prev.some((n) => n.trim().toLowerCase() === targetKey)
            ? prev
            : [...prev, added.name];
        });
        setQuickGameName('');
        setGameSearch('');
      }
    } else {
      setSelectedGames((prev) => {
        const targetKey = title.toLowerCase();
        return prev.some((n) => n.trim().toLowerCase() === targetKey)
          ? prev
          : [...prev, title];
      });
      setQuickGameName('');
      setGameSearch('');
    }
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
    const ok = onSaveNextMeeting({
      ...form,
      gamesNote: selectedGames.join(', '),
    });
    if (ok) {
      setIsEditing(false);
    }
  };

  const sortedPlayers = useMemo(() => sortPlayersByRole(players), [players]);

  const trimmedGameSearch = gameSearch.trim().toLowerCase();
  const filteredGames = useMemo(() => {
    if (!trimmedGameSearch) return games;
    return games.filter((g) =>
      [g.name, g.genre, g.playersRange, g.owner].some((f) =>
        String(f || '').toLowerCase().includes(trimmedGameSearch)
      )
    );
  }, [games, trimmedGameSearch]);

  const savedGames = useMemo(
    () => parseGamesNote(nextMeeting?.gamesNote),
    [nextMeeting?.gamesNote]
  );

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

            {/* Game Multi-Select + Search + Quick Add New Game */}
            <div className="bg-avocado-cream/80 border-2 border-avocado-sage rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-avocado-olive flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>예정 게임 선택 (다중 선택)</span>
                </label>
                <span className="text-xs font-extrabold text-avocado-olive-dark bg-avocado-sage-soft px-2.5 py-0.5 rounded-full border border-avocado-sage tabular-nums">
                  {selectedGames.length}개 선택됨
                </span>
              </div>

              {selectedGames.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedGames.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center gap-1 bg-avocado-olive text-avocado-ivory px-2.5 py-1 rounded-full text-xs font-bold"
                    >
                      <span>{name}</span>
                      <button
                        type="button"
                        onClick={() => toggleGame(name)}
                        aria-label={`${name} 선택 해제`}
                        className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-avocado-olive absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="게임명, 장르, 인원 검색..."
                  value={gameSearch}
                  onChange={(e) => setGameSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                    }
                  }}
                  aria-label="예정 게임 검색"
                  className="w-full bg-avocado-ivory border border-avocado-sage rounded-xl pl-8 pr-8 py-1.5 text-xs font-bold text-avocado-ink placeholder:text-avocado-muted/80 focus:outline-none focus:border-avocado-olive"
                />
                {gameSearch && (
                  <button
                    type="button"
                    onClick={() => setGameSearch('')}
                    aria-label="게임 검색어 지우기"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-avocado-muted hover:text-avocado-ink hover:bg-avocado-paper"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {filteredGames.map((g) => {
                  const isSelected = selectedGames.some(
                    (n) => n.trim().toLowerCase() === g.name.trim().toLowerCase()
                  );
                  const metaParts = [];
                  if (g.genre) metaParts.push(g.genre);
                  if (g.playersRange && g.playersRange !== '미지정') {
                    metaParts.push(`${g.playersRange}인`);
                  }
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGame(g.name)}
                      className={`flex items-center justify-between p-2 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? 'bg-avocado-sage-soft border-avocado-olive text-avocado-olive-dark'
                          : 'bg-avocado-ivory border-avocado-sage/75 text-avocado-ink hover:border-avocado-olive/60'
                      }`}
                    >
                      <span className="min-w-0 pr-1">
                        <span className="block text-xs font-bold truncate">
                          {g.name}
                        </span>
                        {metaParts.length > 0 && (
                          <span className="block text-[10px] text-avocado-muted font-semibold truncate">
                            {metaParts.join(' · ')}
                          </span>
                        )}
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

                {filteredGames.length === 0 && (
                  <div className="col-span-full py-4 text-center space-y-2">
                    <p className="text-xs font-bold text-avocado-muted">
                      {trimmedGameSearch
                        ? `'${gameSearch.trim()}' 검색 결과가 없습니다.`
                        : '등록된 게임이 없습니다.'}
                    </p>
                    {trimmedGameSearch && (
                      <button
                        type="button"
                        onClick={() => handleQuickGameAdd(gameSearch)}
                        className="inline-flex items-center gap-1 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold px-3 py-1.5 rounded-xl transition-colors"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>&apos;{gameSearch.trim()}&apos; 신규 게임으로 추가</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Add New Game (title only) */}
              <div className="pt-2 border-t border-avocado-sage/70">
                <div className="text-[11px] font-bold text-avocado-muted mb-1.5 flex items-center gap-1">
                  <PlusCircle className="w-3.5 h-3.5 text-avocado-olive" />
                  <span>목록에 없는 신규 게임 바로 추가 (타이틀만 입력)</span>
                </div>
                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <input
                    type="text"
                    placeholder="신규 게임 타이틀 입력 (예: 아줄)"
                    value={quickGameName}
                    onChange={(e) => setQuickGameName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleQuickGameAdd();
                      }
                    }}
                    className="flex-1 min-w-[160px] bg-avocado-ivory border border-avocado-sage rounded-xl px-3 py-1.5 text-xs font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                  <button
                    type="button"
                    onClick={() => handleQuickGameAdd()}
                    className="bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 transition-colors"
                  >
                    + 신규 게임 추가
                  </button>
                </div>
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
                {savedGames.length > 0 ? (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {savedGames.map((gameName) => (
                      <span
                        key={gameName}
                        className="text-xs font-extrabold text-avocado-olive-dark bg-avocado-sage-soft px-2 py-0.5 border border-avocado-sage rounded-full"
                      >
                        {gameName}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm font-extrabold text-avocado-olive mt-1">
                    현장 결정
                  </div>
                )}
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
