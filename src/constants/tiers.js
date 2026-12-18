export const TIERS = {
  MASTER: {
    key: 'MASTER',
    label: '마스터',
    emojiLabel: '💎 마스터',
    quota: 1,
    badgeColor: 'bg-[#546D31] text-[#FFF4D2] border border-[#E6BA47]',
    cardColor: 'bg-[#ECF2D7] border-[#546D31] text-[#252A1F]',
  },
  GOLD: {
    key: 'GOLD',
    label: '골드',
    emojiLabel: '🥇 골드',
    quota: 2,
    badgeColor: 'bg-[#FFF3CC] text-[#8B6208] border border-[#E6BA47]',
    cardColor: 'bg-[#FFF8DF] border-[#E6BA47] text-[#7C590A]',
  },
  SILVER: {
    key: 'SILVER',
    label: '실버',
    emojiLabel: '🥈 실버',
    quota: 2,
    badgeColor: 'bg-slate-100 text-slate-700 border border-slate-300',
    cardColor: 'bg-slate-50 border-slate-300 text-slate-800',
  },
  BRONZE: {
    key: 'BRONZE',
    label: '브론즈',
    emojiLabel: '🥉 브론즈',
    quota: 2,
    badgeColor: 'bg-[#F7E5D4] text-[#7D4415] border border-[#CFA076]',
    cardColor: 'bg-[#FBF0E6] border-[#CFA076] text-[#7D4415]',
  },
};

export const TIER_ORDER = ['MASTER', 'GOLD', 'SILVER', 'BRONZE'];

export const TIER_OPTIONS = [
  { value: '', label: '미지정 (배정 전)' },
  { value: 'MASTER', label: '💎 마스터 (1위 · 1명)' },
  { value: 'GOLD', label: '🥇 골드 (2~3위 · 2명)' },
  { value: 'SILVER', label: '🥈 실버 (4~5위 · 2명)' },
  { value: 'BRONZE', label: '🥉 브론즈 (6~7위 · 2명)' },
];

export function isTierEligibleRole(role) {
  return role !== 'ASSOCIATE' && role !== 'GUEST';
}
