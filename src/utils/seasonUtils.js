import { formatDate } from './dateUtils.js';
import { isTierEligibleRole } from '../constants/tiers.js';

export function getSeasonKey(dateStr) {
  const clean = formatDate(dateStr);
  if (!clean) return '';
  const [yearStr, monthStr] = clean.split('-');
  const month = parseInt(monthStr, 10);
  if (!yearStr || Number.isNaN(month)) return '';
  return month <= 6 ? `${yearStr}-S1` : `${yearStr}-S2`;
}

export function getCurrentSeasonKey(now = new Date()) {
  const year = now.getFullYear();
  const half = now.getMonth() < 6 ? 'S1' : 'S2';
  return `${year}-${half}`;
}

export function getSeasonLabel(seasonKey) {
  if (seasonKey === 'ALL') return '역대 통합';
  const [year, half] = String(seasonKey).split('-');
  if (!year || !half) return seasonKey;
  return half === 'S1' ? `${year} 상반기 (1~6월)` : `${year} 하반기 (7~12월)`;
}

export function getSeasonDaysLeft(seasonKey, now = new Date()) {
  const [yearStr, half] = String(seasonKey).split('-');
  const year = parseInt(yearStr, 10);
  if (Number.isNaN(year) || (half !== 'S1' && half !== 'S2')) return null;

  const endMonth = half === 'S1' ? 5 : 11; // 0-indexed: June (5), Dec (11)
  const endDay = half === 'S1' ? 30 : 31;
  const endDate = new Date(year, endMonth, endDay, 23, 59, 59);
  const diffMs = endDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function getAvailableSeasonKeys(sessions) {
  const keys = new Set([getCurrentSeasonKey()]);
  sessions.forEach((s) => {
    const key = getSeasonKey(s.date);
    if (key) keys.add(key);
  });
  return Array.from(keys).sort((a, b) => b.localeCompare(a));
}

export function filterSessionsBySeason(sessions, seasonKey) {
  if (!seasonKey || seasonKey === 'ALL') return sessions;
  return sessions.filter((s) => getSeasonKey(s.date) === seasonKey);
}

/**
 * 정회원(회장/총무/비서실장/정회원) 7명 기준 티어 배정:
 * 1위 마스터(1명), 2~3위 골드(2명), 4~5위 실버(2명), 6위~ 브론즈(2명)
 */
export function computeSeasonTierMap(leaderboardData, hasSessions) {
  const tierMap = new Map();
  if (!hasSessions) return tierMap;

  const eligible = leaderboardData.filter((p) => isTierEligibleRole(p.role));
  eligible.forEach((player, idx) => {
    let tierKey = 'BRONZE';
    if (idx === 0) tierKey = 'MASTER';
    else if (idx <= 2) tierKey = 'GOLD';
    else if (idx <= 4) tierKey = 'SILVER';
    tierMap.set(player.id, tierKey);
  });

  return tierMap;
}

export function getCurrentMonthKey(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getMonthLabel(monthKey) {
  const [y, m] = String(monthKey || '').split('-');
  if (!y || !m) return monthKey;
  return `${y}년 ${parseInt(m, 10)}월`;
}

export function getAvailablePromotionMonths(sessions) {
  const keys = new Set([getCurrentMonthKey()]);
  sessions.forEach((s) => {
    if (s.isPromotion) {
      const mKey = s.promotionMonth || formatDate(s.date).slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(mKey)) keys.add(mKey);
    }
  });
  return Array.from(keys).sort((a, b) => b.localeCompare(a));
}

/**
 * 한 달 4회차(1~4차전) 승급전 집계
 */
export function computeMonthlyPromotionBoard(players, sessions, games, monthKey) {
  const promoSessions = sessions
    .filter((s) => {
      if (!s.isPromotion) return false;
      const mKey = s.promotionMonth || formatDate(s.date).slice(0, 7);
      return mKey === monthKey;
    })
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const roundMeta = {
    1: { round: 1, sessions: [], dates: [], gameNames: [] },
    2: { round: 2, sessions: [], dates: [], gameNames: [] },
    3: { round: 3, sessions: [], dates: [], gameNames: [] },
    4: { round: 4, sessions: [], dates: [], gameNames: [] },
  };

  const board = {};
  players.forEach((p) => {
    board[p.id] = {
      id: p.id,
      name: p.name,
      role: p.role || 'REGULAR',
      tier: p.tier || '',
      roundScores: { 1: null, 2: null, 3: null, 4: null },
      totalPoints: 0,
      roundsPlayed: 0,
      wins: 0,
      totalRank: 0,
      playCount: 0,
    };
  });

  promoSessions.forEach((s, idx) => {
    const rawWeek = Number(s.promotionWeek || 0);
    const week = rawWeek >= 1 && rawWeek <= 4 ? rawWeek : Math.min(4, idx + 1);
    const gameName = games.find((g) => g.id === s.gameId)?.name || '기타';

    roundMeta[week].sessions.push(s);
    if (s.date && !roundMeta[week].dates.includes(s.date)) {
      roundMeta[week].dates.push(s.date);
    }
    if (!roundMeta[week].gameNames.includes(gameName)) {
      roundMeta[week].gameNames.push(gameName);
    }

    (s.players || []).forEach((sp) => {
      const entry = board[sp.playerId];
      if (!entry) return;
      const pts = parseFloat(sp.points) || 0;
      entry.roundScores[week] = (entry.roundScores[week] ?? 0) + pts;
      entry.playCount += 1;
      entry.totalRank += sp.rank || 0;
      if (sp.rank === 1) entry.wins += 1;
    });
  });

  const ranked = Object.values(board)
    .map((entry) => {
      const playedWeeks = [1, 2, 3, 4].filter(
        (w) => entry.roundScores[w] !== null
      );
      const sortedWeeksDesc = [...playedWeeks].sort((a, b) => {
        const diff = entry.roundScores[b] - entry.roundScores[a];
        return diff !== 0 ? diff : a - b;
      });
      const countedSet = new Set(sortedWeeksDesc.slice(0, 3));
      const countedWeeks = {
        1: countedSet.has(1),
        2: countedSet.has(2),
        3: countedSet.has(3),
        4: countedSet.has(4),
      };
      const bestThreeTotal = sortedWeeksDesc
        .slice(0, 3)
        .reduce((sum, w) => sum + (entry.roundScores[w] || 0), 0);

      return {
        ...entry,
        totalPoints: bestThreeTotal,
        countedWeeks,
        roundsPlayed: playedWeeks.length,
      };
    })
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.roundsPlayed - a.roundsPlayed;
    });

  const tierMap = computeSeasonTierMap(ranked, promoSessions.length > 0);
  const completedRoundsCount = [1, 2, 3, 4].filter(
    (w) => roundMeta[w].sessions.length > 0
  ).length;

  return {
    promoSessions,
    roundMeta,
    ranked,
    tierMap,
    completedRoundsCount,
  };
}
