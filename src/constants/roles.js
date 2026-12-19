export const ROLES = {
  PRESIDENT: {
    key: 'PRESIDENT',
    label: '회장',
    emojiLabel: '👑 회장',
    badgeColor: 'bg-[#FFF3CC] text-[#8B6208] border border-[#E6BA47]',
  },
  TREASURER: {
    key: 'TREASURER',
    label: '총무',
    emojiLabel: '💼 총무',
    badgeColor: 'bg-[#FFF3CC] text-[#8B6208] border border-[#E6BA47]',
  },
  CHIEF_OF_STAFF: {
    key: 'CHIEF_OF_STAFF',
    label: '비서실장',
    emojiLabel: '📋 비서실장',
    badgeColor: 'bg-[#FFF3CC] text-[#8B6208] border border-[#E6BA47]',
  },
  REGULAR: {
    key: 'REGULAR',
    label: '정회원',
    emojiLabel: '🌳 정회원',
    badgeColor: 'bg-[#ECF2D7] text-[#415624] border border-[#B7C989]',
  },
  ASSOCIATE: {
    key: 'ASSOCIATE',
    label: '준회원',
    emojiLabel: '🌱 준회원',
    badgeColor: 'bg-[#E5F4F0] text-[#1D6356] border border-[#9CD4C8]',
  },
  GUEST: {
    key: 'GUEST',
    label: '게스트',
    emojiLabel: '👤 게스트',
    badgeColor: 'bg-[#E9F0FA] text-[#28538C] border border-[#B0C8E8]',
  },
};

export const ROLE_OPTIONS = [
  { value: 'PRESIDENT', label: '👑 회장 (최대 1명)' },
  { value: 'TREASURER', label: '💼 총무 (최대 1명)' },
  { value: 'CHIEF_OF_STAFF', label: '📋 비서실장 (최대 1명)' },
  { value: 'REGULAR', label: '🌳 정회원' },
  { value: 'ASSOCIATE', label: '🌱 준회원' },
  { value: 'GUEST', label: '👤 게스트' },
];

export const EXECUTIVE_ROLES = ['PRESIDENT', 'TREASURER', 'CHIEF_OF_STAFF'];

export const UNIQUE_ROLE_LABELS = {
  PRESIDENT: '회장',
  TREASURER: '총무',
  CHIEF_OF_STAFF: '비서실장',
};

export function getAuthLevelForRole(role) {
  if (EXECUTIVE_ROLES.includes(role)) return 'ADMIN';
  if (role === 'REGULAR' || role === 'ASSOCIATE') return 'REGULAR';
  return 'GUEST';
}

export const ROLE_SORT_ORDER = {
  PRESIDENT: 0,
  TREASURER: 1,
  CHIEF_OF_STAFF: 2,
  REGULAR: 3,
  ASSOCIATE: 4,
  GUEST: 5,
};

/**
 * 직급 순(회장 → 총무 → 비서실장 → 정회원 → 준회원 → 게스트)으로 회원 목록을 정렬합니다.
 */
export function sortPlayersByRole(players = []) {
  return [...players].sort((a, b) => {
    const orderA = ROLE_SORT_ORDER[a?.role] ?? 99;
    const orderB = ROLE_SORT_ORDER[b?.role] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return (a?.name || '').localeCompare(b?.name || '', 'ko');
  });
}
