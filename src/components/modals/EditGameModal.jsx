import React from 'react';
import { ModalWrapper } from './ModalWrapper';
import { GENRE_OPTIONS } from '../../constants/defaultGames';

export function EditGameModal({
  editGameModal,
  setEditGameModal,
  onSaveEditGame,
  onOpenGenreGuide,
}) {
  const closeModal = () =>
    setEditGameModal({
      isOpen: false,
      game: null,
      name: '',
      genre: '전략',
      desc: '',
      playersRange: '',
      bestPlayers: '',
      owner: '',
      note: '',
    });

  return (
    <ModalWrapper
      isOpen={editGameModal.isOpen}
      onClose={closeModal}
      title="보드게임 정보 수정"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={onSaveEditGame} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              게임명
            </label>
            <input
              type="text"
              required
              value={editGameModal.name}
              onChange={(e) =>
                setEditGameModal((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-avocado-olive">
                장르
              </label>
              <button
                type="button"
                onClick={onOpenGenreGuide}
                className="text-avocado-olive hover:underline text-xs font-bold"
              >
                장르 가이드 ❓
              </button>
            </div>
            <select
              value={editGameModal.genre}
              onChange={(e) =>
                setEditGameModal((prev) => ({ ...prev, genre: e.target.value }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:border-avocado-olive"
            >
              {GENRE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              가능 인원
            </label>
            <input
              type="text"
              placeholder="예: 2~4"
              value={editGameModal.playersRange}
              onChange={(e) =>
                setEditGameModal((prev) => ({
                  ...prev,
                  playersRange: e.target.value,
                }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              최적 인원
            </label>
            <input
              type="text"
              placeholder="예: 3~4"
              value={editGameModal.bestPlayers}
              onChange={(e) =>
                setEditGameModal((prev) => ({
                  ...prev,
                  bestPlayers: e.target.value,
                }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-avocado-olive mb-1">
              보유 여부
            </label>
            <input
              type="text"
              placeholder="예: 선화 / 동아리방"
              value={editGameModal.owner}
              onChange={(e) =>
                setEditGameModal((prev) => ({ ...prev, owner: e.target.value }))
              }
              className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-avocado-olive mb-1">
            핵심 설명
          </label>
          <textarea
            placeholder="보드게임의 방식 및 목표에 대한 간단한 요약"
            value={editGameModal.desc}
            onChange={(e) =>
              setEditGameModal((prev) => ({ ...prev, desc: e.target.value }))
            }
            rows={3}
            className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm resize-none font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-avocado-olive mb-1">
            참고 사항 및 비고 (선택)
          </label>
          <input
            type="text"
            placeholder="플레이 소요 시간이나 규칙 주의점 등 기재"
            value={editGameModal.note}
            onChange={(e) =>
              setEditGameModal((prev) => ({ ...prev, note: e.target.value }))
            }
            className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-3.5 py-2 text-sm font-semibold text-avocado-ink focus:outline-none focus:border-avocado-olive"
          />
        </div>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="flex-1 bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink py-2.5 rounded-xl text-sm font-bold border border-avocado-sage transition-colors"
          >
            취소
          </button>
          <button
            type="submit"
            className="flex-1 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory py-2.5 rounded-xl text-sm font-bold shadow-poster transition-colors"
          >
            수정 내용 저장
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}
