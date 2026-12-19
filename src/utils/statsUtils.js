import { formatDate, getTodayDateString } from './dateUtils.js';

export function getRecentDailyMeetings(sessions, games) {
  const dailyGroups = {};

  sessions.forEach((session) => {
    const date = formatDate(session.date);
    if (!dailyGroups[date]) {
      dailyGroups[date] = {
        date,
        gameIds: new Set(),
        playerPoints: {},
        hasPromotion: false,
        promotionWeeks: new Set(),
      };
    }

    dailyGroups[date].gameIds.add(session.gameId);
    if (session.isPromotion) {
      dailyGroups[date].hasPromotion = true;
      if (session.promotionWeek) {
        dailyGroups[date].promotionWeeks.add(Number(session.promotionWeek));
      }
    }

    session.players.forEach((sp) => {
      if (!dailyGroups[date].playerPoints[sp.playerId]) {
        dailyGroups[date].playerPoints[sp.playerId] = 0;
      }
      dailyGroups[date].playerPoints[sp.playerId] += parseFloat(sp.points) || 0;
    });
  });

  return Object.values(dailyGroups)
    .map((group) => {
      const sortedPlayers = Object.entries(group.playerPoints)
        .map(([playerId, totalPoints]) => ({
          playerId,
          points: totalPoints,
        }))
        .sort((a, b) => b.points - a.points);

      let currentRank = 1;
      const rankedPlayers = sortedPlayers.map((p, idx) => {
        if (idx > 0 && p.points !== sortedPlayers[idx - 1].points) {
          currentRank = idx + 1;
        }
        return {
          ...p,
          rank: currentRank,
        };
      });

      return {
        date: group.date,
        games: Array.from(group.gameIds).map(
          (gId) => games.find((g) => g.id === gId)?.name || '기타'
        ),
        players: rankedPlayers,
        hasPromotion: group.hasPromotion,
        promotionWeeks: Array.from(group.promotionWeeks).sort((a, b) => a - b),
      };
    })
    .sort((a, b) => {
      const dateA = formatDate(a.date);
      const dateB = formatDate(b.date);
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateB.localeCompare(dateA);
    });
}

/**
 * 오늘(포함) 이전 모임 중 가장 최근 모임 1건을 반환합니다.
 */
export function getLatestMeetingUpToToday(
  dailyMeetings = [],
  todayStr = getTodayDateString()
) {
  const candidates = dailyMeetings
    .map((m) => ({ meeting: m, normalizedDate: formatDate(m?.date) }))
    .filter(
      ({ normalizedDate }) => normalizedDate && normalizedDate <= todayStr
    )
    .sort((a, b) => b.normalizedDate.localeCompare(a.normalizedDate));

  return candidates[0]?.meeting || null;
}

export function getLeaderboard(players, sessions) {
  const board = {};
  players.forEach((p) => {
    board[p.id] = {
      id: p.id,
      name: p.name,
      role: p.role || 'REGULAR',
      tier: p.tier || '',
      totalPoints: 0,
      playCount: 0,
      wins: 0,
      totalRank: 0,
      scoreHistory: [],
    };
  });

  sessions.forEach((session) => {
    session.players.forEach((sp) => {
      if (board[sp.playerId]) {
        board[sp.playerId].totalPoints += parseFloat(sp.points) || 0;
        board[sp.playerId].playCount += 1;
        board[sp.playerId].totalRank += sp.rank;
        if (sp.rank === 1) {
          board[sp.playerId].wins += 1;
        }
        board[sp.playerId].scoreHistory.push(sp.score);
      }
    });
  });

  return Object.values(board).sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }
    if (b.wins !== a.wins) {
      return b.wins - a.wins;
    }
    return b.playCount - a.playCount;
  });
}

export function getPlayerStats(playerId, sessions) {
  return sessions.reduce(
    (acc, sess) => {
      const found = sess.players.find((sp) => sp.playerId === playerId);
      if (found) {
        acc.playCount += 1;
        acc.totalPoints += parseFloat(found.points) || 0;
        if (found.rank === 1) acc.wins += 1;
      }
      return acc;
    },
    { playCount: 0, totalPoints: 0, wins: 0 }
  );
}
