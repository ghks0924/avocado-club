import React, { useState } from 'react';
import { useClubData } from './hooks/useClubData';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { Toast } from './components/common/Toast';
import { LoadingOverlay } from './components/common/LoadingOverlay';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { FunAlertModal } from './components/modals/FunAlertModal';
import { ProfileAuthModal } from './components/modals/ProfileAuthModal';
import { EditRoleModal } from './components/modals/EditRoleModal';
import { EditGameModal } from './components/modals/EditGameModal';
import { GenreGuideModal } from './components/modals/GenreGuideModal';
import { DashboardView } from './views/DashboardView';
import { BoardView } from './views/BoardView';
import { RecordView } from './views/RecordView';
import { HallOfFameView } from './views/HallOfFameView';
import { PlayersView } from './views/PlayersView';
import { GamesView } from './views/GamesView';

export default function App() {
  const club = useClubData();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleSelectGames = () => {
    club.setActiveTab('games');
    club.setGameSubTab('list');
  };

  return (
    <div className="min-h-screen flex bg-poster-dots text-avocado-ink">
      <Toast message={club.toastMessage} />
      <LoadingOverlay isLoading={club.isLoading} />

      {/* Modals */}
      <ConfirmModal
        confirmModal={club.confirmModal}
        onClose={() =>
          club.setConfirmModal({
            isOpen: false,
            title: '',
            message: '',
            onConfirm: null,
          })
        }
      />

      <FunAlertModal
        funAlertModal={club.funAlertModal}
        onClose={() => club.setFunAlertModal({ isOpen: false, message: '' })}
      />

      <ProfileAuthModal
        profileModal={club.profileModal}
        setProfileModal={club.setProfileModal}
        players={club.players}
        currentUserId={club.currentUserId}
        onSaveProfile={club.handleSaveProfile}
        onLogoutProfile={club.handleLogoutProfile}
        pwChangeForm={club.pwChangeForm}
        setPwChangeForm={club.setPwChangeForm}
        onUpdateMyPassword={club.handleUpdateMyPassword}
      />

      <EditRoleModal
        editRoleModal={club.editRoleModal}
        setEditRoleModal={club.setEditRoleModal}
        onSaveRole={club.handleSaveRole}
      />

      <EditGameModal
        editGameModal={club.editGameModal}
        setEditGameModal={club.setEditGameModal}
        onSaveEditGame={club.handleSaveEditGame}
        onOpenGenreGuide={() => club.setIsGenreInfoModalOpen(true)}
      />

      <GenreGuideModal
        isOpen={club.isGenreInfoModalOpen}
        onClose={() => club.setIsGenreInfoModalOpen(false)}
      />

      {/* PC Fixed Left Sidebar */}
      <Sidebar
        activeTab={club.activeTab}
        onSelectTab={(tab) => {
          club.setActiveTab(tab);
          club.setActiveCommentDate(null);
        }}
        onSelectGames={handleSelectGames}
        currentUser={club.currentUser}
        authLevel={club.authLevel}
        canManagePlayers={club.canManagePlayers}
        syncMode={club.syncMode}
        onAuthToggle={club.handleAuthToggle}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          activeTab={club.activeTab}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          currentUser={club.currentUser}
          authLevel={club.authLevel}
          onAuthToggle={club.handleAuthToggle}
          notifications={club.notifications}
          readNotificationIds={club.readNotificationIds}
          unreadNotificationCount={club.unreadNotificationCount}
          currentUserId={club.currentUserId}
          syncMode={club.syncMode}
          onRefreshNotifications={club.refreshNotifications}
          onNotificationClick={club.handleNotificationClick}
          onMarkAllNotificationsRead={club.markAllNotificationsRead}
        />

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 lg:px-8 py-6">
          {club.activeTab === 'dashboard' && (
            <DashboardView
              recentDailyMeetings={club.recentDailyMeetings}
              leaderboardData={club.leaderboardData}
              currentSeasonKey={club.currentSeasonKey}
              currentSeasonTierMap={club.currentSeasonTierMap}
              players={club.players}
              comments={club.comments}
              notices={club.notices}
              nextMeeting={club.nextMeeting}
              games={club.games}
              meetingPoll={club.meetingPoll}
              activeCommentDate={club.activeCommentDate}
              setActiveCommentDate={club.setActiveCommentDate}
              commentTextInput={club.commentTextInput}
              setCommentTextInput={club.setCommentTextInput}
              currentUserId={club.currentUserId}
              authLevel={club.authLevel}
              onAddComment={club.handleAddComment}
              onDeleteComment={club.handleDeleteComment}
              onSaveNextMeeting={club.handleSaveNextMeeting}
              onQuickAddAttendee={club.handleQuickAddAttendee}
              onQuickAddGame={club.handleQuickAddGame}
              onStartSessionFromMeeting={club.handleStartSessionFromMeeting}
              onCreatePoll={club.handleCreateMeetingPoll}
              onToggleVote={club.handleTogglePollVote}
              onConfirmPollOption={club.handleConfirmPollOption}
              onDeletePoll={club.handleDeleteMeetingPoll}
              onNavigateTab={club.setActiveTab}
              onNavigateToMeetings={club.navigateToMeetingTab}
              onSelectGames={handleSelectGames}
              focusRequest={club.focusRequest?.tab === 'dashboard' ? club.focusRequest : null}
              onClearFocusRequest={club.clearFocusRequest}
            />
          )}

          {club.activeTab === 'board' && (
            <BoardView
              notices={club.notices}
              noticeComments={club.noticeComments}
              noticeImagesMap={club.noticeImagesMap}
              players={club.players}
              authLevel={club.authLevel}
              currentUserId={club.currentUserId}
              onAddNotice={club.handleAddNotice}
              onUpdateNotice={club.handleUpdateNotice}
              onDeleteNotice={club.handleDeleteNotice}
              onLoadNoticeImages={club.loadNoticeImages}
              onAddNoticeComment={club.handleAddNoticeComment}
              onDeleteNoticeComment={club.handleDeleteNoticeComment}
              onAuthToggle={club.handleAuthToggle}
              onNotify={club.showToast}
              focusRequest={club.focusRequest?.tab === 'board' ? club.focusRequest : null}
              onClearFocusRequest={club.clearFocusRequest}
            />
          )}

          {club.activeTab === 'record' && (
            <RecordView
              authLevel={club.authLevel}
              sessionDate={club.sessionDate}
              setSessionDate={club.setSessionDate}
              sessionIsPromotion={club.sessionIsPromotion}
              setSessionIsPromotion={club.setSessionIsPromotion}
              sessionPromotionMonth={club.sessionPromotionMonth}
              setSessionPromotionMonth={club.setSessionPromotionMonth}
              sessionPromotionWeek={club.sessionPromotionWeek}
              setSessionPromotionWeek={club.setSessionPromotionWeek}
              games={club.games}
              selectedGameId={club.selectedGameId}
              setSelectedGameId={club.setSelectedGameId}
              playCount={club.playCount}
              setPlayCount={club.setPlayCount}
              players={club.players}
              selectedPlayers={club.selectedPlayers}
              onPlayerCheckbox={club.handlePlayerCheckbox}
              activeRound={club.activeRound}
              setActiveRound={club.setActiveRound}
              roundScores={club.roundScores}
              onRoundScoreChange={club.handleRoundScoreChange}
              onSaveSession={club.handleSaveSession}
              onRequireAuthToast={() =>
                club.showToast(
                  '🔑 상단의 프로필 연동 버튼을 눌러 정회원 인증을 완료해 주세요.'
                )
              }
            />
          )}

          {club.activeTab === 'hof' && (
            <HallOfFameView
              viewMode={club.meetingTabMode}
              setViewMode={club.setMeetingTabMode}
              selectedPromotionMonth={club.selectedPromotionMonth}
              setSelectedPromotionMonth={club.setSelectedPromotionMonth}
              availablePromotionMonths={club.availablePromotionMonths}
              monthlyPromotionData={club.monthlyPromotionData}
              onStartPromotionRound={club.handleStartPromotionRound}
              onApplyPromotionTiers={club.handleApplyPromotionTiers}
              seasonLeaderboardData={club.seasonLeaderboardData}
              availableSeasonKeys={club.availableSeasonKeys}
              selectedSeason={club.selectedSeason}
              setSelectedSeason={club.setSelectedSeason}
              seasonSessionsCount={club.seasonSessions.length}
              seasonTierMap={club.seasonTierMap}
              authLevel={club.authLevel}
              onApplySeasonTiers={club.handleApplySeasonTiers}
              historyProps={{
                recentDailyMeetings: club.recentDailyMeetings,
                nextMeeting: club.nextMeeting,
                players: club.players,
                comments: club.comments,
                activeCommentDate: club.activeCommentDate,
                setActiveCommentDate: club.setActiveCommentDate,
                commentTextInput: club.commentTextInput,
                setCommentTextInput: club.setCommentTextInput,
                currentUserId: club.currentUserId,
                authLevel: club.authLevel,
                onAddComment: club.handleAddComment,
                onDeleteComment: club.handleDeleteComment,
                onDeleteDailySessions: club.handleDeleteDailySessions,
                onStartSessionFromMeeting: club.handleStartSessionFromMeeting,
                focusRequest: club.focusRequest?.tab === 'hof' ? club.focusRequest : null,
                onClearFocusRequest: club.clearFocusRequest,
                onNotify: club.showToast,
              }}
            />
          )}

          {club.activeTab === 'players' && club.canManagePlayers && (
            <PlayersView
              filteredPlayers={club.filteredPlayers}
              memberFilter={club.memberFilter}
              setMemberFilter={club.setMemberFilter}
              authLevel={club.authLevel}
              newPlayerName={club.newPlayerName}
              setNewPlayerName={club.setNewPlayerName}
              newPlayerRole={club.newPlayerRole}
              setNewPlayerRole={club.setNewPlayerRole}
              onAddPlayer={club.handleAddPlayer}
              onOpenEditRoleModal={club.handleOpenEditRoleModal}
              onDeletePlayer={club.handleDeletePlayer}
              onAuthToggle={club.handleAuthToggle}
              sessions={club.sessions}
            />
          )}

          {club.activeTab === 'games' && (
            <GamesView
              games={club.games}
              gameSubTab={club.gameSubTab}
              setGameSubTab={club.setGameSubTab}
              authLevel={club.authLevel}
              newGameName={club.newGameName}
              setNewGameName={club.setNewGameName}
              newGameGenre={club.newGameGenre}
              setNewGameGenre={club.setNewGameGenre}
              newGameDesc={club.newGameDesc}
              setNewGameDesc={club.setNewGameDesc}
              newGamePlayersRange={club.newGamePlayersRange}
              setNewGamePlayersRange={club.setNewGamePlayersRange}
              newGameBestPlayers={club.newGameBestPlayers}
              setNewGameBestPlayers={club.setNewGameBestPlayers}
              newGameOwner={club.newGameOwner}
              setNewGameOwner={club.setNewGameOwner}
              newGameNote={club.newGameNote}
              setNewGameNote={club.setNewGameNote}
              onAddGame={club.handleAddGame}
              onOpenEditGameModal={club.handleOpenEditGameModal}
              onDeleteGame={club.handleDeleteGame}
              onOpenGenreGuide={() => club.setIsGenreInfoModalOpen(true)}
              onAuthToggle={club.handleAuthToggle}
              focusRequest={club.focusRequest?.tab === 'games' ? club.focusRequest : null}
              onClearFocusRequest={club.clearFocusRequest}
              onNotify={club.showToast}
            />
          )}
        </main>

        <footer className="text-center text-xs text-avocado-muted font-semibold py-5 border-t border-avocado-sage/60 bg-avocado-ivory/50">
          🥑 아보카도 보드게임 동아리 · 사내 모임 및 랭킹 관리 시스템
        </footer>
      </div>
    </div>
  );
}
