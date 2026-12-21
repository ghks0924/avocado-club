# CLAUDE.md

This file provides guidance to Claude Code (and other AI coding assistants) when working with this repository.

## Project Overview

**아보카도 보드게임 동아리 (Avocado Boardgame Club)** — 사내 보드게임 동호회 운영·랭킹·일정·게시판 관리를 위한 PC 우선 웹 애플리케이션입니다.
- **UI/Theme**: 따뜻한 크림/아이보리 + 올리브 그린 + 머스타드 옐로우 기반의 아보카도 포스터 톤앤매너 (`tailwind.config.js`, `src/index.css`)
- **Language**: 한국어 UI 및 한국어 도메인 용어 사용

## Tech Stack & Hosting

- **Frontend**: React 18 + Vite 5 + Tailwind CSS + `lucide-react`
- **Rich Text / Security**: TipTap v2 (`@tiptap/react`, `@tiptap/starter-kit`, `underline`, `text-style`, `color`, `image`) + `dompurify`
- **Backend / API**: Vercel Serverless Functions (`api/club.js`, `api/recommend.js`)
- **Database**: Turso (`@libsql/client/http`) — 미설정 시 브라우저 `localStorage` fallback
- **Deployment**: GitHub `main` 브랜치(`https://github.com/ghks0924/avocado-club.git`)에 푸시하면 **Vercel**이 자동으로 빌드(`npm run build` -> `dist/`) 및 배포합니다.

## Common Commands

```bash
# 의존성 설치
npm install

# 프론트엔드 로컬 개발 서버 (localStorage fallback 또는 API 프록시)
npm run dev

# Turso DB 연동 포함 풀스택 로컬 실행 (.env.local 필요)
npx vercel dev

# 프로덕션 빌드 검증 (수정 후 반드시 실행)
npm run build

# API 문법 검증
node -c api/club.js
```

### Environment Variables (`.env.local`, Git 미추적)
로컬에서 Turso DB와 연동하려면 Vercel Project Settings의 환경변수를 `.env.local`에 설정합니다.
- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`

## Architecture & Directory Structure

- `api/club.js`: 단일 REST 엔드포인트 (`GET /api/club`, `POST /api/club`). 테이블 스키마 자동 초기화(`ensureSchema`) 및 CRUD 액션 처리
  - 주요 테이블: `players`, `games`, `sessions`, `comments`, `notices`, `notice_comments`, `notice_images`, `next_meeting`, `meeting_polls`, `app_meta`
  - 게시판 이미지 지연 로딩: 초기 `GET /api/club`에서는 `notice_images`를 내려받지 않고, 글 열람/수정 시 `GET /api/club?noticeImagesFor=<noticeId>`로 on-demand 로드
- `src/hooks/useClubData.js`: 전역 동아리 상태, Turso/로컬 동기화, 인증(1년 유지 세션), 모임/승급전/게시판/회원/게임 액션 핸들러 집중 관리
- `src/App.jsx`: 좌측 고정 `Sidebar`, 상단 `TopHeader`, 탭 라우팅(`dashboard`, `board`, `hof`, `record`, `players`, `games`) 및 모달 조립
- `src/views/`:
  - `DashboardView.jsx`: 공지 요약, 다음 모임 일정(`NextMeetingCard`), 모임 일정 투표(`MeetingPollCard`), 가장 최근 모임(오늘 포함 이전 최신 1건), 빠른 실행, 4티어 표
  - `BoardView.jsx`: 공지사항·운영규칙·자유글 게시판, `NoticeRichEditor` 리치 텍스트 + 이미지 첨부, 게시글 댓글
  - `HallOfFameView.jsx`: 통합 `모임 이력` 화면 — 상단 3개 탭(`🏆 승급전 (월 4회 종합)`, `📋 모임 이력` (`HistoryView`), `📊 6개월 시즌 · 전체 누적`)
  - `RecordView.jsx`: 모임 일정과 연동되는 회차별 점수 입력 화면
  - `PlayersView.jsx`: 회원 등록·직책/티어 관리 (`PRESIDENT` 또는 `TREASURER`만 접근 가능)
  - `GamesView.jsx`: 보드게임 라이브러리 테이블 뷰 및 신규 게임 추가
- `src/components/`:
  - `board/NoticeRichEditor.jsx`: 글씨 크기, 굵기, 기울기, 밑줄, 취소선, 글자 색깔, 목록, 인용구, 이미지 파일/`Ctrl+V`/드래그 첨부
  - `common/MemberBadge.jsx`: 티어 우선 표시 뱃지 (`getMemberDisplayInfo`, `<MemberBadge>`)
  - `common/TierBadge.jsx`: 시즌 티어 전용 뱃지
  - `dashboard/NextMeetingCard.jsx`, `MeetingPollCard.jsx`: 다음 모임(점심/저녁, 강서타워 5층/외부, 참석자 선택, 승급전 여부) 및 일정 투표
- `src/utils/`:
  - `seasonUtils.js`: 6개월 시즌 계산, 월 4회 승급전 집계(**4회 중 상위 3개 점수 합산**, 3회 이하일 땐 단순 합산, 제외 주차는 `countedWeeks=false`)
  - `statsUtils.js`: 일자별 모임 집계(`getRecentDailyMeetings`), 오늘 포함 최신 모임 필터(`getLatestMeetingUpToToday`), 전체 리더보드(`getLeaderboard`)
  - `dateUtils.js`: 날짜 포맷 정규화(`formatDate`), 로컬 기준 `getTodayDateString`, `getMeetingDDayInfo`
  - `imageUtils.js`: 브라우저 `Canvas` 기반 자동 리사이즈/WebP·JPEG 압축(`compressImageFile`), 이미지 ID 추출
  - `richTextUtils.js`: `DOMPurify` 정제, DB 저장 전 `src` 제거(`dehydrateNoticeHtml`), 이미지 주입(`hydrateNoticeHtml`), 미리보기 텍스트 추출(`stripHtmlToText`)
- `src/constants/`: `roles.js`, `tiers.js`, `board.js`, `defaultGames.js`, `storageKeys.js`

## Core Domain Rules (Do Not Break)

1. **직책 & 권한 (`src/constants/roles.js`, `useClubData.js`)**
   - 직책: `PRESIDENT`(회장, 최대 1), `TREASURER`(총무, 최대 1), `CHIEF_OF_STAFF`(비서실장, 최대 1), `REGULAR`(정회원), `ASSOCIATE`(준회원), `GUEST`(게스트)
   - `회원 관리` 메뉴는 **회장(`PRESIDENT`)과 총무(`TREASURER`)에게만** 노출 및 접근 허용 (`canManagePlayers`).
   - 비밀번호 변경은 좌측 메뉴가 아니라 **우측 상단 프로필 버튼** 클릭 시 열리는 `ProfileAuthModal` 탭에서만 제공.
   - 로그인(개인 비밀번호 인증) 시 브라우저에서 1년간 유지(`ONE_YEAR_MS`).

2. **회원 목록 정렬 및 이름 옆 뱃지 표시**
   - 일정 등록(`NextMeetingCard`) 및 점수 등록(`RecordView`) 시 회원 목록은 **`sortPlayersByRole` 기준(`회장 → 총무 → 비서실장 → 정회원 → 준회원 → 게스트`, 동직급 가나다순)**으로 정렬합니다.
   - 이름 옆 뱃지/라벨은 `MemberBadge` / `getMemberDisplayInfo`를 사용하며, **티어가 배정된 회원은 티어(`💎 마스터`, `🥇 골드`, `🥈 실버`, `🥉 브론즈`)를 우선 표시**하고 미배정인 경우에만 직책/등급을 표시합니다. (단, 관리자용 `PlayersView`에서는 직책과 티어를 함께 관리하므로 둘 다 표시)

3. **티어 및 승급전 규칙 (`src/constants/tiers.js`, `src/utils/seasonUtils.js`)**
   - 4티어 정원(정회원 7인 기준): **마스터 1명 · 골드 2명 · 실버 2명 · 브론즈 2명** (`준회원`, `게스트`는 티어 산정 제외)
   - 승급전: 월 4회 진행 기준, **4회 참여 시 가장 높은 3개 점수의 합**으로 종합 순위를 계산하고 제외된 1개 주차는 화면에서 옅게 표시합니다.

4. **게시판 이미지 용량 최적화 (`NoticeRichEditor`, `api/club.js`)**
   - Vercel 무료 플랜 요청 바디 제한(4.5MB) 및 Turso 무료 전송량 절감을 위해 **클라이언트에서 자동 압축 후 `notice_images` 테이블에 분리 저장**하며, 글 열람 시에만 지연 로딩합니다. 본문(`notices.content`)에 원본 Base64를 직접 저장하지 않도록 `dehydrateNoticeHtml` 흐름을 유지하세요.

## Workflow Checklist Before Pushing

1. 작업 전 `git pull origin main`으로 최신 코드 동기화
2. 변경 후 `npm run build` 및 필요 시 `node -c api/club.js` 통과 확인
3. `git push origin main` 실행 시 Vercel 자동 배포 진행
