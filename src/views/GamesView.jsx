import React from 'react';
import {
  Gamepad2,
  Plus,
  Pencil,
  Trash2,
  Lightbulb,
  Lock,
  HelpCircle,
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
}) {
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
              총 {games.length}종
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

      {/* Sub-tab 1: Games Grid */}
      {gameSubTab === 'list' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {games.map((g) => (
            <div
              key={g.id}
              className="bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster hover:border-avocado-olive transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-avocado-ink truncate">
                      {g.name}
                    </h3>
                    <span className="text-xs bg-avocado-sage-soft text-avocado-olive-dark px-2.5 py-0.5 rounded-full border border-avocado-sage font-extrabold mt-1 inline-block">
                      {g.genre || '전략'}
                    </span>
                  </div>

                  {authLevel !== 'GUEST' && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditGameModal(g)}
                        className="text-xs text-avocado-olive-dark font-bold bg-avocado-sage-soft hover:bg-avocado-sage/60 px-2 py-1 rounded-lg border border-avocado-sage inline-flex items-center gap-1 transition-colors"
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
                  )}
                </div>

                <p className="text-xs sm:text-sm text-avocado-ink/80 mt-3 leading-relaxed line-clamp-3">
                  {g.desc}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-avocado-sage/60">
                <div className="grid grid-cols-3 gap-1.5 text-xs bg-avocado-cream/85 border border-avocado-sage/70 p-2.5 rounded-xl text-center">
                  <div>
                    <span className="text-avocado-muted block font-bold text-[10px]">
                      가능 인원
                    </span>
                    <span className="font-extrabold text-avocado-ink tabular-nums">
                      {g.playersRange || '-'}인
                    </span>
                  </div>
                  <div>
                    <span className="text-avocado-muted block font-bold text-[10px]">
                      추천 인원
                    </span>
                    <span className="font-extrabold text-avocado-olive tabular-nums">
                      {g.bestPlayers || '-'}인
                    </span>
                  </div>
                  <div>
                    <span className="text-avocado-muted block font-bold text-[10px]">
                      소유/보관
                    </span>
                    <span className="font-extrabold text-avocado-ink truncate block">
                      {g.owner || '동아리'}
                    </span>
                  </div>
                </div>

                {g.note && (
                  <div className="text-xs text-[#7C590A] bg-avocado-mustard-soft border border-avocado-mustard/60 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-semibold">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{g.note}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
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
