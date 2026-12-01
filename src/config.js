const envApiUrl = import.meta.env.VITE_API_URL || '';
const injectedApiUrl =
  typeof window !== 'undefined' && typeof window.__API_URL__ === 'string'
    ? window.__API_URL__
    : '';

const candidateUrl = envApiUrl || injectedApiUrl;

// 구글 앱스 스크립트 웹 앱 URL (환경변수 VITE_API_URL 또는 빌드 치환값이 없으면 로컬 저장소 모드로 동작)
export const API_URL =
  candidateUrl && !candidateUrl.includes('%%API_URL%%') ? candidateUrl.trim() : '';
