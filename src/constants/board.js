export const BOARD_CATEGORIES = {
  NOTICE: {
    key: 'NOTICE',
    label: '공지사항',
    emojiLabel: '📢 공지사항',
    badgeColor: 'bg-[#FFF3CC] text-[#8B6208] border border-[#E6BA47]',
  },
  RULE: {
    key: 'RULE',
    label: '운영규칙',
    emojiLabel: '📜 운영규칙',
    badgeColor: 'bg-[#ECF2D7] text-[#415624] border border-[#B7C989]',
  },
  GENERAL: {
    key: 'GENERAL',
    label: '자유글',
    emojiLabel: '💬 자유글',
    badgeColor: 'bg-[#E9F0FA] text-[#28538C] border border-[#B0C8E8]',
  },
};

export const BOARD_CATEGORY_OPTIONS = [
  { value: 'NOTICE', label: '📢 공지사항' },
  { value: 'RULE', label: '📜 운영규칙' },
  { value: 'GENERAL', label: '💬 자유글' },
];

export const MEETING_TIME_OPTIONS = ['점심', '저녁'];

export const MEETING_LOCATION_OPTIONS = ['강서타워 5층', '외부'];
