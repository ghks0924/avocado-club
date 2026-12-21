import DOMPurify from 'dompurify';
import { extractNoticeImageIds } from './imageUtils';

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'span',
  'div',
  'h1',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
  'img',
];

const ALLOWED_ATTR = ['style', 'src', 'alt', 'data-image-id', 'class'];

let hooksRegistered = false;
function ensureSanitizerHooks() {
  if (hooksRegistered || typeof window === 'undefined') return;
  hooksRegistered = true;

  DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
    if (data.attrName === 'style') {
      const val = String(data.attrValue || '');
      // CSS url(), expression() 등 외부 요청 및 스크립트 차단
      if (/url\s*\(|expression\s*\(|javascript:/i.test(val)) {
        data.attrValue = '';
      }
    }
    if (data.attrName === 'src') {
      const val = String(data.attrValue || '').trim();
      if (
        val &&
        !val.startsWith('data:image/') &&
        !val.startsWith('https://') &&
        !val.startsWith('http://')
      ) {
        data.attrValue = '';
      }
    }
  });
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function isHtmlString(value = '') {
  return /<\/?[a-z][\s\S]*>/i.test(String(value || ''));
}

/**
 * 일반 텍스트(기존 게시글)를 에디터용 안전한 HTML로 변환합니다.
 */
export function ensureEditableHtml(raw = '') {
  const str = String(raw || '').trim();
  if (!str) return '';
  if (isHtmlString(str)) {
    return sanitizeNoticeHtml(str);
  }
  return str
    .split('\n')
    .map((line) => (line ? `<p>${escapeHtml(line)}</p>` : '<p><br></p>'))
    .join('');
}

export function sanitizeNoticeHtml(html = '') {
  ensureSanitizerHooks();
  return DOMPurify.sanitize(String(html || ''), {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['data-image-id'],
  });
}

/**
 * DB 저장 전 data:image/... Base64 src를 제거하고 data-image-id 속성만 유지해
 * notices.content 용량을 최소한으로 유지합니다.
 */
export function dehydrateNoticeHtml(html = '') {
  const clean = sanitizeNoticeHtml(html);
  if (typeof DOMParser === 'undefined') return clean;

  const doc = new DOMParser().parseFromString(clean, 'text/html');
  doc.querySelectorAll('img').forEach((img) => {
    const imageId = img.getAttribute('data-image-id');
    if (imageId) {
      img.removeAttribute('src');
      img.setAttribute('alt', img.getAttribute('alt') || '첨부 이미지');
    }
  });
  return doc.body.innerHTML;
}

/**
 * 저장된 HTML의 <img data-image-id="...">에 캐시된 dataUrl을 채워 뷰어/에디터에 표시합니다.
 */
export function hydrateNoticeHtml(raw = '', imageMap = {}) {
  const html = ensureEditableHtml(raw);
  if (typeof DOMParser === 'undefined') return html;

  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('img').forEach((img) => {
    const imageId = img.getAttribute('data-image-id');
    if (imageId && imageMap[imageId]) {
      img.setAttribute('src', imageMap[imageId]);
      img.removeAttribute('data-missing');
    } else if (imageId && !img.getAttribute('src')) {
      img.setAttribute('data-missing', 'true');
    }
  });
  return doc.body.innerHTML;
}

/**
 * 목록/대시보드 1줄 미리보기용 순수 텍스트를 추출합니다.
 */
export function stripHtmlToText(raw = '') {
  const str = String(raw || '');
  if (!str) return '';
  const hasImg = /<img\b/i.test(str);
  let text = str;

  if (typeof DOMParser !== 'undefined' && isHtmlString(str)) {
    const doc = new DOMParser().parseFromString(str, 'text/html');
    text = doc.body.textContent || '';
  } else {
    text = str.replace(/<[^>]+>/g, ' ');
  }

  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized && hasImg) return '📷 이미지 첨부 게시글';
  if (hasImg) return `📷 ${normalized}`;
  return normalized;
}

export function hasRichTextContent(html = '') {
  const text = stripHtmlToText(html);
  if (text.length > 0) return true;
  if (extractNoticeImageIds(html).length > 0) return true;
  return /<img\b/i.test(String(html || ''));
}
