// 안전한 날짜 추출 (ISO 시간 문자열 분리 필터)
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const str = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
  if (/^(오전|오후)\s*\d+:\d+/.test(str) || /^\d{1,2}:\d{2}(:\d{2})?\s*(AM|PM)?$/i.test(str)) {
    return '';
  }

  const monthMap = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  const m = str.match(/(\w{3})\s+(\w{3})\s+(\d{1,2})\s+(\d{4})/);
  if (m && monthMap[m[2]] !== undefined) {
    const month = String(monthMap[m[2]] + 1).padStart(2, '0');
    const day = String(m[3]).padStart(2, '0');
    return `${m[4]}-${month}-${day}`;
  }

  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() >= 1900) {
    const y = parsed.getFullYear();
    const mo = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${mo}-${d}`;
  }
  return '';
}

export function cleanRemoteTimestamp(rawTimestamp) {
  let cleanTimestamp = rawTimestamp || '';
  if (cleanTimestamp.includes('1899') || cleanTimestamp.includes('T')) {
    const d = new Date(cleanTimestamp);
    if (!Number.isNaN(d.getTime())) {
      const hours = d.getUTCHours();
      const minutes = String(d.getUTCMinutes()).padStart(2, '0');
      const ampm = hours < 12 ? '오전' : '오후';
      const h = hours % 12 || 12;
      cleanTimestamp = `${ampm} ${h}:${minutes}`;
    }
  }
  return cleanTimestamp;
}
