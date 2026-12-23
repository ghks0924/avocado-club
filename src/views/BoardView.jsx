import React, { useState, useEffect, useRef } from 'react';
import {
  Megaphone,
  Pin,
  Plus,
  Pencil,
  Trash2,
  FileText,
  Lock,
  MessageSquare,
  Send,
} from 'lucide-react';
import {
  BOARD_CATEGORIES,
  BOARD_CATEGORY_OPTIONS,
} from '../constants/board';
import { formatDate } from '../utils/dateUtils';
import {
  hydrateNoticeHtml,
  stripHtmlToText,
} from '../utils/richTextUtils';
import { MemberBadge } from '../components/common/MemberBadge';
import { NoticeRichEditor } from '../components/board/NoticeRichEditor';

const FILTER_TABS = [
  { key: 'ALL', label: '전체' },
  { key: 'NOTICE', label: '📢 공지사항' },
  { key: 'RULE', label: '📜 운영규칙' },
  { key: 'GENERAL', label: '💬 자유글' },
];

export function BoardView({
  notices,
  noticeComments,
  noticeImagesMap = {},
  players,
  authLevel,
  currentUserId,
  onAddNotice,
  onUpdateNotice,
  onDeleteNotice,
  onLoadNoticeImages,
  onAddNoticeComment,
  onDeleteNoticeComment,
  onAuthToggle,
  onNotify,
  focusRequest,
  onClearFocusRequest,
}) {
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedNoticeId, setSelectedNoticeId] = useState(
    () => notices[0]?.id || null
  );
  const [mode, setMode] = useState('view'); // 'view' | 'create' | 'edit'
  const [commentInput, setCommentInput] = useState('');
  const [editorKey, setEditorKey] = useState('init');
  const pendingImagesRef = useRef({});
  const [formState, setFormState] = useState({
    category: 'NOTICE',
    title: '',
    content: '',
    isPinned: false,
  });

  const filteredNotices = notices.filter(
    (n) => categoryFilter === 'ALL' || n.category === categoryFilter
  );

  useEffect(() => {
    if (!focusRequest?.targetId) return;
    const targetExists = notices.some((n) => n.id === focusRequest.targetId);
    if (!targetExists) {
      onNotify?.('⚠️ 삭제되었거나 찾을 수 없는 게시글입니다.');
      onClearFocusRequest?.();
      return;
    }
    setCategoryFilter('ALL');
    setSelectedNoticeId(focusRequest.targetId);
    setMode('view');
    onClearFocusRequest?.();
  }, [focusRequest, notices, onClearFocusRequest, onNotify]);

  useEffect(() => {
    if (
      mode === 'view' &&
      (!selectedNoticeId || !filteredNotices.some((n) => n.id === selectedNoticeId))
    ) {
      if (focusRequest?.targetId) return;
      setSelectedNoticeId(filteredNotices[0]?.id || null);
    }
  }, [filteredNotices, selectedNoticeId, mode, focusRequest]);

  const selectedNotice =
    filteredNotices.find((n) => n.id === selectedNoticeId) ||
    notices.find((n) => n.id === selectedNoticeId) ||
    null;

  useEffect(() => {
    if (selectedNotice?.id && selectedNotice?.content) {
      onLoadNoticeImages?.(selectedNotice.id, selectedNotice.content);
    }
  }, [selectedNotice?.id, selectedNotice?.content, onLoadNoticeImages]);

  const startCreate = () => {
    pendingImagesRef.current = {};
    setFormState({
      category: categoryFilter === 'ALL' ? 'NOTICE' : categoryFilter,
      title: '',
      content: '',
      isPinned: false,
    });
    setEditorKey(`create_${Date.now()}`);
    setMode('create');
  };

  const startEdit = async (notice) => {
    pendingImagesRef.current = {};
    const mergedMap =
      (await onLoadNoticeImages?.(notice.id, notice.content)) || noticeImagesMap;
    setFormState({
      category: notice.category || 'NOTICE',
      title: notice.title,
      content: hydrateNoticeHtml(notice.content, mergedMap),
      isPinned: Boolean(notice.isPinned),
    });
    setEditorKey(`edit_${notice.id}_${Date.now()}`);
    setMode('edit');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const images = Object.values(pendingImagesRef.current);
    if (mode === 'create') {
      const createdId = onAddNotice({ ...formState, images });
      if (createdId) {
        pendingImagesRef.current = {};
        setSelectedNoticeId(createdId);
        setMode('view');
      }
    } else if (mode === 'edit' && selectedNotice) {
      const ok = onUpdateNotice({
        ...selectedNotice,
        ...formState,
        images,
      });
      if (ok) {
        pendingImagesRef.current = {};
        setMode('view');
      }
    }
  };

  const canModifyNotice = (notice) =>
    authLevel === 'ADMIN' ||
    (Boolean(currentUserId) && currentUserId === notice.authorId);

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="bg-avocado-ivory border-2 border-avocado-sage p-5 rounded-2xl shadow-poster flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-avocado-olive text-avocado-ivory font-display text-sm">
              아보카도 게시판
            </span>
            <span className="text-xs font-extrabold text-avocado-olive bg-avocado-sage-soft px-2.5 py-1 rounded-full border border-avocado-sage tabular-nums">
              총 {filteredNotices.length}건
            </span>
          </div>
          <p className="text-xs text-avocado-muted font-medium mt-1.5">
            공지사항, 시즌 운영규칙, 모임 안내 글을 기록하고 대시보드 상단에 고정할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5 bg-avocado-paper p-1.5 rounded-xl border border-avocado-sage">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategoryFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                  categoryFilter === tab.key
                    ? 'bg-avocado-olive text-avocado-ivory shadow-sm'
                    : 'text-avocado-muted hover:text-avocado-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {authLevel !== 'GUEST' && (
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-1.5 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory px-4 py-2 rounded-xl text-xs font-bold shadow-poster transition-colors"
            >
              <Plus className="w-4 h-4 text-avocado-mustard" />
              <span>새 글 작성</span>
            </button>
          )}
        </div>
      </section>

      {/* Master-Detail Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left List (5 cols) */}
        <section className="xl:col-span-5 bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
          <div className="px-5 py-3.5 bg-avocado-paper/70 border-b-2 border-avocado-sage/70 flex items-center justify-between">
            <h2 className="font-display text-lg text-avocado-ink flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-avocado-olive" />
              <span>게시글 목록</span>
            </h2>
            <span className="text-xs font-bold text-avocado-muted">
              📌 고정글 우선 표시
            </span>
          </div>

          <div className="p-3 space-y-2 max-h-[600px] overflow-y-auto">
            {filteredNotices.map((n) => {
              const cat = BOARD_CATEGORIES[n.category] || BOARD_CATEGORIES.NOTICE;
              const isSelected = mode === 'view' && selectedNotice?.id === n.id;

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedNoticeId(n.id);
                    setMode('view');
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition-all ${
                    isSelected
                      ? 'bg-avocado-sage-soft border-avocado-olive shadow-sm'
                      : 'bg-avocado-cream/65 border-avocado-sage/70 hover:bg-avocado-ivory hover:border-avocado-olive/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {n.isPinned && (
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
                    </div>
                    <span className="text-[11px] font-semibold text-avocado-muted tabular-nums shrink-0">
                      {formatDate(n.createdAt) || '방금'}
                    </span>
                  </div>

                  <div className="font-extrabold text-sm text-avocado-ink truncate">
                    {n.title}
                  </div>
                  <div className="text-xs text-avocado-muted mt-1 flex items-center justify-between gap-2">
                    <span className="truncate pr-2">{stripHtmlToText(n.content)}</span>
                    <span className="flex items-center gap-2 shrink-0">
                      {(noticeComments?.[n.id]?.length || 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-avocado-olive tabular-nums">
                          <MessageSquare className="w-3 h-3" />
                          <span>{noticeComments[n.id].length}</span>
                        </span>
                      )}
                      <span className="font-bold">{n.authorName || '운영진'}</span>
                    </span>
                  </div>
                </button>
              );
            })}

            {filteredNotices.length === 0 && (
              <div className="text-center py-12 text-avocado-muted text-sm font-medium space-y-2">
                <FileText className="w-8 h-8 mx-auto opacity-50" />
                <p>등록된 게시글이 아직 없습니다.</p>
              </div>
            )}
          </div>
        </section>

        {/* Right Detail / Editor (7 cols) */}
        <section className="xl:col-span-7 bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster overflow-hidden">
          {mode === 'create' || mode === 'edit' ? (
            <>
              <div className="px-6 py-4 bg-avocado-olive text-avocado-ivory flex items-center justify-between">
                <h2 className="font-display text-xl tracking-wide">
                  {mode === 'create' ? '새 게시글 작성' : '게시글 수정'}
                </h2>
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition-colors"
                >
                  취소
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                      카테고리
                    </label>
                    <select
                      value={formState.category}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="w-full bg-avocado-cream border-2 border-avocado-sage text-avocado-ink rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-avocado-olive"
                    >
                      {BOARD_CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-2.5 bg-avocado-mustard-soft border-2 border-avocado-mustard/60 px-4 py-2.5 rounded-xl cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formState.isPinned}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          isPinned: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[#546D31]"
                    />
                    <span className="text-xs font-extrabold text-[#7C590A]">
                      📌 대시보드 공지 및 목록 상단 고정
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                    제목
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 2026년 하반기 보드게임 동아리 운영규칙 안내"
                    value={formState.title}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full bg-avocado-cream border-2 border-avocado-sage rounded-xl px-4 py-2.5 text-sm font-bold text-avocado-ink focus:outline-none focus:border-avocado-olive"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-avocado-olive mb-1.5">
                    내용
                  </label>
                  <NoticeRichEditor
                    initialHtml={formState.content}
                    editorKey={editorKey}
                    onChangeHtml={(html) =>
                      setFormState((prev) => ({
                        ...prev,
                        content: html,
                      }))
                    }
                    onImageCompressed={(imgObj) => {
                      if (imgObj?.id && imgObj?.dataUrl) {
                        pendingImagesRef.current[imgObj.id] = imgObj;
                      }
                    }}
                    onNotify={onNotify}
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setMode('view')}
                    className="px-5 py-2.5 rounded-xl bg-avocado-paper hover:bg-avocado-sage-soft text-avocado-ink text-sm font-bold border border-avocado-sage transition-colors"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-sm font-bold shadow-poster transition-colors"
                  >
                    {mode === 'create' ? '게시글 등록' : '수정 내용 저장'}
                  </button>
                </div>
              </form>
            </>
          ) : selectedNotice ? (
            <>
              <div className="px-6 py-4 bg-avocado-paper/75 border-b-2 border-avocado-sage/70 flex flex-wrap justify-between items-start gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedNotice.isPinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-avocado-mustard text-avocado-ink">
                        <Pin className="w-3 h-3" />
                        <span>상단 고정</span>
                      </span>
                    )}
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        (
                          BOARD_CATEGORIES[selectedNotice.category] ||
                          BOARD_CATEGORIES.NOTICE
                        ).badgeColor
                      }`}
                    >
                      {
                        (
                          BOARD_CATEGORIES[selectedNotice.category] ||
                          BOARD_CATEGORIES.NOTICE
                        ).emojiLabel
                      }
                    </span>
                  </div>
                  <h2 className="font-display text-2xl text-avocado-ink break-words">
                    {selectedNotice.title}
                  </h2>
                  <div className="text-xs font-semibold text-avocado-muted flex items-center gap-2 tabular-nums">
                    <span>작성자: {selectedNotice.authorName || '운영진'}</span>
                    <span>·</span>
                    <span>등록일: {formatDate(selectedNotice.createdAt) || '-'}</span>
                  </div>
                </div>

                {canModifyNotice(selectedNotice) && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(selectedNotice)}
                      className="text-xs text-avocado-olive-dark font-bold bg-avocado-sage-soft hover:bg-avocado-sage/60 px-3 py-1.5 rounded-xl border border-avocado-sage inline-flex items-center gap-1 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onDeleteNotice(selectedNotice, () =>
                          setSelectedNoticeId(null)
                        )
                      }
                      className="text-xs text-rose-600 font-bold hover:bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-6">
                <div
                  className="rich-content bg-avocado-cream/65 border border-avocado-sage rounded-2xl p-5 text-sm text-avocado-ink min-h-[200px]"
                  dangerouslySetInnerHTML={{
                    __html: hydrateNoticeHtml(
                      selectedNotice.content,
                      noticeImagesMap
                    ),
                  }}
                />

                {/* 게시글 댓글 영역 */}
                <div className="border-t-2 border-avocado-sage/60 pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-avocado-ink flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-avocado-olive" />
                      <span>
                        댓글 ({(noticeComments?.[selectedNotice.id] || []).length})
                      </span>
                    </h3>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {(noticeComments?.[selectedNotice.id] || []).map((c) => {
                      const writer = players.find((p) => p.id === c.playerId);
                      const canDeleteComment =
                        authLevel === 'ADMIN' ||
                        (Boolean(currentUserId) && currentUserId === c.playerId);
                      return (
                        <div
                          key={c.id}
                          className="bg-avocado-cream/80 border border-avocado-sage p-3 rounded-xl text-sm relative"
                        >
                          <div className="flex justify-between items-center mb-1 pr-7">
                            <span className="font-bold text-avocado-ink flex items-center gap-1.5">
                              <span>{writer?.name || '회원'}</span>
                              <MemberBadge player={writer} size="xs" />
                            </span>
                            <span className="text-xs text-avocado-muted tabular-nums">
                              {c.timestamp}
                            </span>
                          </div>
                          <p className="text-sm text-avocado-ink/90 leading-relaxed break-all pr-7">
                            {c.text}
                          </p>
                          {canDeleteComment && (
                            <button
                              type="button"
                              onClick={() =>
                                onDeleteNoticeComment(selectedNotice.id, c.id)
                              }
                              aria-label="댓글 삭제"
                              className="absolute top-2.5 right-2.5 text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {(noticeComments?.[selectedNotice.id] || []).length === 0 && (
                      <div className="text-center py-4 bg-avocado-cream/45 rounded-xl border border-dashed border-avocado-sage text-xs font-semibold text-avocado-muted">
                        아직 등록된 댓글이 없습니다. 의견을 남겨보세요!
                      </div>
                    )}
                  </div>

                  {currentUserId ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const ok = onAddNoticeComment(
                          selectedNotice.id,
                          commentInput
                        );
                        if (ok) setCommentInput('');
                      }}
                      className="flex gap-2 items-center bg-avocado-cream p-2 rounded-xl border border-avocado-sage"
                    >
                      <span className="text-xs font-bold text-avocado-olive bg-avocado-sage-soft px-3 py-2 rounded-lg shrink-0">
                        {players.find((p) => p.id === currentUserId)?.name || '회원'}
                      </span>
                      <input
                        type="text"
                        placeholder="게시글에 댓글을 작성해 주세요..."
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        className="flex-grow bg-avocado-ivory border border-avocado-sage text-sm font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-avocado-olive"
                      />
                      <button
                        type="submit"
                        className="bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory text-xs font-bold px-3.5 py-2 rounded-lg shrink-0 inline-flex items-center gap-1 transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>등록</span>
                      </button>
                    </form>
                  ) : (
                    <div className="bg-avocado-mustard-soft border border-avocado-mustard/70 p-3 rounded-xl text-center">
                      <p className="text-xs text-[#7C590A] font-bold">
                        댓글 작성을 위해서는 상단의 [프로필 연동] 버튼을 통해 본인 인증을 먼저 진행해 주세요.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-16 text-center space-y-4">
              <FileText className="w-12 h-12 mx-auto text-avocado-olive/50" />
              <div>
                <h3 className="font-display text-xl text-avocado-ink">
                  아직 등록된 공지사항 · 운영규칙이 없습니다
                </h3>
                <p className="text-sm text-avocado-muted mt-1">
                  동아리 회칙이나 시즌 안내를 작성해 대시보드에 공유해 보세요.
                </p>
              </div>
              {authLevel !== 'GUEST' ? (
                <button
                  type="button"
                  onClick={startCreate}
                  className="inline-flex items-center gap-1.5 bg-avocado-olive hover:bg-avocado-olive-dark text-avocado-ivory px-5 py-2.5 rounded-xl text-sm font-bold shadow-poster transition-colors"
                >
                  <Plus className="w-4 h-4 text-avocado-mustard" />
                  <span>첫 게시글 작성하기</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onAuthToggle}
                  className="inline-flex items-center gap-1.5 bg-avocado-mustard-soft border border-avocado-mustard text-[#7C590A] px-5 py-2.5 rounded-xl text-xs font-extrabold"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>정회원 로그인 후 글쓰기 가능</span>
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
