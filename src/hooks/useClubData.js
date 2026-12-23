import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { API_URL } from '../config';
import { DEFAULT_GAMES } from '../constants/defaultGames';
import {
  EXECUTIVE_ROLES,
  UNIQUE_ROLE_LABELS,
  getAuthLevelForRole,
} from '../constants/roles';
import { STORAGE_KEYS } from '../constants/storageKeys';

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function readInitialAuthSession() {
  const savedUserId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID) || '';
  const savedAuthLevel = localStorage.getItem(STORAGE_KEYS.AUTH_LEVEL) || 'GUEST';
  const rawExpiresAt = localStorage.getItem(STORAGE_KEYS.AUTH_EXPIRES_AT);

  if (!savedUserId) {
    return { userId: '', authLevel: 'GUEST' };
  }

  if (rawExpiresAt) {
    const expiresAt = Number(rawExpiresAt);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
      localStorage.removeItem(STORAGE_KEYS.AUTH_LEVEL);
      localStorage.removeItem(STORAGE_KEYS.AUTH_EXPIRES_AT);
      return { userId: '', authLevel: 'GUEST' };
    }
  } else {
    localStorage.setItem(STORAGE_KEYS.AUTH_EXPIRES_AT, String(Date.now() + ONE_YEAR_MS));
  }

  return { userId: savedUserId, authLevel: savedAuthLevel };
}
import { formatDate, cleanRemoteTimestamp } from '../utils/dateUtils';
import { getLeaderboard, getRecentDailyMeetings } from '../utils/statsUtils';
import { extractNoticeImageIds } from '../utils/imageUtils';
import {
  dehydrateNoticeHtml,
  hasRichTextContent,
} from '../utils/richTextUtils';
import {
  getCurrentSeasonKey,
  getAvailableSeasonKeys,
  filterSessionsBySeason,
  computeSeasonTierMap,
  getSeasonLabel,
  getCurrentMonthKey,
  getAvailablePromotionMonths,
  computeMonthlyPromotionBoard,
  getMonthLabel,
} from '../utils/seasonUtils';
import { isTierEligibleRole } from '../constants/tiers';

function safeParseStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function useClubData() {
  const [players, setPlayers] = useState(() => {
    const parsed = safeParseStorage(STORAGE_KEYS.PLAYERS, []);
    return parsed.map((p) => ({
      ...p,
      role: p.role || (p.isGuest ? 'GUEST' : 'REGULAR'),
      tier: p.tier || '',
    }));
  });

  const [games, setGames] = useState(() => {
    const saved = safeParseStorage(STORAGE_KEYS.GAMES, null);
    if (saved) {
      return saved.map((g) => ({
        ...g,
        genre: g.genre || '전략',
        playersRange: g.playersRange || '미지정',
        bestPlayers: g.bestPlayers || '미지정',
        owner: g.owner || '동아리',
        note: g.note || '',
      }));
    }
    return DEFAULT_GAMES;
  });

  const [sessions, setSessions] = useState(() => {
    const saved = safeParseStorage(STORAGE_KEYS.SESSIONS, []);
    return saved.map((s) => ({ ...s, date: formatDate(s.date) }));
  });

  const [comments, setComments] = useState(() => {
    const saved = safeParseStorage(STORAGE_KEYS.COMMENTS, {});
    const normalized = {};
    Object.entries(saved).forEach(([key, val]) => {
      normalized[formatDate(key)] = val;
    });
    return normalized;
  });

  const [notices, setNotices] = useState(() =>
    safeParseStorage(STORAGE_KEYS.NOTICES, [])
  );

  const [noticeComments, setNoticeComments] = useState(() =>
    safeParseStorage(STORAGE_KEYS.NOTICE_COMMENTS, {})
  );
  const [noticeImagesMap, setNoticeImagesMap] = useState(() =>
    safeParseStorage(STORAGE_KEYS.NOTICE_IMAGES, {})
  );
  const loadedNoticeImagesRef = useRef(new Set());

  const [nextMeeting, setNextMeeting] = useState(() =>
    safeParseStorage(STORAGE_KEYS.NEXT_MEETING, null)
  );

  const [meetingPoll, setMeetingPoll] = useState(() =>
    safeParseStorage(STORAGE_KEYS.MEETING_POLL, null)
  );

  const [notifications, setNotifications] = useState(() => {
    const saved = safeParseStorage(STORAGE_KEYS.NOTIFICATIONS, []);
    return Array.isArray(saved) ? saved.slice(0, 30) : [];
  });

  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    const saved = safeParseStorage(STORAGE_KEYS.READ_NOTIFICATION_IDS, []);
    return Array.isArray(saved) ? saved.slice(-100) : [];
  });

  const [focusRequest, setFocusRequest] = useState(null);

  const initialSession = useMemo(() => readInitialAuthSession(), []);
  const [authLevel, setAuthLevel] = useState(initialSession.authLevel);
  const [currentUserId, setCurrentUserId] = useState(initialSession.userId);

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [gameSubTab, setGameSubTab] = useState('list');
  const [meetingTabMode, setMeetingTabMode] = useState('monthly'); // 'monthly' | 'history' | 'season'
  const [selectedSeason, setSelectedSeason] = useState(() => getCurrentSeasonKey());
  const [selectedPromotionMonth, setSelectedPromotionMonth] = useState(() =>
    getCurrentMonthKey()
  );
  const [syncMode, setSyncMode] = useState(() => (API_URL ? 'sheets' : 'local'));
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);

  // Modals state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const [profileModal, setProfileModal] = useState({
    isOpen: false,
    selectedPlayerId: '',
    passwordInput: '',
    errorMsg: '',
    allowPasswordChange: false,
  });

  const [funAlertModal, setFunAlertModal] = useState({
    isOpen: false,
    message: '',
  });

  const [editRoleModal, setEditRoleModal] = useState({
    isOpen: false,
    player: null,
    selectedRole: 'REGULAR',
    selectedTier: '',
  });

  const [isGenreInfoModalOpen, setIsGenreInfoModalOpen] = useState(false);

  const [editGameModal, setEditGameModal] = useState({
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

  // View-specific state
  const [memberFilter, setMemberFilter] = useState('ALL');
  const [activeCommentDate, setActiveCommentDate] = useState(null);
  const [commentTextInput, setCommentTextInput] = useState('');

  // Form state: Players
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerRole, setNewPlayerRole] = useState('REGULAR');

  // Form state: Games
  const [newGameName, setNewGameName] = useState('');
  const [newGameGenre, setNewGameGenre] = useState('전략');
  const [newGameDesc, setNewGameDesc] = useState('');
  const [newGamePlayersRange, setNewGamePlayersRange] = useState('');
  const [newGameBestPlayers, setNewGameBestPlayers] = useState('');
  const [newGameOwner, setNewGameOwner] = useState('');
  const [newGameNote, setNewGameNote] = useState('');

  // Form state: Security
  const [pwChangeForm, setPwChangeForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    errorMsg: '',
  });

  // Form state: Score Recording
  const [sessionDate, setSessionDate] = useState(
    () => new Date().toISOString().split('T')[0]
  );
  const [selectedGameId, setSelectedGameId] = useState(() =>
    DEFAULT_GAMES.length > 0 ? DEFAULT_GAMES[0].id : ''
  );
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [playCount, setPlayCount] = useState(1);
  const [activeRound, setActiveRound] = useState(0);
  const [roundScores, setRoundScores] = useState({});
  const [sessionIsPromotion, setSessionIsPromotion] = useState(false);
  const [sessionPromotionMonth, setSessionPromotionMonth] = useState(() =>
    getCurrentMonthKey()
  );
  const [sessionPromotionWeek, setSessionPromotionWeek] = useState(1);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const appendNotification = useCallback((notif) => {
    if (!notif?.id) return;
    setNotifications((prev) => {
      if (prev.some((item) => item.id === notif.id)) return prev;
      return [notif, ...prev].slice(0, 30);
    });
  }, []);

  const pushLocalNotification = useCallback(
    ({ type, title, message = '', targetTab, targetId = '', actorId = '', actorName = '' }) => {
      appendNotification({
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        type,
        title,
        message: String(message || '').slice(0, 140),
        targetTab,
        targetId,
        actorId,
        actorName,
        createdAt: new Date().toISOString(),
      });
    },
    [appendNotification]
  );

  const sendRemoteUpdate = useCallback(
    async (action, payload) => {
      if (syncMode === 'turso') {
        try {
          const res = await fetch('/api/club', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, ...payload }),
          });
          if (!res.ok) {
            showToast('⚠️ Turso DB 저장 중 오류가 발생했습니다.');
            return null;
          }
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();
            if (data?.notification) {
              appendNotification(data.notification);
            }
            return data;
          }
        } catch {
          showToast('⚠️ Turso DB 연결이 지연되고 있습니다.');
        }
        return null;
      }

      if (!API_URL) return null;
      fetch(API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, ...payload }),
      }).catch(() => {
        showToast('⚠️ 서버 동기화 처리 지연');
      });
      return null;
    },
    [syncMode, showToast, appendNotification]
  );

  const refreshNotifications = useCallback(async () => {
    if (syncMode !== 'turso') return;
    try {
      const res = await fetch('/api/club?notificationsOnly=1');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.notifications)) {
        setNotifications(data.notifications.slice(0, 30));
      }
    } catch {
      // ignore transient network failure during polling
    }
  }, [syncMode]);

  // Initial remote sync (Turso API 우선, 미설정 시 구글 Apps Script fallback)
  useEffect(() => {
    let isCancelled = false;

    const applyRemoteData = (data, mode) => {
      if (isCancelled) return;
      setSyncMode(mode);

      if (data.players) {
        setPlayers(data.players);
        if (initialSession.userId) {
          const matched = data.players.find(
            (p) => p.id === initialSession.userId
          );
          if (matched) {
            setAuthLevel(getAuthLevelForRole(matched.role));
          }
        }
      }
      if (data.games) setGames(data.games);
      if (data.sessions) {
        setSessions(
          data.sessions.map((s) => ({
            ...s,
            date: formatDate(s.date),
          }))
        );
      }
      if (data.comments) {
        const grouped = {};
        data.comments.forEach((c) => {
          const cleanDate = formatDate(c.date);
          const cleanTimestamp = cleanRemoteTimestamp(c.timestamp);
          if (!grouped[cleanDate]) {
            grouped[cleanDate] = [];
          }
          grouped[cleanDate].push({
            ...c,
            date: cleanDate,
            timestamp: cleanTimestamp,
          });
        });
        setComments(grouped);
      }
      if (Array.isArray(data.notices)) {
        setNotices(data.notices);
      }
      if (Array.isArray(data.noticeComments)) {
        const groupedNoticeComments = {};
        data.noticeComments.forEach((c) => {
          if (!c.noticeId) return;
          if (!groupedNoticeComments[c.noticeId]) {
            groupedNoticeComments[c.noticeId] = [];
          }
          groupedNoticeComments[c.noticeId].push({
            ...c,
            timestamp: cleanRemoteTimestamp(c.timestamp),
          });
        });
        setNoticeComments(groupedNoticeComments);
      }
      if (data.nextMeeting !== undefined) {
        setNextMeeting(data.nextMeeting);
      }
      if (data.meetingPoll !== undefined) {
        setMeetingPoll(data.meetingPoll);
      }
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications.slice(0, 30));
      }
    };

    const loadInitialData = async () => {
      setIsLoading(true);
      let tursoErrorMsg = '';
      try {
        const tursoRes = await fetch('/api/club');
        const contentType = tursoRes.headers.get('content-type') || '';
        if (tursoRes.ok && contentType.includes('application/json')) {
          const tursoData = await tursoRes.json();
          if (tursoData?.mode === 'turso') {
            applyRemoteData(tursoData, 'turso');
            if (!isCancelled) {
              setIsLoading(false);
              showToast('⚡ Turso DB 동기화 완료!');
            }
            return;
          }
        } else if (tursoRes.status === 500 && contentType.includes('application/json')) {
          const errBody = await tursoRes.json();
          tursoErrorMsg = errBody?.error || 'Turso 서버 오류(500)';
          console.error('[Turso API 500]', errBody);
        }
      } catch {
        // Fall through to legacy Google Sheets or local mode
      }

      if (!API_URL) {
        if (!isCancelled) {
          setSyncMode('local');
          setIsLoading(false);
        }
        return;
      }

      try {
        const sheetsRes = await fetch(API_URL);
        const sheetsData = await sheetsRes.json();
        applyRemoteData(sheetsData, 'sheets');
        if (!isCancelled) {
          setIsLoading(false);
          showToast(
            tursoErrorMsg
              ? `⚠️ Turso 오류로 구글 시트 모드로 동작 중 (${tursoErrorMsg})`
              : '🚀 구글 스프레드시트 데이터 동기화 완료!'
          );
        }
      } catch {
        if (!isCancelled) {
          setIsLoading(false);
          showToast('⚠️ 원격 서버 데이터 동기화 실패');
        }
      }
    };

    loadInitialData();
    return () => {
      isCancelled = true;
    };
  }, [initialSession.userId, showToast]);

  // LocalStorage sync effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.NOTICE_COMMENTS,
      JSON.stringify(noticeComments)
    );
  }, [noticeComments]);

  useEffect(() => {
    if (syncMode !== 'local') return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.NOTICE_IMAGES,
        JSON.stringify(noticeImagesMap)
      );
    } catch {
      // localStorage 용량 초과 시 무시
    }
  }, [noticeImagesMap, syncMode]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.NEXT_MEETING,
      JSON.stringify(nextMeeting)
    );
  }, [nextMeeting]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.MEETING_POLL,
      JSON.stringify(meetingPoll)
    );
  }, [meetingPoll]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.NOTIFICATIONS,
      JSON.stringify(notifications.slice(0, 30))
    );
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.READ_NOTIFICATION_IDS,
      JSON.stringify(readNotificationIds.slice(-100))
    );
  }, [readNotificationIds]);

  useEffect(() => {
    if (syncMode !== 'turso') return;
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshNotifications();
      }
    };
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshNotifications();
      }
    }, 120000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [syncMode, refreshNotifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUTH_LEVEL, authLevel);
  }, [authLevel]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    if (games.length > 0 && !games.some((g) => g.id === selectedGameId)) {
      setSelectedGameId(games[0].id);
    }
  }, [games, selectedGameId]);

  // Ensure activeRound never exceeds playCount - 1
  useEffect(() => {
    if (activeRound >= playCount) {
      setActiveRound(Math.max(0, playCount - 1));
    }
  }, [playCount, activeRound]);

  const triggerConfirm = (title, message, onConfirmAction) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirmAction();
        setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
      },
    });
  };

  // Auth / Profile Handlers
  const handleAuthToggle = (allowPasswordChange = false) => {
    setPwChangeForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      errorMsg: '',
    });
    setProfileModal({
      isOpen: true,
      selectedPlayerId: currentUserId,
      passwordInput: '',
      errorMsg: '',
      allowPasswordChange: Boolean(allowPasswordChange),
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const targetPlayer = players.find((p) => p.id === profileModal.selectedPlayerId);
    if (!targetPlayer) return;

    if (syncMode === 'turso') {
      try {
        const res = await fetch('/api/club', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'VERIFY_LOGIN',
            playerId: profileModal.selectedPlayerId,
            password: profileModal.passwordInput,
          }),
        });
        const result = await res.json();
        if (!res.ok || !result.success) {
          setProfileModal((prev) => ({
            ...prev,
            errorMsg: result.error || '❌ 비밀번호가 일치하지 않습니다.',
          }));
          return;
        }
      } catch {
        setProfileModal((prev) => ({
          ...prev,
          errorMsg: '⚠️ 서버 인증 확인 중 오류가 발생했습니다.',
        }));
        return;
      }
    } else {
      const playerPassword = targetPlayer.password || '1234';
      if (profileModal.passwordInput !== playerPassword) {
        setProfileModal((prev) => ({
          ...prev,
          errorMsg: '❌ 비밀번호가 일치하지 않습니다.',
        }));
        return;
      }
    }

    setCurrentUserId(profileModal.selectedPlayerId);
    setAuthLevel(getAuthLevelForRole(targetPlayer.role));
    localStorage.setItem(
      STORAGE_KEYS.AUTH_EXPIRES_AT,
      String(Date.now() + ONE_YEAR_MS)
    );

    setProfileModal({
      isOpen: false,
      selectedPlayerId: '',
      passwordInput: '',
      errorMsg: '',
      allowPasswordChange: false,
    });
    showToast(`👤 '${targetPlayer.name}' 님으로 기기 연동 완료! (1년간 유지)`);
  };

  const handleLogoutProfile = () => {
    setCurrentUserId('');
    setAuthLevel('GUEST');
    localStorage.removeItem(STORAGE_KEYS.AUTH_EXPIRES_AT);
    setProfileModal({
      isOpen: false,
      selectedPlayerId: '',
      passwordInput: '',
      errorMsg: '',
      allowPasswordChange: false,
    });
    showToast('🔒 프로필 연동이 안전하게 해제되었습니다.');
  };

  const handleUpdateMyPassword = async (e) => {
    e.preventDefault();
    const targetPlayer = players.find((p) => p.id === currentUserId);
    if (!targetPlayer) return;

    if (pwChangeForm.newPassword !== pwChangeForm.confirmPassword) {
      setPwChangeForm((prev) => ({
        ...prev,
        errorMsg: '❌ 새 비밀번호와 확인 입력이 일치하지 않습니다.',
      }));
      return;
    }

    if (!pwChangeForm.newPassword.trim()) {
      setPwChangeForm((prev) => ({
        ...prev,
        errorMsg: '❌ 공백 비밀번호는 지정할 수 없습니다.',
      }));
      return;
    }

    if (syncMode === 'turso') {
      try {
        const res = await fetch('/api/club', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'UPDATE_MEMBER_PASSWORD',
            playerId: currentUserId,
            currentPassword: pwChangeForm.currentPassword,
            newPassword: pwChangeForm.newPassword,
          }),
        });
        const result = await res.json();
        if (!res.ok || !result.success) {
          setPwChangeForm((prev) => ({
            ...prev,
            errorMsg: result.error || '❌ 현재 비밀번호가 올바르지 않습니다.',
          }));
          return;
        }
      } catch {
        setPwChangeForm((prev) => ({
          ...prev,
          errorMsg: '⚠️ 비밀번호 변경 중 네트워크 오류가 발생했습니다.',
        }));
        return;
      }
    } else {
      const currentRealPassword = targetPlayer.password || '1234';
      if (pwChangeForm.currentPassword !== currentRealPassword) {
        setPwChangeForm((prev) => ({
          ...prev,
          errorMsg: '❌ 현재 비밀번호가 올바르지 않습니다.',
        }));
        return;
      }

      setPlayers(
        players.map((p) =>
          p.id === currentUserId ? { ...p, password: pwChangeForm.newPassword } : p
        )
      );

      sendRemoteUpdate('UPDATE_MEMBER_PASSWORD', {
        playerId: currentUserId,
        newPassword: pwChangeForm.newPassword,
      });
    }

    setPwChangeForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      errorMsg: '',
    });
    setProfileModal({
      isOpen: false,
      selectedPlayerId: '',
      passwordInput: '',
      errorMsg: '',
      allowPasswordChange: false,
    });
    showToast('🔑 개인 비밀번호 변경 및 서버 저장이 완료되었습니다.');
    return true;
  };

  // Player Handlers
  const handleAddPlayer = (e) => {
    e.preventDefault();
    if (authLevel !== 'ADMIN') {
      showToast('⚠️ 회원 관리는 운영진 권한이 필요합니다.');
      return;
    }
    if (!newPlayerName.trim()) return;

    const uniqueLabel = UNIQUE_ROLE_LABELS[newPlayerRole];
    if (uniqueLabel && players.some((p) => p.role === newPlayerRole)) {
      showToast(`⚠️ ${uniqueLabel}은 동아리에 1명만 등록될 수 있습니다.`);
      return;
    }

    const newPlayer = {
      id: `p_${Date.now()}`,
      name: newPlayerName.trim(),
      joinDate: new Date().toISOString().split('T')[0],
      role: newPlayerRole,
      password: '1234',
    };

    setPlayers([...players, newPlayer]);
    setNewPlayerName('');
    setNewPlayerRole('REGULAR');
    showToast(`👥 등록 완료: ${newPlayer.name}`);

    sendRemoteUpdate('ADD_PLAYER', { player: newPlayer });
  };

  const handleOpenEditRoleModal = (player) => {
    setEditRoleModal({
      isOpen: true,
      player,
      selectedRole: player.role || 'REGULAR',
      selectedTier: player.tier || '',
    });
  };

  const handleSaveRole = () => {
    if (authLevel !== 'ADMIN' || !editRoleModal.player) return;
    const targetPlayer = editRoleModal.player;
    const targetId = targetPlayer.id;
    const nextRole = editRoleModal.selectedRole;
    const nextTier = isTierEligibleRole(nextRole)
      ? editRoleModal.selectedTier || ''
      : '';

    const uniqueLabel = UNIQUE_ROLE_LABELS[nextRole];
    if (
      uniqueLabel &&
      players.some((p) => p.role === nextRole && p.id !== targetId)
    ) {
      showToast(`⚠️ ${uniqueLabel}은 동아리에 1명만 등록될 수 있습니다.`);
      return;
    }

    setPlayers(
      players.map((p) =>
        p.id === targetId ? { ...p, role: nextRole, tier: nextTier } : p
      )
    );

    if (currentUserId === targetId) {
      setAuthLevel(getAuthLevelForRole(nextRole));
    }

    if (nextRole !== (targetPlayer.role || 'REGULAR')) {
      sendRemoteUpdate('EDIT_PLAYER_ROLE', {
        playerId: targetId,
        role: nextRole,
      });
    }

    if (nextTier !== (targetPlayer.tier || '')) {
      sendRemoteUpdate('EDIT_PLAYER_TIER', {
        playerId: targetId,
        tier: nextTier,
      });
    }

    setEditRoleModal({
      isOpen: false,
      player: null,
      selectedRole: 'REGULAR',
      selectedTier: '',
    });
    showToast(`✏️ ${targetPlayer.name} 님의 정보가 변경되었습니다.`);
  };

  const handleDeletePlayer = (player) => {
    triggerConfirm(
      '멤버 삭제',
      `정말로 ${player.name} 부원을 가입 명단에서 영구 제거하시겠습니까?`,
      () => {
        setPlayers(players.filter((item) => item.id !== player.id));
        sendRemoteUpdate('DELETE_PLAYER', { playerId: player.id });
        showToast('👋 해당 부원이 제외되었습니다.');
      }
    );
  };

  // Game Handlers
  const handleAddGame = (e) => {
    e.preventDefault();
    if (authLevel === 'GUEST') {
      showToast('⚠️ 정회원 이상 등급으로 로그인해 주세요.');
      return;
    }
    if (!newGameName.trim()) return;

    const newGame = {
      id: `g_${Date.now()}`,
      name: newGameName.trim(),
      genre: newGameGenre || '전략',
      desc: newGameDesc.trim() || '등록된 설명이 없습니다.',
      playersRange: newGamePlayersRange.trim() || '미지정',
      bestPlayers: newGameBestPlayers.trim() || '미지정',
      owner: newGameOwner.trim() || '동아리',
      note: newGameNote.trim() || '',
    };

    setGames([...games, newGame]);
    setNewGameName('');
    setNewGameGenre('전략');
    setNewGameDesc('');
    setNewGamePlayersRange('');
    setNewGameBestPlayers('');
    setNewGameOwner('');
    setNewGameNote('');

    setGameSubTab('list');
    showToast(`🧩 등록 완료: ${newGame.name}`);

    const author = players.find((p) => p.id === currentUserId);
    if (syncMode !== 'turso') {
      pushLocalNotification({
        type: 'GAME',
        title: `새 게임 등록: ${newGame.name}`,
        message: newGame.genre ? `장르: ${newGame.genre}` : '보드게임 라이브러리에 추가되었습니다.',
        targetTab: 'games',
        targetId: newGame.id,
        actorId: currentUserId || '',
        actorName: author?.name || '회원',
      });
    }
    sendRemoteUpdate('ADD_GAME', {
      game: newGame,
      actorId: currentUserId || '',
      actorName: author?.name || '회원',
    });
  };

  const handleQuickAddGame = (name) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 신규 게임 추가는 정회원 이상 가능합니다.');
      return null;
    }
    const trimmed = (name || '').trim();
    if (!trimmed) return null;

    const existing = games.find(
      (g) => g.name.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      showToast(`ℹ️ '${existing.name}' 게임이 이미 목록에 있어 선택했습니다.`);
      return existing;
    }

    const newGame = {
      id: `g_${Date.now()}`,
      name: trimmed,
      genre: '전략',
      desc: '등록된 설명이 없습니다.',
      playersRange: '미지정',
      bestPlayers: '미지정',
      owner: '동아리',
      note: '',
    };

    const author = players.find((p) => p.id === currentUserId);
    setGames((prev) => [...prev, newGame]);
    if (syncMode !== 'turso') {
      pushLocalNotification({
        type: 'GAME',
        title: `새 게임 등록: ${newGame.name}`,
        message: '보드게임 라이브러리에 추가되었습니다.',
        targetTab: 'games',
        targetId: newGame.id,
        actorId: currentUserId || '',
        actorName: author?.name || '회원',
      });
    }
    sendRemoteUpdate('ADD_GAME', {
      game: newGame,
      actorId: currentUserId || '',
      actorName: author?.name || '회원',
    });
    showToast(`🎲 '${newGame.name}' 게임이 목록에 추가되었습니다.`);
    return newGame;
  };

  const handleOpenEditGameModal = (game) => {
    setEditGameModal({
      isOpen: true,
      game,
      name: game.name,
      genre: game.genre || '전략',
      desc: game.desc || '',
      playersRange: game.playersRange || '',
      bestPlayers: game.bestPlayers || '',
      owner: game.owner || '',
      note: game.note || '',
    });
  };

  const handleSaveEditGame = (e) => {
    e.preventDefault();
    if (!editGameModal.name.trim()) return;
    const updatedGame = {
      ...editGameModal.game,
      name: editGameModal.name.trim(),
      genre: editGameModal.genre,
      desc: editGameModal.desc.trim(),
      playersRange: editGameModal.playersRange.trim(),
      bestPlayers: editGameModal.bestPlayers.trim(),
      owner: editGameModal.owner.trim(),
      note: editGameModal.note.trim(),
    };
    setGames(games.map((g) => (g.id === updatedGame.id ? updatedGame : g)));
    sendRemoteUpdate('UPDATE_GAME', { game: updatedGame });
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
    showToast(`✏️ 수정 완료: ${updatedGame.name}`);
  };

  const handleDeleteGame = (game) => {
    triggerConfirm(
      '보드게임 삭제',
      `정말로 '${game.name}' 게임을 목록에서 제외하시겠습니까?`,
      () => {
        setGames(games.filter((item) => item.id !== game.id));
        sendRemoteUpdate('DELETE_GAME', { gameId: game.id });
        showToast('🗑️ 보드게임이 제외되었습니다.');
      }
    );
  };

  // Record / Session Handlers
  const handleRecordTabSelect = () => {
    if (authLevel === 'GUEST') {
      setFunAlertModal({
        isOpen: true,
        message:
          '죄송하지만 준회원 이하 회원은 점수입력을 하실 수 없습니다.\n\n🙏 🙏 🙏\n\n정회원 이상이시라면 모드를 전환해서 사용해주세요.',
      });
    } else {
      setActiveTab('record');
    }
  };

  const handlePlayerCheckbox = (playerId) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(selectedPlayers.filter((id) => id !== playerId));
      const updatedRoundScores = { ...roundScores };
      Object.keys(updatedRoundScores).forEach((rIdx) => {
        if (updatedRoundScores[rIdx]) {
          delete updatedRoundScores[rIdx][playerId];
        }
      });
      setRoundScores(updatedRoundScores);
    } else {
      setSelectedPlayers([...selectedPlayers, playerId]);
    }
  };

  const handleRoundScoreChange = (roundIdx, playerId, val) => {
    setRoundScores((prev) => ({
      ...prev,
      [roundIdx]: {
        ...(prev[roundIdx] || {}),
        [playerId]: parseFloat(val) || 0,
      },
    }));
  };

  const handleSaveSession = () => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 정회원 혹은 운영진으로 로그인하세요.');
      return;
    }
    if (selectedPlayers.length < 2) {
      showToast('⚠️ 점수를 입력하려면 최소 2명 이상의 플레이어가 필요합니다.');
      return;
    }

    const selectedGame = games.find((g) => g.id === selectedGameId);
    if (!selectedGame) return;

    const playerResultList = selectedPlayers.map((pId) => {
      let totalScore = 0;
      for (let r = 0; r < playCount; r++) {
        totalScore += roundScores[r]?.[pId] || 0;
      }
      return {
        playerId: pId,
        score: totalScore,
      };
    });

    playerResultList.sort((a, b) => b.score - a.score);

    let currentRank = 1;
    const finalPlayersResult = playerResultList.map((p, idx) => {
      if (idx > 0 && p.score !== playerResultList[idx - 1].score) {
        currentRank = idx + 1;
      }
      return {
        playerId: p.playerId,
        score: p.score,
        rank: currentRank,
        points: p.score,
      };
    });

    const newSession = {
      id: `s_${Date.now()}`,
      date: sessionDate,
      gameId: selectedGameId,
      players: finalPlayersResult,
      isPromotion: Boolean(sessionIsPromotion),
      promotionMonth: sessionIsPromotion
        ? sessionPromotionMonth || formatDate(sessionDate).slice(0, 7)
        : '',
      promotionWeek: sessionIsPromotion ? Number(sessionPromotionWeek || 1) : 0,
    };

    setSessions([newSession, ...sessions]);
    setSelectedPlayers([]);
    setRoundScores({});
    setPlayCount(1);
    setActiveRound(0);
    if (newSession.isPromotion) {
      setSelectedPromotionMonth(newSession.promotionMonth);
      setMeetingTabMode('monthly');
      setActiveTab('hof');
    } else {
      setMeetingTabMode('history');
      setActiveTab('hof');
    }
    setSessionIsPromotion(false);
    showToast(
      newSession.isPromotion
        ? `🏆 승급전 ${newSession.promotionWeek}차전 점수가 등록되었습니다!`
        : '💾 경기 전적이 정상 등록되었습니다.'
    );

    sendRemoteUpdate('ADD_SESSION', { session: newSession });
  };

  const handleDeleteDailySessions = (date) => {
    if (authLevel !== 'ADMIN') {
      showToast('⚠️ 경기 전적 삭제 권한은 운영진에게만 존재합니다.');
      return;
    }
    triggerConfirm(
      '하루 모임 전적 일괄 삭제',
      `정말로 ${date} 모임의 모든 전적을 삭제하시겠습니까?`,
      () => {
        setSessions(
          sessions.filter((s) => formatDate(s.date) !== formatDate(date))
        );
        showToast('🗑️ 모임 전적이 모두 삭제되었습니다.');
        sendRemoteUpdate('DELETE_DAILY_SESSIONS', { date });
      }
    );
  };

  // Comment Handlers
  const handleAddComment = (date) => {
    const cleanDate = formatDate(date);
    if (!currentUserId) {
      showToast('⚠️ 댓글 작성 전에 먼저 상단에서 본인 프로필 연동을 완료해주세요.');
      return;
    }
    if (!commentTextInput.trim()) return;

    const newComment = {
      id: `c_${Date.now()}`,
      playerId: currentUserId,
      text: commentTextInput.trim(),
      timestamp: new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setComments((prev) => ({
      ...prev,
      [cleanDate]: [...(prev[cleanDate] || []), newComment],
    }));

    setCommentTextInput('');
    showToast('💬 한 줄 댓글이 등록되었습니다.');
    const author = players.find((p) => p.id === currentUserId);
    if (syncMode !== 'turso') {
      pushLocalNotification({
        type: 'MEETING_COMMENT',
        title: `모임 이력 댓글 (${cleanDate})`,
        message: `${author?.name || '회원'}: ${newComment.text}`,
        targetTab: 'hof',
        targetId: cleanDate,
        actorId: currentUserId || '',
        actorName: author?.name || '회원',
      });
    }
    sendRemoteUpdate('ADD_COMMENT', {
      date: cleanDate,
      comment: newComment,
      actorName: author?.name || '회원',
    });
  };

  const handleDeleteComment = (date, commentId) => {
    const cleanDate = formatDate(date);
    if (authLevel === 'GUEST') {
      showToast('⚠️ 준회원 이하는 댓글을 삭제할 수 없습니다.');
      return;
    }
    triggerConfirm('댓글 삭제', '정말로 이 댓글을 삭제하시겠습니까?', () => {
      setComments((prev) => {
        const list = prev[cleanDate] || [];
        return {
          ...prev,
          [cleanDate]: list.filter((c) => c.id !== commentId),
        };
      });
      showToast('🗑️ 댓글이 삭제되었습니다.');
      sendRemoteUpdate('DELETE_COMMENT', { date: cleanDate, commentId });
    });
  };

  const loadNoticeImages = useCallback(
    async (noticeId, htmlContent) => {
      if (!noticeId || syncMode !== 'turso') return noticeImagesMap;
      const neededIds = extractNoticeImageIds(htmlContent);
      if (neededIds.length === 0) return noticeImagesMap;

      const allCached = neededIds.every((id) => Boolean(noticeImagesMap[id]));
      if (allCached) {
        loadedNoticeImagesRef.current.add(noticeId);
        return noticeImagesMap;
      }
      if (loadedNoticeImagesRef.current.has(noticeId)) {
        return noticeImagesMap;
      }

      loadedNoticeImagesRef.current.add(noticeId);
      try {
        const res = await fetch(
          `/api/club?noticeImagesFor=${encodeURIComponent(noticeId)}`
        );
        if (!res.ok) {
          loadedNoticeImagesRef.current.delete(noticeId);
          return noticeImagesMap;
        }
        const data = await res.json();
        if (Array.isArray(data?.images) && data.images.length > 0) {
          const fetchedMap = {};
          data.images.forEach((img) => {
            if (img?.id && img?.dataUrl) {
              fetchedMap[img.id] = img.dataUrl;
            }
          });
          setNoticeImagesMap((prev) => ({ ...prev, ...fetchedMap }));
          return { ...noticeImagesMap, ...fetchedMap };
        }
      } catch {
        loadedNoticeImagesRef.current.delete(noticeId);
      }
      return noticeImagesMap;
    },
    [syncMode, noticeImagesMap]
  );

  // Board / Notice Handlers
  const handleAddNotice = ({ category, title, content, isPinned, images = [] }) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 게시글 작성은 정회원 이상 로그인 후 가능합니다.');
      return false;
    }
    if (!title?.trim() || !hasRichTextContent(content)) {
      showToast('⚠️ 제목과 내용을 모두 입력해 주세요.');
      return false;
    }

    const dehydratedContent = dehydrateNoticeHtml(content).trim();
    const referencedIds = new Set(extractNoticeImageIds(dehydratedContent));
    const validImages = (Array.isArray(images) ? images : []).filter(
      (img) => img?.id && img?.dataUrl && referencedIds.has(img.id)
    );

    const author = players.find((p) => p.id === currentUserId);
    const nowIso = new Date().toISOString();
    const newNotice = {
      id: `n_${Date.now()}`,
      category: category || 'NOTICE',
      title: title.trim(),
      content: dehydratedContent,
      authorId: currentUserId || '',
      authorName: author?.name || '운영진',
      isPinned: Boolean(isPinned),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (validImages.length > 0) {
      setNoticeImagesMap((prev) => {
        const next = { ...prev };
        validImages.forEach((img) => {
          next[img.id] = img.dataUrl;
        });
        return next;
      });
      loadedNoticeImagesRef.current.add(newNotice.id);
    }

    setNotices((prev) =>
      [newNotice, ...prev].sort((a, b) => {
        if (Boolean(b.isPinned) !== Boolean(a.isPinned)) {
          return b.isPinned ? 1 : -1;
        }
        return String(b.createdAt).localeCompare(String(a.createdAt));
      })
    );

    if (syncMode !== 'turso') {
      const preview = dehydratedContent
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      pushLocalNotification({
        type: 'NOTICE',
        title: `새 게시글: ${newNotice.title}`,
        message: preview || '게시판에서 내용을 확인해 보세요.',
        targetTab: 'board',
        targetId: newNotice.id,
        actorId: newNotice.authorId || '',
        actorName: newNotice.authorName || '',
      });
    }
    sendRemoteUpdate('ADD_NOTICE', { notice: newNotice, images: validImages });
    showToast('📢 게시글이 등록되었습니다.');
    return newNotice.id;
  };

  const handleUpdateNotice = (updatedNotice) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 수정 권한이 없습니다.');
      return false;
    }
    if (!updatedNotice?.title?.trim() || !hasRichTextContent(updatedNotice?.content)) {
      showToast('⚠️ 제목과 내용을 모두 입력해 주세요.');
      return false;
    }

    const dehydratedContent = dehydrateNoticeHtml(updatedNotice.content).trim();
    const referencedIds = new Set(extractNoticeImageIds(dehydratedContent));
    const validImages = (
      Array.isArray(updatedNotice.images) ? updatedNotice.images : []
    ).filter((img) => img?.id && img?.dataUrl && referencedIds.has(img.id));

    if (validImages.length > 0) {
      setNoticeImagesMap((prev) => {
        const next = { ...prev };
        validImages.forEach((img) => {
          next[img.id] = img.dataUrl;
        });
        return next;
      });
    }

    const { images: _discarded, ...noticeFields } = updatedNotice;
    const savedNotice = {
      ...noticeFields,
      title: updatedNotice.title.trim(),
      content: dehydratedContent,
      isPinned: Boolean(updatedNotice.isPinned),
      updatedAt: new Date().toISOString(),
    };

    setNotices((prev) =>
      prev
        .map((item) => (item.id === savedNotice.id ? savedNotice : item))
        .sort((a, b) => {
          if (Boolean(b.isPinned) !== Boolean(a.isPinned)) {
            return b.isPinned ? 1 : -1;
          }
          return String(b.createdAt).localeCompare(String(a.createdAt));
        })
    );

    sendRemoteUpdate('UPDATE_NOTICE', {
      notice: savedNotice,
      images: validImages,
    });
    showToast('✏️ 게시글이 수정되었습니다.');
    return true;
  };

  const handleDeleteNotice = (notice, onDeleted) => {
    if (
      authLevel !== 'ADMIN' &&
      (!currentUserId || currentUserId !== notice.authorId)
    ) {
      showToast('⚠️ 작성자 본인 또는 운영진만 삭제할 수 있습니다.');
      return;
    }
    triggerConfirm(
      '게시글 삭제',
      `'${notice.title}' 글을 정말 삭제하시겠습니까?`,
      () => {
        const removedImageIds = extractNoticeImageIds(notice.content || '');
        if (removedImageIds.length > 0) {
          setNoticeImagesMap((prev) => {
            const next = { ...prev };
            removedImageIds.forEach((id) => {
              delete next[id];
            });
            return next;
          });
        }
        loadedNoticeImagesRef.current.delete(notice.id);
        setNotices((prev) => prev.filter((item) => item.id !== notice.id));
        setNoticeComments((prev) => {
          const next = { ...prev };
          delete next[notice.id];
          return next;
        });
        sendRemoteUpdate('DELETE_NOTICE', { noticeId: notice.id });
        showToast('🗑️ 게시글이 삭제되었습니다.');
        if (onDeleted) onDeleted();
      }
    );
  };

  const handleAddNoticeComment = (noticeId, text) => {
    if (!currentUserId) {
      showToast('⚠️ 댓글 작성 전에 먼저 상단에서 [프로필 연동]을 완료해주세요.');
      return false;
    }
    const cleanText = (text || '').trim();
    if (!cleanText) return false;

    const newComment = {
      id: `nc_${Date.now()}`,
      noticeId,
      playerId: currentUserId,
      text: cleanText,
      timestamp: new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setNoticeComments((prev) => ({
      ...prev,
      [noticeId]: [...(prev[noticeId] || []), newComment],
    }));

    const author = players.find((p) => p.id === currentUserId);
    const targetNotice = notices.find((n) => n.id === noticeId);
    if (syncMode !== 'turso') {
      pushLocalNotification({
        type: 'NOTICE_COMMENT',
        title: `게시글 댓글: ${targetNotice?.title || '게시글'}`,
        message: `${author?.name || '회원'}: ${newComment.text}`,
        targetTab: 'board',
        targetId: noticeId,
        actorId: currentUserId || '',
        actorName: author?.name || '회원',
      });
    }
    sendRemoteUpdate('ADD_NOTICE_COMMENT', {
      noticeId,
      comment: newComment,
      noticeTitle: targetNotice?.title || '게시글',
      actorName: author?.name || '회원',
    });
    showToast('💬 게시판 댓글이 등록되었습니다.');
    return true;
  };

  const handleDeleteNoticeComment = (noticeId, commentId) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 준회원 이하는 댓글을 삭제할 수 없습니다.');
      return;
    }
    triggerConfirm('댓글 삭제', '정말로 이 댓글을 삭제하시겠습니까?', () => {
      setNoticeComments((prev) => ({
        ...prev,
        [noticeId]: (prev[noticeId] || []).filter((c) => c.id !== commentId),
      }));
      sendRemoteUpdate('DELETE_NOTICE_COMMENT', { commentId });
      showToast('🗑️ 댓글이 삭제되었습니다.');
    });
  };

  const handleSaveNextMeeting = (formValues) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 다음 모임 일정 등록은 정회원 이상 가능합니다.');
      return false;
    }
    const author = players.find((p) => p.id === currentUserId);
    const updated = {
      date: formatDate(formValues.date) || '',
      time: formValues.time || '저녁',
      location: formValues.location || '강서타워 5층',
      gamesNote: (formValues.gamesNote || '').trim(),
      memo: (formValues.memo || '').trim(),
      attendeeIds: Array.isArray(formValues.attendeeIds)
        ? formValues.attendeeIds
        : [],
      isPromotion: Boolean(formValues.isPromotion),
      promotionWeek: formValues.isPromotion
        ? Number(formValues.promotionWeek || 1)
        : 0,
      updatedBy: author?.name || '회원',
      updatedAt: new Date().toISOString(),
    };
    const prevDate = formatDate(nextMeeting?.date || '');
    const nextDate = formatDate(updated.date || '');
    setNextMeeting(updated);
    if (syncMode !== 'turso' && nextDate && nextDate !== prevDate) {
      pushLocalNotification({
        type: 'MEETING',
        title: prevDate
          ? `모임 일정 날짜 변경: ${nextDate}`
          : `새 모임 일정 등록: ${nextDate}`,
        message: [updated.time, updated.location, updated.gamesNote]
          .filter(Boolean)
          .join(' · '),
        targetTab: 'dashboard',
        targetId: 'next-meeting-card',
        actorId: currentUserId || '',
        actorName: author?.name || '회원',
      });
    }
    sendRemoteUpdate('UPDATE_NEXT_MEETING', {
      nextMeeting: updated,
      actorId: currentUserId || '',
      actorName: author?.name || '회원',
    });
    showToast('🗓️ 다음 모임 일정이 저장되었습니다.');
    return true;
  };

  const handleQuickAddAttendee = ({ name, role = 'GUEST' }) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 신규 인원 추가는 정회원 이상 가능합니다.');
      return null;
    }
    const trimmed = (name || '').trim();
    if (!trimmed) return null;

    const existing = players.find((p) => p.name === trimmed);
    if (existing) {
      showToast(`ℹ️ '${existing.name}' 님이 이미 목록에 있어 선택했습니다.`);
      return existing.id;
    }

    const safeRole =
      authLevel === 'ADMIN'
        ? role
        : role === 'ASSOCIATE'
        ? 'ASSOCIATE'
        : 'GUEST';

    const newPlayer = {
      id: `p_${Date.now()}`,
      name: trimmed,
      joinDate: new Date().toISOString().split('T')[0],
      role: safeRole,
      tier: '',
      password: '1234',
    };

    setPlayers((prev) => [...prev, newPlayer]);
    sendRemoteUpdate('ADD_PLAYER', { player: newPlayer });
    showToast(`👥 '${newPlayer.name}' 님이 명단에 추가되었습니다.`);
    return newPlayer.id;
  };

  const handleStartSessionFromMeeting = (meetingData) => {
    if (authLevel === 'GUEST') {
      setFunAlertModal({
        isOpen: true,
        message:
          '죄송하지만 준회원 이하 회원은 점수입력을 하실 수 없습니다.\n\n🙏 🙏 🙏\n\n정회원 이상이시라면 모드를 전환해서 사용해주세요.',
      });
      return;
    }

    const validAttendeeIds = (meetingData?.attendeeIds || []).filter((id) =>
      players.some((p) => p.id === id)
    );

    const targetDate = meetingData?.date
      ? formatDate(meetingData.date)
      : new Date().toISOString().split('T')[0];

    setSessionDate(targetDate);
    setSelectedPlayers(validAttendeeIds);
    setRoundScores({});
    setPlayCount(1);
    setActiveRound(0);

    const isPromo = Boolean(meetingData?.isPromotion);
    setSessionIsPromotion(isPromo);
    setSessionPromotionMonth(
      meetingData?.promotionMonth || targetDate.slice(0, 7) || getCurrentMonthKey()
    );
    setSessionPromotionWeek(Number(meetingData?.promotionWeek || 1));

    if (meetingData?.gamesNote) {
      const matchedGame = games.find((g) =>
        meetingData.gamesNote.includes(g.name)
      );
      if (matchedGame) {
        setSelectedGameId(matchedGame.id);
      }
    }

    setActiveTab('record');
    showToast(
      validAttendeeIds.length > 0
        ? `✏️ 모임 일정(${validAttendeeIds.length}명)이 점수 입력에 연결되었습니다.`
        : '✏️ 모임 날짜가 점수 입력에 연결되었습니다. 참석 멤버를 선택해 주세요.'
    );
  };

  const handleStartPromotionRound = (monthKey, weekNum) => {
    if (authLevel === 'GUEST') {
      setFunAlertModal({
        isOpen: true,
        message:
          '죄송하지만 준회원 이하 회원은 점수입력을 하실 수 없습니다.\n\n🙏 🙏 🙏\n\n정회원 이상이시라면 모드를 전환해서 사용해주세요.',
      });
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    setSessionDate(today);
    setSelectedPlayers([]);
    setRoundScores({});
    setPlayCount(1);
    setActiveRound(0);
    setSessionIsPromotion(true);
    setSessionPromotionMonth(monthKey || getCurrentMonthKey());
    setSessionPromotionWeek(Number(weekNum || 1));
    setActiveTab('record');
    showToast(`🏆 ${getMonthLabel(monthKey)} 승급전 ${weekNum}차전 입력으로 이동합니다.`);
  };

  // Meeting Poll Handlers
  const handleCreateMeetingPoll = ({ title, options }) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 일정 투표 생성은 정회원 이상 가능합니다.');
      return false;
    }
    const cleanOptions = (options || [])
      .filter((opt) => opt.date)
      .map((opt, idx) => ({
        id: opt.id || `opt_${Date.now()}_${idx}`,
        date: formatDate(opt.date),
        time: opt.time || '저녁',
        location: opt.location || '강서타워 5층',
      }));

    if (!title?.trim() || cleanOptions.length === 0) {
      showToast('⚠️ 투표 제목과 최소 1개 이상의 후보 일정을 입력해 주세요.');
      return false;
    }

    const author = players.find((p) => p.id === currentUserId);
    const newPoll = {
      id: `poll_${Date.now()}`,
      title: title.trim(),
      options: cleanOptions,
      votes: {},
      status: 'OPEN',
      createdBy: author?.name || '회원',
      createdAt: new Date().toISOString(),
    };

    setMeetingPoll(newPoll);
    if (syncMode !== 'turso') {
      pushLocalNotification({
        type: 'POLL',
        title: `새 일정 투표: ${newPoll.title}`,
        message: `후보 ${newPoll.options.length}개 · 가능한 날짜에 투표해 주세요.`,
        targetTab: 'dashboard',
        targetId: 'meeting-poll-card',
        actorId: currentUserId || '',
        actorName: author?.name || '회원',
      });
    }
    sendRemoteUpdate('SAVE_MEETING_POLL', {
      poll: newPoll,
      actorId: currentUserId || '',
      actorName: author?.name || '회원',
    });
    showToast('🗳️ 모임 일정 투표가 생성되었습니다.');
    return true;
  };

  const handleTogglePollVote = async (optionId) => {
    if (!currentUserId) {
      showToast('⚠️ 투표를 하려면 먼저 상단에서 [프로필 연동]을 완료해 주세요.');
      return;
    }
    if (!meetingPoll || meetingPoll.status === 'CLOSED') {
      showToast('⚠️ 마감된 투표에는 참여할 수 없습니다.');
      return;
    }

    const currentVotes = { ...(meetingPoll.votes || {}) };
    const prevList = Array.isArray(currentVotes[optionId])
      ? currentVotes[optionId]
      : [];
    currentVotes[optionId] = prevList.includes(currentUserId)
      ? prevList.filter((id) => id !== currentUserId)
      : [...prevList, currentUserId];

    setMeetingPoll((prev) => (prev ? { ...prev, votes: currentVotes } : prev));

    if (syncMode === 'turso') {
      try {
        const res = await fetch('/api/club', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'TOGGLE_POLL_VOTE',
            pollId: meetingPoll.id,
            optionId,
            playerId: currentUserId,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.votes) {
            setMeetingPoll((prev) =>
              prev ? { ...prev, votes: data.votes } : prev
            );
          }
        }
      } catch {
        showToast('⚠️ 투표 저장 중 연결이 지연되었습니다.');
      }
    } else {
      sendRemoteUpdate('SAVE_MEETING_POLL', {
        poll: { ...meetingPoll, votes: currentVotes },
      });
    }
  };

  const handleConfirmPollOption = (option) => {
    if (authLevel === 'GUEST') {
      showToast('⚠️ 일정 확정은 정회원 이상 가능합니다.');
      return;
    }
    if (!meetingPoll || !option) return;

    const votedPlayerIds = Array.isArray(meetingPoll.votes?.[option.id])
      ? meetingPoll.votes[option.id]
      : [];

    triggerConfirm(
      '투표 일정으로 모임 확정',
      `${option.date} (${option.time} · ${option.location}) 일정으로 다음 모임을 생성하고, 투표한 ${votedPlayerIds.length}명을 참석인원으로 등록할까요?`,
      () => {
        const author = players.find((p) => p.id === currentUserId);
        const updatedMeeting = {
          date: option.date,
          time: option.time || '저녁',
          location: option.location || '강서타워 5층',
          gamesNote: nextMeeting?.gamesNote || '',
          memo: `${meetingPoll.title} 투표로 확정된 모임`,
          attendeeIds: votedPlayerIds,
          updatedBy: author?.name || '회원',
          updatedAt: new Date().toISOString(),
        };

        const prevDate = formatDate(nextMeeting?.date || '');
        const nextDate = formatDate(updatedMeeting.date || '');
        setNextMeeting(updatedMeeting);
        if (syncMode !== 'turso' && nextDate && nextDate !== prevDate) {
          pushLocalNotification({
            type: 'MEETING',
            title: prevDate
              ? `모임 일정 날짜 변경: ${nextDate}`
              : `새 모임 일정 등록: ${nextDate}`,
            message: [updatedMeeting.time, updatedMeeting.location, updatedMeeting.gamesNote]
              .filter(Boolean)
              .join(' · '),
            targetTab: 'dashboard',
            targetId: 'next-meeting-card',
            actorId: currentUserId || '',
            actorName: author?.name || '회원',
          });
        }
        sendRemoteUpdate('UPDATE_NEXT_MEETING', {
          nextMeeting: updatedMeeting,
          actorId: currentUserId || '',
          actorName: author?.name || '회원',
        });

        setMeetingPoll((prev) =>
          prev ? { ...prev, status: 'CLOSED' } : prev
        );
        sendRemoteUpdate('CLOSE_MEETING_POLL', { pollId: meetingPoll.id });
        showToast('🎉 투표 결과로 다음 모임 일정이 확정되었습니다!');
      }
    );
  };

  const handleDeleteMeetingPoll = () => {
    if (authLevel === 'GUEST' || !meetingPoll) return;
    triggerConfirm(
      '투표 삭제',
      '현재 진행중인 모임 일정 투표를 삭제하시겠습니까?',
      () => {
        const targetId = meetingPoll.id;
        setMeetingPoll(null);
        sendRemoteUpdate('DELETE_MEETING_POLL', { pollId: targetId });
        showToast('🗑️ 일정 투표가 삭제되었습니다.');
      }
    );
  };

  // Derived data
  const leaderboardData = useMemo(
    () => getLeaderboard(players, sessions),
    [players, sessions]
  );

  const availableSeasonKeys = useMemo(
    () => getAvailableSeasonKeys(sessions),
    [sessions]
  );

  const seasonSessions = useMemo(
    () => filterSessionsBySeason(sessions, selectedSeason),
    [sessions, selectedSeason]
  );

  const seasonLeaderboardData = useMemo(
    () => getLeaderboard(players, seasonSessions),
    [players, seasonSessions]
  );

  const currentSeasonKey = getCurrentSeasonKey();
  const currentSeasonSessions = useMemo(
    () => filterSessionsBySeason(sessions, currentSeasonKey),
    [sessions, currentSeasonKey]
  );
  const currentSeasonLeaderboard = useMemo(
    () => getLeaderboard(players, currentSeasonSessions),
    [players, currentSeasonSessions]
  );
  const currentSeasonTierMap = useMemo(
    () =>
      computeSeasonTierMap(
        currentSeasonLeaderboard,
        currentSeasonSessions.length > 0
      ),
    [currentSeasonLeaderboard, currentSeasonSessions.length]
  );

  const seasonTierMap = useMemo(
    () => computeSeasonTierMap(seasonLeaderboardData, seasonSessions.length > 0),
    [seasonLeaderboardData, seasonSessions.length]
  );

  const handleApplySeasonTiers = () => {
    if (authLevel !== 'ADMIN') {
      showToast('⚠️ 6개월 티어 확정은 운영진 권한이 필요합니다.');
      return;
    }
    if (seasonSessions.length === 0) {
      showToast('⚠️ 해당 시즌에 기록된 경기가 없어 티어를 확정할 수 없습니다.');
      return;
    }

    const seasonTitle = getSeasonLabel(selectedSeason);
    triggerConfirm(
      '6개월 유지 등급 일괄 확정',
      `${seasonTitle} 순위를 기준으로 정회원 티어(마스터 1·골드 2·실버 2·브론즈 2)를 공식 유지 등급으로 저장할까요?`,
      () => {
        const updates = players.map((p) => ({
          playerId: p.id,
          tier: seasonTierMap.get(p.id) || '',
        }));

        const updateMap = new Map(updates.map((u) => [u.playerId, u.tier]));
        setPlayers(
          players.map((p) => ({
            ...p,
            tier: updateMap.get(p.id) || '',
          }))
        );

        sendRemoteUpdate('APPLY_SEASON_TIERS', { updates });
        showToast(`🏆 ${seasonTitle} 유지 등급이 확정 저장되었습니다!`);
      }
    );
  };

  const availablePromotionMonths = useMemo(
    () => getAvailablePromotionMonths(sessions),
    [sessions]
  );

  const monthlyPromotionData = useMemo(
    () =>
      computeMonthlyPromotionBoard(
        players,
        sessions,
        games,
        selectedPromotionMonth
      ),
    [players, sessions, games, selectedPromotionMonth]
  );

  const handleApplyPromotionTiers = () => {
    if (authLevel !== 'ADMIN') {
      showToast('⚠️ 티어 확정은 운영진 권한이 필요합니다.');
      return;
    }
    if (monthlyPromotionData.promoSessions.length === 0) {
      showToast('⚠️ 해당 월 승급전 기록이 없어 티어를 확정할 수 없습니다.');
      return;
    }

    const monthTitle = getMonthLabel(selectedPromotionMonth);
    triggerConfirm(
      '승급전 결과로 유지 등급 확정',
      `${monthTitle} 승급전 종합 점수 순위(마스터 1·골드 2·실버 2·브론즈 2)를 공식 유지 등급으로 확정 저장할까요?`,
      () => {
        const updates = players.map((p) => ({
          playerId: p.id,
          tier: monthlyPromotionData.tierMap.get(p.id) || '',
        }));

        const updateMap = new Map(updates.map((u) => [u.playerId, u.tier]));
        setPlayers(
          players.map((p) => ({
            ...p,
            tier: updateMap.get(p.id) || '',
          }))
        );

        sendRemoteUpdate('APPLY_SEASON_TIERS', { updates });
        showToast(`🏆 ${monthTitle} 승급전 유지 등급이 확정 저장되었습니다!`);
      }
    );
  };

  const recentDailyMeetings = useMemo(
    () => getRecentDailyMeetings(sessions, games),
    [sessions, games]
  );

  const guestCount = players.filter((p) => p.role === 'GUEST').length;
  const regularCount = players.filter((p) => p.role === 'REGULAR').length;
  const associateCount = players.filter((p) => p.role === 'ASSOCIATE').length;
  const staffCount = players.filter((p) => EXECUTIVE_ROLES.includes(p.role)).length;
  const fullMemberCount = regularCount + associateCount + staffCount;
  const associateAndGuestCount = associateCount + guestCount;
  const uniqueDatesCount = new Set(sessions.map((s) => formatDate(s.date))).size;

  const filteredPlayers = players.filter((p) => {
    if (memberFilter === 'ALL') return true;
    if (memberFilter === 'REGULAR') {
      return p.role === 'REGULAR' || EXECUTIVE_ROLES.includes(p.role);
    }
    if (memberFilter === 'ASSOCIATE') return p.role === 'ASSOCIATE';
    if (memberFilter === 'GUEST') return p.role === 'GUEST';
    return true;
  });

  const currentUser = players.find((p) => p.id === currentUserId) || null;
  const canManagePlayers =
    currentUser?.role === 'PRESIDENT' || currentUser?.role === 'TREASURER';

  useEffect(() => {
    if (activeTab === 'players' && !canManagePlayers) {
      setActiveTab('dashboard');
    }
  }, [activeTab, canManagePlayers]);

  const unreadNotificationCount = useMemo(
    () =>
      notifications.filter((n) => {
        if (readNotificationIds.includes(n.id)) return false;
        if (currentUserId && n.actorId && n.actorId === currentUserId) {
          return false;
        }
        return true;
      }).length,
    [notifications, readNotificationIds, currentUserId]
  );

  const markNotificationRead = useCallback((notifId) => {
    if (!notifId) return;
    setReadNotificationIds((prev) =>
      prev.includes(notifId) ? prev : [...prev, notifId].slice(-100)
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setReadNotificationIds((prev) => {
      const merged = new Set([...prev, ...notifications.map((n) => n.id)]);
      return Array.from(merged).slice(-100);
    });
  }, [notifications]);

  const handleNotificationClick = useCallback(
    (notif) => {
      if (!notif) return;
      markNotificationRead(notif.id);
      const nextNonce = Date.now();
      setActiveCommentDate(null);

      if (notif.targetTab === 'board') {
        setActiveTab('board');
        setFocusRequest({ tab: 'board', targetId: notif.targetId, nonce: nextNonce });
      } else if (notif.targetTab === 'games') {
        setGameSubTab('list');
        setActiveTab('games');
        setFocusRequest({ tab: 'games', targetId: notif.targetId, nonce: nextNonce });
      } else if (notif.targetTab === 'hof') {
        setMeetingTabMode('history');
        setActiveTab('hof');
        setFocusRequest({ tab: 'hof', targetId: notif.targetId, nonce: nextNonce });
      } else {
        setActiveTab('dashboard');
        setFocusRequest({
          tab: 'dashboard',
          targetId: notif.targetId || 'next-meeting-card',
          nonce: nextNonce,
        });
      }
    },
    [markNotificationRead]
  );

  const clearFocusRequest = useCallback(() => {
    setFocusRequest(null);
  }, []);

  const navigateToMeetingTab = useCallback((mode = 'monthly') => {
    setMeetingTabMode(mode);
    setActiveTab('hof');
    setActiveCommentDate(null);
  }, []);

  return {
    // Core Data
    players,
    games,
    sessions,
    comments,
    notices,
    noticeComments,
    noticeImagesMap,
    nextMeeting,
    meetingPoll,
    notifications,
    readNotificationIds,
    unreadNotificationCount,
    focusRequest,
    clearFocusRequest,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    handleNotificationClick,
    authLevel,
    currentUserId,
    currentUser,
    canManagePlayers,
    syncMode,
    isRemoteConnected: syncMode !== 'local',

    // Derived Stats
    leaderboardData,
    availableSeasonKeys,
    selectedSeason,
    setSelectedSeason,
    seasonSessions,
    seasonLeaderboardData,
    seasonTierMap,
    currentSeasonKey,
    currentSeasonTierMap,
    selectedPromotionMonth,
    setSelectedPromotionMonth,
    availablePromotionMonths,
    monthlyPromotionData,
    recentDailyMeetings,
    filteredPlayers,
    fullMemberCount,
    associateAndGuestCount,
    uniqueDatesCount,

    // UI & Nav
    activeTab,
    setActiveTab,
    gameSubTab,
    setGameSubTab,
    meetingTabMode,
    setMeetingTabMode,
    navigateToMeetingTab,
    isLoading,
    toastMessage,
    showToast,

    // Modals
    confirmModal,
    setConfirmModal,
    profileModal,
    setProfileModal,
    funAlertModal,
    setFunAlertModal,
    editRoleModal,
    setEditRoleModal,
    isGenreInfoModalOpen,
    setIsGenreInfoModalOpen,
    editGameModal,
    setEditGameModal,

    // View states & forms
    memberFilter,
    setMemberFilter,
    activeCommentDate,
    setActiveCommentDate,
    commentTextInput,
    setCommentTextInput,
    newPlayerName,
    setNewPlayerName,
    newPlayerRole,
    setNewPlayerRole,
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
    pwChangeForm,
    setPwChangeForm,
    sessionDate,
    setSessionDate,
    selectedGameId,
    setSelectedGameId,
    selectedPlayers,
    playCount,
    setPlayCount,
    activeRound,
    setActiveRound,
    roundScores,
    sessionIsPromotion,
    setSessionIsPromotion,
    sessionPromotionMonth,
    setSessionPromotionMonth,
    sessionPromotionWeek,
    setSessionPromotionWeek,

    // Handlers
    handleAuthToggle,
    handleSaveProfile,
    handleLogoutProfile,
    handleUpdateMyPassword,
    handleAddPlayer,
    handleOpenEditRoleModal,
    handleSaveRole,
    handleApplySeasonTiers,
    handleApplyPromotionTiers,
    handleDeletePlayer,
    handleAddGame,
    handleQuickAddGame,
    handleOpenEditGameModal,
    handleSaveEditGame,
    handleDeleteGame,
    handleRecordTabSelect,
    handlePlayerCheckbox,
    handleRoundScoreChange,
    handleSaveSession,
    handleDeleteDailySessions,
    handleAddComment,
    handleDeleteComment,
    handleAddNotice,
    handleUpdateNotice,
    handleDeleteNotice,
    loadNoticeImages,
    handleAddNoticeComment,
    handleDeleteNoticeComment,
    handleSaveNextMeeting,
    handleQuickAddAttendee,
    handleStartSessionFromMeeting,
    handleStartPromotionRound,
    handleCreateMeetingPoll,
    handleTogglePollVote,
    handleConfirmPollOption,
    handleDeleteMeetingPoll,
  };
}
