import React from 'react';
import { Menu, UserCheck, UserCircle } from 'lucide-react';
import { getMemberDisplayInfo } from '../common/MemberBadge';
import { NotificationBell } from './NotificationBell';

const TAB_TITLES = {
  dashboard: {
    title: '동아리 대시보드',
    subtitle: '공지사항, 다음 모임 일정, 최근 모임과 시즌 티어 현황을 확인하세요.',
  },
  board: {
    title: '공지 · 운영규칙 게시판',
    subtitle: '동아리 공지사항과 랭킹·모임 운영규칙을 기록하고 공유합니다.',
  },
  record: {
    title: '경기 점수 입력',
    subtitle: '플레이한 게임과 참가 멤버별 회차 점수를 기록하고 합산합니다.',
  },
  hof: {
    title: '모임 이력 · 승급전',
    subtitle: '승급전(월 4회 종합)과 역대 모임 기록을 탭으로 관리합니다.',
  },
  players: {
    title: '회원 관리',
    subtitle: '동아리 부원 명단과 등급별 활동 통계를 관리합니다.',
  },
  games: {
    title: '보드게임 라이브러리',
    subtitle: '동아리에 등록된 보드게임과 추천 인원 정보를 확인하세요.',
  },
  history: {
    title: '모임 히스토리',
    subtitle: '날짜별 경기 결과와 회원들의 후기 댓글을 모아봅니다.',
  },
  security: {
    title: '개인 비밀번호 변경',
    subtitle: '연동된 본인 계정의 로그인 비밀번호를 안전하게 변경합니다.',
  },
};

export function TopHeader({
  activeTab,
  onOpenMobileMenu,
  currentUser,
  authLevel,
  onAuthToggle,
  notifications,
  readNotificationIds,
  unreadNotificationCount,
  currentUserId,
  syncMode,
  onRefreshNotifications,
  onNotificationClick,
  onMarkAllNotificationsRead,
}) {
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;

  return (
    <header className="sticky top-0 z-20 bg-avocado-ivory/95 backdrop-blur-md border-b-2 border-avocado-sage px-5 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-avocado-sage text-avocado-olive hover:bg-avocado-sage-soft"
          aria-label="메뉴 열기"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-xl lg:text-2xl text-avocado-ink truncate">
              {meta.title}
            </h1>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-avocado-mustard-soft text-[#7C590A] border border-avocado-mustard/60">
              Since 2025
            </span>
          </div>
          <p className="hidden md:block text-xs text-avocado-muted font-medium truncate">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <NotificationBell
          notifications={notifications}
          readNotificationIds={readNotificationIds}
          unreadCount={unreadNotificationCount}
          currentUserId={currentUserId}
          syncMode={syncMode}
          onRefreshNotifications={onRefreshNotifications}
          onNotificationClick={onNotificationClick}
          onMarkAllRead={onMarkAllNotificationsRead}
        />
        <button
          type="button"
          onClick={() => onAuthToggle(true)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition-all ${
            authLevel === 'ADMIN'
              ? 'bg-avocado-mustard-soft border-avocado-mustard text-[#7C590A]'
              : authLevel === 'REGULAR'
              ? 'bg-avocado-sage-soft border-avocado-lime text-avocado-olive-dark'
              : 'bg-avocado-cream border-avocado-sage text-avocado-ink hover:border-avocado-olive'
          }`}
        >
          {currentUser ? (
            <UserCheck className="w-4 h-4 shrink-0" />
          ) : (
            <UserCircle className="w-4 h-4 shrink-0" />
          )}
          <span>
            {currentUser
              ? `${currentUser.name} (${getMemberDisplayInfo(currentUser).label})`
              : '프로필 연동'}
          </span>
        </button>
      </div>
    </header>
  );
}
