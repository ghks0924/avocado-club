import React from 'react';
import {
  LayoutDashboard,
  PenSquare,
  Trophy,
  Users,
  Gamepad2,
  History,
  KeyRound,
  Megaphone,
  Cloud,
  HardDrive,
  UserCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { AvocadoMascot, MeepleIcon } from '../icons/AvocadoIllustrations';
import { ROLES } from '../../constants/roles';

const NAV_ITEMS = [
  { id: 'dashboard', label: '대시보드', desc: '모임 현황 요약', icon: LayoutDashboard },
  { id: 'board', label: '게시판', desc: '공지사항 및 운영규칙', icon: Megaphone },
  { id: 'record', label: '점수 입력', desc: '경기 결과 등록', icon: PenSquare },
  { id: 'hof', label: '명예의 전당', desc: '종합 랭킹 보드', icon: Trophy },
  { id: 'players', label: '회원 관리', desc: '부원 명단 및 등급', icon: Users },
  { id: 'games', label: '게임 목록', desc: '보유 보드게임', icon: Gamepad2 },
  { id: 'history', label: '히스토리', desc: '역대 모임 기록', icon: History },
  { id: 'security', label: '비밀번호 변경', desc: '개인 보안 설정', icon: KeyRound },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  onSelectRecord,
  onSelectGames,
  currentUser,
  authLevel,
  syncMode,
  onAuthToggle,
  isMobileOpen,
  onCloseMobile,
}) {
  const isRemote = syncMode !== 'local';
  const syncLabel =
    syncMode === 'turso'
      ? 'Turso DB 연동됨'
      : syncMode === 'sheets'
      ? '구글 시트 연동됨'
      : '로컬 저장 모드';
  const handleNavClick = (id) => {
    if (id === 'record') {
      onSelectRecord();
    } else if (id === 'games') {
      onSelectGames();
    } else {
      onSelectTab(id);
    }
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-avocado-ivory border-r-2 border-avocado-sage">
      {/* Poster-inspired Brand Header */}
      <div className="p-5 border-b-2 border-avocado-sage/70 bg-avocado-paper/60">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-12 h-12 rounded-2xl bg-avocado-cream border-2 border-avocado-olive flex items-center justify-center shadow-poster group-hover:scale-105 transition-transform">
              <AvocadoMascot className="w-10 h-10" />
            </div>
            <div>
              <div className="font-display text-2xl leading-none text-avocado-olive tracking-tight">
                아보카도
              </div>
              <div className="text-xs font-bold text-avocado-muted mt-1 flex items-center gap-1">
                <MeepleIcon color="#E6BA47" className="w-3.5 h-3.5" />
                <span>보드게임 동아리</span>
              </div>
            </div>
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-avocado-muted hover:bg-avocado-sage-soft"
              aria-label="메뉴 닫기"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto" aria-label="주 메뉴">
        <div className="px-3 py-1.5 text-[11px] font-extrabold text-avocado-muted uppercase tracking-wider">
          동아리 워크스페이스
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                isActive
                  ? 'bg-avocado-olive text-avocado-ivory shadow-poster border-2 border-avocado-olive-dark'
                  : 'text-avocado-ink hover:bg-avocado-sage-soft/70 border-2 border-transparent'
              }`}
            >
              <div
                className={`p-1.5 rounded-lg ${
                  isActive
                    ? 'bg-white/15 text-avocado-mustard'
                    : 'bg-avocado-paper text-avocado-olive'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold leading-tight">{item.label}</div>
                <div
                  className={`text-[11px] truncate mt-0.5 ${
                    isActive ? 'text-avocado-cream/85' : 'text-avocado-muted'
                  }`}
                >
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom Status & User Card */}
      <div className="p-4 border-t-2 border-avocado-sage/70 bg-avocado-paper/50 space-y-3">
        <div
          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold ${
            isRemote
              ? 'bg-avocado-sage-soft border-avocado-sage text-avocado-olive-dark'
              : 'bg-avocado-mustard-soft border-avocado-mustard/60 text-[#8B6208]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            {isRemote ? (
              <Cloud className="w-3.5 h-3.5" />
            ) : (
              <HardDrive className="w-3.5 h-3.5" />
            )}
            <span>{syncLabel}</span>
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              isRemote ? 'bg-avocado-olive' : 'bg-avocado-mustard'
            }`}
          />
        </div>

        <button
          type="button"
          onClick={onAuthToggle}
          className="w-full p-3 rounded-xl bg-avocado-ivory border-2 border-avocado-sage hover:border-avocado-olive transition-all text-left flex items-center gap-3 shadow-sm"
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              currentUser
                ? 'bg-avocado-olive text-avocado-ivory'
                : 'bg-avocado-paper text-avocado-muted'
            }`}
          >
            {currentUser ? (
              <UserCheck className="w-5 h-5" />
            ) : (
              <UserCircle className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold text-avocado-ink truncate">
              {currentUser ? currentUser.name : '내 프로필 연동'}
            </div>
            <div className="text-xs font-semibold text-avocado-muted truncate">
              {currentUser
                ? `${ROLES[currentUser.role]?.label || '회원'} · ${
                    authLevel === 'ADMIN' ? '운영진 권한' : '정회원 권한'
                  }`
                : '클릭하여 본인 인증'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Narrow Screen Drawer Fallback */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-avocado-ink/45 z-50 lg:hidden flex"
          onClick={onCloseMobile}
        >
          <aside
            className="w-72 h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
