import React, { useEffect, useMemo, useState } from 'react';
import {
  Gamepad2,
  Plus,
  Pencil,
  Trash2,
  Lightbulb,
  Lock,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import { GENRE_OPTIONS } from '../constants/defaultGames';

export function GamesView({
  games,
  gameSubTab,
  setGameSubTab,
  authLevel,
  newGameName,
  setNewGameName,
  newGameGenre,
  setNewGameGenre,
  newGameDesc,
  setNewGameDesc,
  newGamePlayersRange,
  setNewGamePlayersRange,
  newGameBestPlayers,
  setNewGameBestPlayers,
  newGameOwner,
  setNewGameOwner,
  newGameNote,
  setNewGameNote,
  onAddGame,
  onOpenEditGameModal,
  onDeleteGame,
  onOpenGenreGuide,
  onAuthToggle,
  focusRequest,
  onClearFocusRequest,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedGameId, setHighlightedGameId] = useState(null);

  useEffect(() => {
    if (!focusRequest?.targetId) return undefined;
    const exists = games.some((g) => g.id === focusRequest.targetId);
    if (!exists) {
      onNotify?.('⚠️ 삭제되었거나 찾을 수 없는 게임입니다.');
      onClearFocusRequest?.();
      return undefined;
    }
    setSearchQuery('');
    setHighlightedGameId(focusRequest.targetId);
    const scrollTimer = setTimeout(() => {
      document
        .getElementById(`game-row-${focusRequest.targetId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    const clearTimer = setTimeout(() => {
      setHighlightedGameId(null);
      onClearFocusRequest?.();
    }, 2400);
    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [focusRequest, games, onClearFocusRequest, onNotify]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredGames = useMemo(() => {
    if (!trimmedQuery) return games;
    return games.filter((g) => {
      const fields = [
        g.name,
        g.genre,
        g.owner,
        g.desc,
        g.note,
        g.playersRange,
        g.bestPlayers,
      ];
      return fields.some((field) =>
        String(field || '').toLowerCase().includes(trimmedQuery)
      );
    });
  }, [games, trimmedQuery]);

  return (
    <div className="space-y-6">
      {/* Header & Sub-tab Control */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm">
              보드게임 라이브러리
            </span>
            <span className="text-xs font-extrabold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1 rounded-full border border-avocado-sage tabular-nums">
              {trimmedQuery
                ? `${filteredGames.length} / ${games.length}종`
                : `총 ${games.length}종`}
            </span>
          </div>
          <p className="text-xs text-avocado-muted font-medium mt-1.5">
            동아리에서 보유 및 플레이하는 보드게임의 인원, 장르, 소유자 정보를 확인하세요.
          </p>
        </div>

        <div className="flex gap-2 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
          <button
            type="button"
            onClick={() => setGameSubTab('list')}
            className={`px-4 py-2 text-xs font-extrabold rounded-lg inline-flex items-center gap-1.5 transition-all ${
              gameSubTab === 'list'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>목록 보기</span>
          </button>
          <button
            type="button"
            onClick={() => setGameSubTab('add')}
            className={`px-4 py-2 text-xs font-extrabold rounded-lg inline-flex items-center gap-1.5 transition-all ${
              gameSubTab === 'add'
                ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                : 'text-avocado-muted hover:text-avocado-ink'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>새 게임 추가</span>
          </button>
        </div>
      </section>

      {/* Sub-tab 1: Games Table View */}
      {gameSubTab === 'list' && (
        <section className="bg-avocado-ivory border-2 border-avocado-sage rounded-2xl overflow-hidden shadow-poster">
          <div className="p-4 bg-avocado-cream/70 border-b-2 border-avocado-sage/60 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-avocado-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="게임명, 장르, 소유자, 설명 검색..."
                aria-label="보드게임 검색"
                className="w-full bg-avocado-ivory border-2 border-avocado-sage rounded-xl pl-10 pr-9 py-2 text-sm font-semibold text-avocado-ink placeholder:text-avocado-muted/80 focus:outline-none focus:border-avocado-olive"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-avocado-muted hover:text-avocado-ink hover:bg-avocado-paper transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {trimmedQuery && (
              <span className="text-xs font-bold text-avocado-muted tabular-nums">
                검색 결과 {filteredGames.length}종
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-avocado-cream/90 text-avocado-muted text-xs border-b-2 border-avocado-sage/70">
                  <th className="py-3.5 px-4 font-extrabold whitespace-nowrap">게임명</th>
                  <th className="py-3.5 px-3 font-extrabold whitespace-nowrap">장르</th>
                  <th className="py-3.5 px-3 font-extrabold text-center whitespace-nowrap">가능 인원</th>
                  <th className="py-3.5 px-3 font-extrabold text-center whitespace-nowrap">추천 인원</th>
                  <th className="py-3.5 px-3 font-extrabold whitespace-nowrap">소유 / 보관</th>
                  <th className="py-3.5 px-4 font-extrabold min-w-[240px]">설명 및 비고</th>
                  {authLevel !== 'GUEST' && (
                    <th className="py-3.5 px-4 font-extrabold text-right whitespace-nowrap">관리</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-avocado-sage/50 text-sm">
                {filteredGames.map((g) => (
                  <tr
                    key={g.id}
                    id={`game-row-${g.id}`}
                    className={`transition-colors align-top ${
                      highlightedGameId === g.id
                        ? 'bg-avocado-mustard-soft/80 ring-2 ring-inset ring-avocado-mustard'
                        : 'hover:bg-avocado-paper/45'
                    }`}
                  >
                    <td className="py-3.5 px-4 font-extrabold text-avocado-ink whitespace-nowrap">
                      {g.name}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-xs bg-avocado-sage-soft text-avocado-olive-dark px-2.5 py-0.5 rounded-full border border-avocado-sage font-extrabold inline-block">
                        {g.genre || '전략'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-avocado-ink whitespace-nowrap tabular-nums">
                      {g.playersRange ? `${g.playersRange}인` : '-'}
                    </td>
                    <td className="py-3.5 px-3 text-center font-extrabold text-avocado-olive whitespace-nowrap tabular-nums">
                      {g.bestPlayers ? `${g.bestPlayers}인` : '-'}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-avocado-ink/85 whitespace-nowrap">
                      {g.owner || '동아리'}
                    </td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm text-avocado-ink/85 leading-relaxed">
                      <p>{g.desc || '-'}</p>
                      {g.note && (
                        <div className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#7C590A] bg-avocado-mustard-soft border border-avocado-mustard/60 px-2.5 py-0.5 rounded-lg font-semibold">
                          <Lightbulb className="w-3 h-3 shrink-0" />
                          <span>{g.note}</span>
                        </div>
                      )}
                    </td>
                    {authLevel !== 'GUEST' && (
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenEditGameModal(g)}
                            className="text-xs text-avocado-olive-dark font-bold bg-avocado-sage-soft hover:bg-avocado-sage/60 px-2.5 py-1 rounded-lg border border-avocado-sage inline-flex items-center gap-1 transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>수정</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteGame(g)}
                            className="text-xs text-rose-600 font-bold hover:bg-rose-50 px-2 py-1 rounded-lg inline-flex items-center gap-1 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>삭제</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}

                {filteredGames.length === 0 && (
                  <tr>
                    <td
                      colSpan={authLevel !== 'GUEST' ? 7 : 6}
                      className="py-12 text-center text-sm font-bold text-avocado-muted"
                    >
                      {trimmedQuery ? (
                        <div className="space-y-2">
                          <p>
                            &apos;{searchQuery.trim()}&apos;에 대한 검색 결과가 없습니다.
                          </p>
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="text-xs font-extrabold text-avocado-olive bg-avocado-sage-soft hover:bg-avocado-sage/60 px-3.5 py-1.5 rounded-lg border border-avocado-sage transition-colors"
                          >
                            검색어 초기화
                          </button>
                        </div>
                      ) : (
                        '등록된 보드게임이 없습니다. 새 게임을 추가해 보세요!'
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Sub-tab 2: Add Game Form */}
      {gameSubTab === 'add' && (
        <section className="max-w-3xl mx-auto bg-avocado-ivory border-2 border-avocado-sage p-6 lg:p-8 rounded-2xl shadow-poster space-y-5">
          <div className="flex justify-between items-center border-b-2 border-avocado-sage/70 pb-4">
            <div>
              <h2 className="font-display text-xl text-avocado-ink">
                새 보드게임 등록
              </h2>
              <p className="text-xs text-avocado-muted font-medium mt-0.5">
                보드게임 정보와 최적 인원, 소유자를 입력해 라이브러리에 등록하세요.
              </p>
            </div>
            {authLevel === 'GUEST' && (
              <span className="text-rose-700 bg-rose-50 text-xs font-bold px-3 py-1 rounded-full border border-rose-200">
                정회원 전용
              </span>
            )}
          </div>

          {authLevel !== 'GUEST' ? (
            <form onSubmit={onAddGame} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                    게임명
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 스플렌더"
                    value={newGameName}
                    onChange={(e) => setNewGameName(e.target.value)}
                    className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-avocado-olive">
                      장르
                    </label>
                    <button
                      type="button"
                      onClick={onOpenGenreGuide}
                      className="text-avocado-olive hover:underline text-xs font-bold inline-flex items-center gap-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>장르 설명 가이드</span>
                    </button>
                  </div>
                  <select
                    value={newGameGenre}
                    onChange={(e) => setNewGameGenre(e.target.value)}
                    className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-avocado-olive"
                  >
                    {GENRE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                    가능 인원
                  </label>
                  <input
                    type="text"
                    placeholder="예: 2~4"
                    value={newGamePlayersRange}
                    onChange={(e) => setNewGamePlayersRange(e.target.value)}
                    className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                    최적 인원
                  </label>
                  <input
                    type="text"
                    placeholder="예: 4"
                    value={newGameBestPlayers}
                    onChange={(e) => setNewGameBestPlayers(e.target.value)}
                    className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                    소유자 / 보관
                  </label>
                  <input
                    type="text"
                    placeholder="예: 계환 / 동아리방"
                    value={newGameOwner}
                    onChange={(e) => setNewGameOwner(e.target.value)}
                    className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                  핵심 설명 및 특징
                </label>
                <textarea
                  placeholder="보드게임의 룰 요약이나 재미 포인트를 적어주세요."
                  value={newGameDesc}
                  onChange={(e) => setNewGameDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm resize-none font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                  참고 사항 및 비고 (선택)
                </label>
                <input
                  type="text"
                  placeholder="예: 2시간 이상 소요, 슬리브 완료 등"
                  value={newGameNote}
                  onChange={(e) => setNewGameNote(e.target.value)}
                  className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2.5 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory font-bold text-sm py-3.5 rounded-xl shadow-poster transition-colors"
              >
                보드게임 라이브러리에 추가하기
              </button>
            </form>
          ) : (
            <div className="text-center py-12 bg-avocado-cream/80 rounded-2xl border-2 border-dashed border-avocado-sage p-6 space-y-3">
              <Lock className="w-8 h-8 mx-auto text-avocado-muted" />
              <p className="text-sm text-avocado-muted font-semibold">
                보유 보드게임 추가 및 편집은 정회원 이상의 로그인이 필요합니다.
              </p>
              <button
                type="button"
                onClick={onAuthToggle}
                className="text-xs font-extrabold bg-avocado-sage-soft text-avocado-olive-dark px-5 py-2.5 rounded-xl border border-avocado-sage hover:border-avocado-olive transition-colors"
              >
                정회원 로그인
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
