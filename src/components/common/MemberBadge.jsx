import React from 'react';
import { ROLES } from '../../constants/roles';
import { TIERS } from '../../constants/tiers';

/**
 * 회원의 티어가 배정된 경우 티어 정보를, 미배정인 경우 직책/등급 정보를 반환합니다.
 */
export function getMemberDisplayInfo(player) {
  const tierKey = player?.tier;
  if (tierKey && TIERS[tierKey]) {
    const t = TIERS[tierKey];
    return {
      isTier: true,
      label: t.label,
      emojiLabel: t.emojiLabel,
      badgeColor: t.badgeColor,
    };
  }

  const roleMeta = ROLES[player?.role] || ROLES.GUEST;
  return {
    isTier: false,
    label: roleMeta.label,
    emojiLabel: roleMeta.emojiLabel,
    badgeColor: roleMeta.badgeColor,
  };
}

export function MemberBadge({ player, size = 'xs' }) {
  if (!player) return null;
  const info = getMemberDisplayInfo(player);
  const sizeClass =
    size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-[10px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold shrink-0 ${sizeClass} ${info.badgeColor}`}
    >
      {info.emojiLabel}
    </span>
  );
}
