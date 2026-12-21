/**
 * 브라우저 Canvas를 이용해 업로드 이미지를 리사이징 및 WebP/JPEG로 자동 압축합니다.
 * 무료 서버(Vercel 4.5MB 요청 제한) 및 Turso DB 용량 부담을 줄이기 위해 장당 ~250KB 이하로 최적화합니다.
 */

const MAX_DIMENSION = 1200;
const TARGET_DATA_URL_BYTES = 320_000;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지 디코딩에 실패했습니다.'));
    img.src = src;
  });
}

export async function compressImageFile(file) {
  if (!file || !String(file.type || '').startsWith('image/')) {
    throw new Error('이미지 파일만 첨부할 수 있습니다.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const origW = img.naturalWidth || img.width || 800;
  const origH = img.naturalHeight || img.height || 600;
  let scale = Math.min(1, MAX_DIMENSION / Math.max(origW, origH));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      id: `nimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      dataUrl: rawDataUrl,
      sizeKB: Math.round(rawDataUrl.length / 1024),
    };
  }

  const encode = (w, h, mime, quality) => {
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL(mime, quality);
  };

  let w = origW * scale;
  let h = origH * scale;
  const candidates = [
    ['image/webp', 0.8],
    ['image/webp', 0.65],
    ['image/jpeg', 0.72],
    ['image/jpeg', 0.55],
  ];

  let bestUrl = encode(w, h, 'image/jpeg', 0.75);
  for (const [mime, quality] of candidates) {
    const out = encode(w, h, mime, quality);
    if (out.startsWith(`data:${mime}`) && out.length < bestUrl.length) {
      bestUrl = out;
    }
    if (bestUrl.length <= TARGET_DATA_URL_BYTES) break;
  }

  // 여전히 크면 한 번 더 해상도 축소
  if (bestUrl.length > TARGET_DATA_URL_BYTES) {
    w = w * 0.75;
    h = h * 0.75;
    const smaller = encode(w, h, 'image/jpeg', 0.6);
    if (smaller.length < bestUrl.length) {
      bestUrl = smaller;
    }
  }

  return {
    id: `nimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    dataUrl: bestUrl,
    sizeKB: Math.round((bestUrl.length * 0.75) / 1024),
  };
}

export function extractNoticeImageIds(html = '') {
  const ids = new Set();
  const str = String(html || '');
  const regex = /data-image-id=["']([a-zA-Z0-9_-]+)["']/g;
  let match;
  while ((match = regex.exec(str)) !== null) {
    if (match[1]) ids.add(match[1]);
  }
  return Array.from(ids);
}
