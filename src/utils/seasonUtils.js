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
