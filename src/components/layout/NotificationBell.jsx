import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Megaphone,
  MessageSquare,
  Gamepad2,
  CalendarDays,
  Vote,
  History,
  RefreshCw,
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';

const NOTIFICATION_META = {
  NOTICE: {
    label: '새 게시글',
    icon: Megaphone,
    badgeClass: 'bg-avocado-sage-soft text-avocado-olive-dark border-avocado-sage',
  },
  NOTICE_COMMENT: {
    label: '게시글 댓글',
    icon: MessageSquare,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  MEETING_COMMENT: {
    label: '모임 댓글',
    icon: History,
    badgeClass: 'bg-amber-50 text-[#7C590A] border-amber-200',
  },
  GAME: {
    label: '새 게임',
    icon: Gamepad2,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  MEETING: {
    label: '모임 일정',
    icon: CalendarDays,
    badgeClass: 'bg-avocado-mustard-soft text-[#7C590A] border-avocado-mustard/70',
  },
  POLL: {
    label: '일정 투표',
    icon: Vote,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
};

function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const ts = Date.parse(isoString);
  if (!Number.isFinite(ts)) return formatDate(isoString);
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  return formatDate(isoString);
}

export function NotificationBell({
  notifications = [],
  readNotificationIds = [],
  unreadCount = 0,
  currentUserId = '',
  syncMode = 'local',
  onRefreshNotifications,
  onNotificationClick,
  onMarkAllRead,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen && syncMode === 'turso' && onRefreshNotifications) {
      onRefreshNotifications();
    }
  };

  const handleManualRefresh = async () => {
    if (!onRefreshNotifications || syncMode !== 'turso' || isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefreshNotifications();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`알림${unreadCount > 0 ? ` (${unreadCount}개 읽지 않음)` : ''}`}
        aria-expanded={isOpen}
        className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 transition-all ${
          isOpen
            ? 'bg-avocado-sage-soft border-avocado-olive text-avocado-olive-dark'
            : 'bg-avocado-cream border-avocado-sage text-avocado-ink hover:border-avocado-olive'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-avocado-ivory tabular-nums leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] bg-avocado-ivory border-2 border-avocado-sage rounded-2xl shadow-poster-lg overflow-hidden z-40">
          <div className="px-4 py-3 bg-avocado-paper/80 border-b-2 border-avocado-sage/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-display text-base text-avocado-ink">
                알림
              </span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 tabular-nums">
                  {unreadCount}개 새 소식
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {syncMode === 'turso' && (
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  aria-label="알림 새로고침"
                  className="p-1.5 rounded-lg text-avocado-olive hover:bg-avocado-sage-soft transition-colors"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                  />
                </button>
              )}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => onMarkAllRead?.()}
                  className="inline-flex items-center gap-1 text-[11px] font-extrabold text-avocado-olive hover:bg-avocado-sage-soft px-2 py-1 rounded-lg transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>모두 읽음</span>
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[380px] overflow-y-auto divide-y divide-avocado-sage/45">
            {notifications.map((notif) => {
              const meta = NOTIFICATION_META[notif.type] || NOTIFICATION_META.NOTICE;
              const Icon = meta.icon;
              const isOwn = Boolean(
                currentUserId && notif.actorId && notif.actorId === currentUserId
              );
              const isUnread = !readNotificationIds.includes(notif.id) && !isOwn;

              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onNotificationClick?.(notif);
                  }}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                    isUnread
                      ? 'bg-avocado-mustard-soft/40 hover:bg-avocado-mustard-soft/75'
                      : 'bg-avocado-ivory hover:bg-avocado-cream/80'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${meta.badgeClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[11px] font-semibold text-avocado-muted tabular-nums shrink-0 flex items-center gap-1.5">
                        {formatRelativeTime(notif.createdAt)}
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-rose-500 inline-block"
                            aria-label="읽지 않음"
                          />
                        )}
                      </span>
                    </div>

                    <div className="text-xs font-extrabold text-avocado-ink truncate">
                      {notif.title}
                    </div>

                    {notif.message && (
                      <p className="text-[11px] text-avocado-muted line-clamp-2 leading-relaxed">
                        {notif.message}
                      </p>
                    )}

                    {notif.actorName && (
                      <div className="text-[10px] font-bold text-avocado-olive/80 pt-0.5">
                        작성: {notif.actorName}
                        {isOwn && ' (나)'}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}

            {notifications.length === 0 && (
              <div className="py-10 px-4 text-center space-y-2">
                <Bell className="w-7 h-7 mx-auto text-avocado-muted/50" />
                <p className="text-xs font-bold text-avocado-muted">
                  아직 도착한 알림이 없습니다.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
