import React from 'react';
import { TIERS } from '../../constants/tiers';

export function TierBadge({ tier, size = 'xs', showEmpty = false }) {
  const meta = tier ? TIERS[tier] : null;
  if (!meta) {
    if (!showEmpty) return null;
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-avocado-paper text-avocado-muted border border-avocado-sage">
        미배정
      </span>
    );
  }

  const sizeClass =
    size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-[10px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-extrabold shrink-0 ${sizeClass} ${meta.badgeColor}`}
    >
      {meta.emojiLabel}
    </span>
  );
}
