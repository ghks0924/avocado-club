import { createClient } from '@libsql/client/http';
import { DEFAULT_GAMES } from '../src/constants/defaultGames.js';
import { formatDate, cleanRemoteTimestamp } from '../src/utils/dateUtils.js';

let cachedClient = null;
let initPromise = null;

function getClient() {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (!url || !authToken) return null;

  if (!cachedClient) {
    cachedClient = createClient({ url, authToken });
  }
  return cachedClient;
}

function getLegacySheetsUrl() {
  const raw =
    process.env.GOOGLE_APPS_SCRIPT_URL ||
    process.env.VITE_API_URL ||
    '';
  const trimmed = raw.trim();
  return trimmed && !trimmed.includes('%%API_URL%%') ? trimmed : '';
}

async function seedFromLegacyOrDefaults(client) {
  const [playersCountRes, gamesCountRes, sessionsCountRes] = await client.batch(
    [
      'SELECT COUNT(*) AS cnt FROM players',
      'SELECT COUNT(*) AS cnt FROM games',
      'SELECT COUNT(*) AS cnt FROM sessions',
    ],
    'read'
  );

  const playerCount = Number(playersCountRes.rows[0]?.cnt || 0);
  const gameCount = Number(gamesCountRes.rows[0]?.cnt || 0);
  const sessionCount = Number(sessionsCountRes.rows[0]?.cnt || 0);

  let migratedFromSheets = false;
  const legacyUrl = getLegacySheetsUrl();

  if (playerCount === 0 && sessionCount === 0 && legacyUrl) {
    try {
      const response = await fetch(legacyUrl, {
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const data = await response.json();
        const stmts = [];

        if (Array.isArray(data.players)) {
          data.players.forEach((p) => {
            if (!p?.id || !p?.name) return;
            stmts.push({
              sql: `INSERT OR IGNORE INTO players (id, name, role, join_date, password)
                    VALUES (?, ?, ?, ?, ?)`,
              args: [
                String(p.id),
                String(p.name),
                String(p.role || (p.isGuest ? 'GUEST' : 'REGULAR')),
                formatDate(p.joinDate) || '',
                String(p.password || '1234'),
              ],
            });
          });
        }

        const gamesToInsert =
          Array.isArray(data.games) && data.games.length > 0
            ? data.games
            : gameCount === 0
            ? DEFAULT_GAMES
            : [];

        gamesToInsert.forEach((g, idx) => {
          if (!g?.id || !g?.name) return;
          stmts.push({
            sql: `INSERT OR IGNORE INTO games
                  (id, name, genre, desc, players_range, best_players, owner, note, sort_order)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              String(g.id),
              String(g.name),
              String(g.genre || '전략'),
              String(g.desc || ''),
              String(g.playersRange || '미지정'),
              String(g.bestPlayers || '미지정'),
              String(g.owner || '동아리'),
              String(g.note || ''),
              idx,
            ],
          });
        });

        if (Array.isArray(data.sessions)) {
          data.sessions.forEach((s) => {
            if (!s?.id) return;
            stmts.push({
              sql: `INSERT OR IGNORE INTO sessions (id, date, game_id, players_json)
                    VALUES (?, ?, ?, ?)`,
              args: [
                String(s.id),
                formatDate(s.date) || '',
                String(s.gameId || ''),
                JSON.stringify(Array.isArray(s.players) ? s.players : []),
              ],
            });
          });
        }

        if (Array.isArray(data.comments)) {
          data.comments.forEach((c) => {
            if (!c?.id) return;
            stmts.push({
              sql: `INSERT OR IGNORE INTO comments (id, date, player_id, text, timestamp)
                    VALUES (?, ?, ?, ?, ?)`,
              args: [
                String(c.id),
                formatDate(c.date) || '',
                String(c.playerId || ''),
                String(c.text || ''),
                cleanRemoteTimestamp(c.timestamp),
              ],
            });
          });
        }

        if (stmts.length > 0) {
          await client.batch(stmts, 'write');
        }
        migratedFromSheets = true;
      }
    } catch {
      // Fall back to default games if legacy sheet fetch fails
    }
  }

  if (!migratedFromSheets && gameCount === 0) {
    const defaultGameStmts = DEFAULT_GAMES.map((g, idx) => ({
      sql: `INSERT OR IGNORE INTO games
            (id, name, genre, desc, players_range, best_players, owner, note, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        g.id,
        g.name,
        g.genre || '전략',
        g.desc || '',
        g.playersRange || '미지정',
        g.bestPlayers || '미지정',
        g.owner || '동아리',
        g.note || '',
        idx,
      ],
    }));
    await client.batch(defaultGameStmts, 'write');
  }
}

async function ensureSchema(client) {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await client.batch(
      [
        `CREATE TABLE IF NOT EXISTS players (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'REGULAR',
          join_date TEXT DEFAULT '',
          password TEXT NOT NULL DEFAULT '1234',
          tier TEXT DEFAULT '',
          created_at INTEGER DEFAULT (unixepoch())
        )`,
        `CREATE TABLE IF NOT EXISTS games (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          genre TEXT DEFAULT '전략',
          desc TEXT DEFAULT '',
          players_range TEXT DEFAULT '미지정',
          best_players TEXT DEFAULT '미지정',
          owner TEXT DEFAULT '동아리',
          note TEXT DEFAULT '',
          sort_order INTEGER DEFAULT 0
        )`,
        `CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          game_id TEXT NOT NULL,
          players_json TEXT NOT NULL,
          is_promotion INTEGER NOT NULL DEFAULT 0,
          promotion_month TEXT DEFAULT '',
          promotion_week INTEGER NOT NULL DEFAULT 0
        )`,
        `CREATE TABLE IF NOT EXISTS comments (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          player_id TEXT NOT NULL,
          text TEXT NOT NULL,
          timestamp TEXT DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS notice_comments (
          id TEXT PRIMARY KEY,
          notice_id TEXT NOT NULL,
          player_id TEXT NOT NULL,
          text TEXT NOT NULL,
          timestamp TEXT DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS app_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS notices (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL DEFAULT 'NOTICE',
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          author_id TEXT DEFAULT '',
          author_name TEXT DEFAULT '',
          is_pinned INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS notice_images (
          id TEXT PRIMARY KEY,
          notice_id TEXT NOT NULL,
          data_url TEXT NOT NULL,
          created_at TEXT DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS next_meeting (
          id TEXT PRIMARY KEY,
          date TEXT DEFAULT '',
          time TEXT DEFAULT '',
          location TEXT DEFAULT '',
          games_note TEXT DEFAULT '',
          memo TEXT DEFAULT '',
          attendees_json TEXT DEFAULT '[]',
          is_promotion INTEGER NOT NULL DEFAULT 0,
          promotion_week INTEGER NOT NULL DEFAULT 0,
          updated_by TEXT DEFAULT '',
          updated_at TEXT DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS meeting_polls (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          options_json TEXT NOT NULL,
          votes_json TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'OPEN',
          created_by TEXT DEFAULT '',
          created_at TEXT DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS notifications (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT DEFAULT '',
          target_tab TEXT NOT NULL,
          target_id TEXT DEFAULT '',
          actor_id TEXT DEFAULT '',
          actor_name TEXT DEFAULT '',
          created_at TEXT NOT NULL
        )`,
      ],
      'write'
    );

    const colsRes = await client.execute('PRAGMA table_info(players)');
    const hasTierCol = colsRes.rows.some((r) => r.name === 'tier');
    if (!hasTierCol) {
      await client.execute("ALTER TABLE players ADD COLUMN tier TEXT DEFAULT ''");
    }

    const nmColsRes = await client.execute('PRAGMA table_info(next_meeting)');
    const nmColNames = new Set(nmColsRes.rows.map((r) => r.name));
    if (!nmColNames.has('attendees_json')) {
      await client.execute(
        "ALTER TABLE next_meeting ADD COLUMN attendees_json TEXT DEFAULT '[]'"
      );
    }
    if (!nmColNames.has('is_promotion')) {
      await client.execute(
        'ALTER TABLE next_meeting ADD COLUMN is_promotion INTEGER NOT NULL DEFAULT 0'
      );
    }
    if (!nmColNames.has('promotion_week')) {
      await client.execute(
        'ALTER TABLE next_meeting ADD COLUMN promotion_week INTEGER NOT NULL DEFAULT 0'
      );
    }

    const sessColsRes = await client.execute('PRAGMA table_info(sessions)');
    const sessColNames = new Set(sessColsRes.rows.map((r) => r.name));
    if (!sessColNames.has('is_promotion')) {
      await client.execute(
        'ALTER TABLE sessions ADD COLUMN is_promotion INTEGER NOT NULL DEFAULT 0'
      );
    }
    if (!sessColNames.has('promotion_month')) {
      await client.execute(
        "ALTER TABLE sessions ADD COLUMN promotion_month TEXT DEFAULT ''"
      );
    }
    if (!sessColNames.has('promotion_week')) {
      await client.execute(
        'ALTER TABLE sessions ADD COLUMN promotion_week INTEGER NOT NULL DEFAULT 0'
      );
    }

    const metaRes = await client.execute({
      sql: 'SELECT value FROM app_meta WHERE key = ?',
      args: ['initialized_v1'],
    });

    if (metaRes.rows.length === 0) {
      await seedFromLegacyOrDefaults(client);
      await client.execute({
        sql: 'INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)',
        args: ['initialized_v1', new Date().toISOString()],
      });
    }
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

function extractNoticeImageIds(html = '') {
  const ids = [];
  const regex = /data-image-id=["']([a-zA-Z0-9_-]+)["']/g;
  let match;
  while ((match = regex.exec(String(html || ''))) !== null) {
    if (match[1] && !ids.includes(match[1])) {
      ids.push(match[1]);
    }
  }
  return ids;
}

function mapNotificationRow(r) {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    message: r.message || '',
    targetTab: r.target_tab,
    targetId: r.target_id || '',
    actorId: r.actor_id || '',
    actorName: r.actor_name || '',
    createdAt: r.created_at || '',
  };
}

function buildNotificationStmt({
  id,
  type,
  title,
  message = '',
  targetTab,
  targetId = '',
  actorId = '',
  actorName = '',
  createdAt,
}) {
  const notifId =
    id || `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const ts = createdAt || new Date().toISOString();
  const notif = {
    id: String(notifId),
    type: String(type),
    title: String(title),
    message: String(message || '').slice(0, 140),
    targetTab: String(targetTab),
    targetId: String(targetId || ''),
    actorId: String(actorId || ''),
    actorName: String(actorName || ''),
    createdAt: String(ts),
  };
  return {
    notif,
    stmt: {
      sql: `INSERT OR REPLACE INTO notifications
            (id, type, title, message, target_tab, target_id, actor_id, actor_name, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        notif.id,
        notif.type,
        notif.title,
        notif.message,
        notif.targetTab,
        notif.targetId,
        notif.actorId,
        notif.actorName,
        notif.createdAt,
      ],
    },
  };
}

function stripHtmlForPreview(html = '') {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function handleGet(client, req, res) {
  let noticeImagesFor = req?.query?.noticeImagesFor || '';
  let notificationsOnly = req?.query?.notificationsOnly || '';
  if ((!noticeImagesFor || !notificationsOnly) && req?.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      if (!noticeImagesFor) {
        noticeImagesFor = parsed.searchParams.get('noticeImagesFor') || '';
      }
      if (!notificationsOnly) {
        notificationsOnly = parsed.searchParams.get('notificationsOnly') || '';
      }
    } catch {
      noticeImagesFor = '';
    }
  }

  if (notificationsOnly) {
    const notifRes = await client.execute(
      'SELECT id, type, title, message, target_tab, target_id, actor_id, actor_name, created_at FROM notifications ORDER BY created_at DESC, rowid DESC LIMIT 30'
    );
    return res.status(200).json({
      success: true,
      notifications: notifRes.rows.map(mapNotificationRow),
    });
  }

  if (noticeImagesFor) {
    const imgRes = await client.execute({
      sql: 'SELECT id, notice_id, data_url FROM notice_images WHERE notice_id = ? ORDER BY rowid ASC',
      args: [String(noticeImagesFor)],
    });
    return res.status(200).json({
      success: true,
      images: imgRes.rows.map((r) => ({
        id: r.id,
        noticeId: r.notice_id,
        dataUrl: r.data_url,
      })),
    });
  }

  const [
    playersRes,
    gamesRes,
    sessionsRes,
    commentsRes,
    noticesRes,
    noticeCommentsRes,
    nextMeetingRes,
    pollRes,
    notificationsRes,
  ] = await client.batch(
    [
      'SELECT id, name, role, join_date, tier FROM players ORDER BY created_at ASC, rowid ASC',
      'SELECT id, name, genre, desc, players_range, best_players, owner, note FROM games ORDER BY sort_order ASC, rowid ASC',
      'SELECT id, date, game_id, players_json, is_promotion, promotion_month, promotion_week FROM sessions ORDER BY date DESC, rowid DESC',
      'SELECT id, date, player_id, text, timestamp FROM comments ORDER BY rowid ASC',
      'SELECT id, category, title, content, author_id, author_name, is_pinned, created_at, updated_at FROM notices ORDER BY is_pinned DESC, created_at DESC, rowid DESC',
      'SELECT id, notice_id, player_id, text, timestamp FROM notice_comments ORDER BY rowid ASC',
      "SELECT date, time, location, games_note, memo, attendees_json, is_promotion, promotion_week, updated_by, updated_at FROM next_meeting WHERE id = 'upcoming'",
      'SELECT id, title, options_json, votes_json, status, created_by, created_at FROM meeting_polls ORDER BY rowid DESC LIMIT 1',
      'SELECT id, type, title, message, target_tab, target_id, actor_id, actor_name, created_at FROM notifications ORDER BY created_at DESC, rowid DESC LIMIT 30',
    ],
    'read'
  );

  const players = playersRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    role: r.role || 'REGULAR',
    joinDate: r.join_date || '',
    tier: r.tier || '',
  }));

  const games = gamesRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    genre: r.genre || '전략',
    desc: r.desc || '',
    playersRange: r.players_range || '미지정',
    bestPlayers: r.best_players || '미지정',
    owner: r.owner || '동아리',
    note: r.note || '',
  }));

  const sessions = sessionsRes.rows.map((r) => {
    let parsedPlayers = [];
    try {
      parsedPlayers = JSON.parse(r.players_json || '[]');
    } catch {
      parsedPlayers = [];
    }
    return {
      id: r.id,
      date: formatDate(r.date),
      gameId: r.game_id,
      players: parsedPlayers,
      isPromotion: Boolean(r.is_promotion),
      promotionMonth: r.promotion_month || '',
      promotionWeek: Number(r.promotion_week || 0),
    };
  });

  const comments = commentsRes.rows.map((r) => ({
    id: r.id,
    date: formatDate(r.date),
    playerId: r.player_id,
    text: r.text,
    timestamp: cleanRemoteTimestamp(r.timestamp),
  }));

  const notices = noticesRes.rows.map((r) => ({
    id: r.id,
    category: r.category || 'NOTICE',
    title: r.title,
    content: r.content,
    authorId: r.author_id || '',
    authorName: r.author_name || '',
    isPinned: Boolean(r.is_pinned),
    createdAt: r.created_at || '',
    updatedAt: r.updated_at || '',
  }));

  const noticeComments = noticeCommentsRes.rows.map((r) => ({
    id: r.id,
    noticeId: r.notice_id,
    playerId: r.player_id,
    text: r.text,
    timestamp: cleanRemoteTimestamp(r.timestamp),
  }));

  const nmRow = nextMeetingRes.rows[0];
  let parsedAttendees = [];
  if (nmRow?.attendees_json) {
    try {
      parsedAttendees = JSON.parse(nmRow.attendees_json);
    } catch {
      parsedAttendees = [];
    }
  }
  const nextMeeting = nmRow
    ? {
        date: nmRow.date || '',
        time: nmRow.time || '',
        location: nmRow.location || '',
        gamesNote: nmRow.games_note || '',
        memo: nmRow.memo || '',
        attendeeIds: Array.isArray(parsedAttendees) ? parsedAttendees : [],
        isPromotion: Boolean(nmRow.is_promotion),
        promotionWeek: Number(nmRow.promotion_week || 0),
        updatedBy: nmRow.updated_by || '',
        updatedAt: nmRow.updated_at || '',
      }
    : null;

  const pollRow = pollRes.rows[0];
  let meetingPoll = null;
  if (pollRow) {
    let parsedOptions = [];
    let parsedVotes = {};
    try {
      parsedOptions = JSON.parse(pollRow.options_json || '[]');
    } catch {
      parsedOptions = [];
    }
    try {
      parsedVotes = JSON.parse(pollRow.votes_json || '{}');
    } catch {
      parsedVotes = {};
    }
    meetingPoll = {
      id: pollRow.id,
      title: pollRow.title,
      options: Array.isArray(parsedOptions) ? parsedOptions : [],
      votes: parsedVotes && typeof parsedVotes === 'object' ? parsedVotes : {},
      status: pollRow.status || 'OPEN',
      createdBy: pollRow.created_by || '',
      createdAt: pollRow.created_at || '',
    };
  }

  const notifications = notificationsRes.rows.map(mapNotificationRow);

  return res.status(200).json({
    mode: 'turso',
    players,
    games,
    sessions,
    comments,
    notices,
    noticeComments,
    nextMeeting,
    meetingPoll,
    notifications,
  });
}

async function handlePost(client, req, res) {
  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  const { action } = body;

  switch (action) {
    case 'VERIFY_LOGIN': {
      const { playerId, password } = body;
      const found = await client.execute({
        sql: 'SELECT id, name, role, password FROM players WHERE id = ?',
        args: [String(playerId || '')],
      });
      if (found.rows.length === 0) {
        return res.status(404).json({ success: false, error: '❌ 존재하지 않는 회원입니다.' });
      }
      const user = found.rows[0];
      const realPassword = String(user.password || '1234');
      if (String(password || '') !== realPassword) {
        return res.status(401).json({ success: false, error: '❌ 비밀번호가 일치하지 않습니다.' });
      }
      return res.status(200).json({
        success: true,
        player: { id: user.id, name: user.name, role: user.role },
      });
    }

    case 'UPDATE_MEMBER_PASSWORD': {
      const { playerId, currentPassword, newPassword } = body;
      if (!playerId || !String(newPassword || '').trim()) {
        return res.status(400).json({ success: false, error: '❌ 올바른 비밀번호를 입력해 주세요.' });
      }
      const found = await client.execute({
        sql: 'SELECT password FROM players WHERE id = ?',
        args: [String(playerId)],
      });
      if (found.rows.length === 0) {
        return res.status(404).json({ success: false, error: '❌ 회원을 찾을 수 없습니다.' });
      }
      if (currentPassword !== undefined) {
        const realPassword = String(found.rows[0].password || '1234');
        if (String(currentPassword) !== realPassword) {
          return res.status(401).json({ success: false, error: '❌ 현재 비밀번호가 올바르지 않습니다.' });
        }
      }
      await client.execute({
        sql: 'UPDATE players SET password = ? WHERE id = ?',
        args: [String(newPassword), String(playerId)],
      });
      return res.status(200).json({ success: true });
    }

    case 'ADD_PLAYER': {
      const p = body.player;
      if (!p?.id || !p?.name) {
        return res.status(400).json({ success: false, error: 'Invalid player payload' });
      }
      await client.execute({
        sql: `INSERT OR REPLACE INTO players (id, name, role, join_date, password, tier)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [
          String(p.id),
          String(p.name),
          String(p.role || 'REGULAR'),
          formatDate(p.joinDate) || '',
          String(p.password || '1234'),
          String(p.tier || ''),
        ],
      });
      return res.status(200).json({ success: true });
    }

    case 'EDIT_PLAYER_ROLE': {
      await client.execute({
        sql: 'UPDATE players SET role = ? WHERE id = ?',
        args: [String(body.role || 'REGULAR'), String(body.playerId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'EDIT_PLAYER_TIER': {
      await client.execute({
        sql: 'UPDATE players SET tier = ? WHERE id = ?',
        args: [String(body.tier || ''), String(body.playerId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'APPLY_SEASON_TIERS': {
      const updates = Array.isArray(body.updates) ? body.updates : [];
      if (updates.length > 0) {
        const stmts = updates.map((item) => ({
          sql: 'UPDATE players SET tier = ? WHERE id = ?',
          args: [String(item.tier || ''), String(item.playerId || '')],
        }));
        await client.batch(stmts, 'write');
      }
      return res.status(200).json({ success: true });
    }

    case 'DELETE_PLAYER': {
      await client.execute({
        sql: 'DELETE FROM players WHERE id = ?',
        args: [String(body.playerId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'ADD_GAME': {
      const g = body.game;
      if (!g?.id || !g?.name) {
        return res.status(400).json({ success: false, error: 'Invalid game payload' });
      }
      const { notif, stmt: notifStmt } = buildNotificationStmt({
        type: 'GAME',
        title: `새 게임 등록: ${g.name}`,
        message: g.genre && g.genre !== '미지정' ? `장르: ${g.genre}` : '보드게임 라이브러리에 추가되었습니다.',
        targetTab: 'games',
        targetId: g.id,
        actorId: body.actorId || '',
        actorName: body.actorName || '',
      });
      await client.batch(
        [
          {
            sql: `INSERT OR REPLACE INTO games
                  (id, name, genre, desc, players_range, best_players, owner, note, sort_order)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE((SELECT MAX(sort_order) + 1 FROM games), 0))`,
            args: [
              String(g.id),
              String(g.name),
              String(g.genre || '전략'),
              String(g.desc || ''),
              String(g.playersRange || '미지정'),
              String(g.bestPlayers || '미지정'),
              String(g.owner || '동아리'),
              String(g.note || ''),
            ],
          },
          notifStmt,
        ],
        'write'
      );
      return res.status(200).json({ success: true, notification: notif });
    }

    case 'UPDATE_GAME': {
      const g = body.game;
      if (!g?.id || !g?.name) {
        return res.status(400).json({ success: false, error: 'Invalid game payload' });
      }
      await client.execute({
        sql: `UPDATE games
              SET name = ?, genre = ?, desc = ?, players_range = ?, best_players = ?, owner = ?, note = ?
              WHERE id = ?`,
        args: [
          String(g.name),
          String(g.genre || '전략'),
          String(g.desc || ''),
          String(g.playersRange || '미지정'),
          String(g.bestPlayers || '미지정'),
          String(g.owner || '동아리'),
          String(g.note || ''),
          String(g.id),
        ],
      });
      return res.status(200).json({ success: true });
    }

    case 'DELETE_GAME': {
      await client.execute({
        sql: 'DELETE FROM games WHERE id = ?',
        args: [String(body.gameId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'ADD_SESSION': {
      const s = body.session;
      if (!s?.id) {
        return res.status(400).json({ success: false, error: 'Invalid session payload' });
      }
      await client.execute({
        sql: `INSERT OR REPLACE INTO sessions
              (id, date, game_id, players_json, is_promotion, promotion_month, promotion_week)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(s.id),
          formatDate(s.date) || '',
          String(s.gameId || ''),
          JSON.stringify(Array.isArray(s.players) ? s.players : []),
          s.isPromotion ? 1 : 0,
          String(s.promotionMonth || ''),
          Number(s.promotionWeek || 0),
        ],
      });
      return res.status(200).json({ success: true });
    }

    case 'DELETE_DAILY_SESSIONS': {
      const cleanDate = formatDate(body.date);
      await client.execute({
        sql: 'DELETE FROM sessions WHERE date = ?',
        args: [cleanDate],
      });
      return res.status(200).json({ success: true });
    }

    case 'ADD_COMMENT': {
      const c = body.comment;
      if (!c?.id) {
        return res.status(400).json({ success: false, error: 'Invalid comment payload' });
      }
      const cleanDate = formatDate(body.date) || '';
      const { notif, stmt: notifStmt } = buildNotificationStmt({
        type: 'MEETING_COMMENT',
        title: `모임 이력 댓글 (${cleanDate})`,
        message: `${body.actorName || '회원'}: ${c.text || ''}`,
        targetTab: 'hof',
        targetId: cleanDate,
        actorId: c.playerId || '',
        actorName: body.actorName || '',
      });
      await client.batch(
        [
          {
            sql: `INSERT OR REPLACE INTO comments (id, date, player_id, text, timestamp)
                  VALUES (?, ?, ?, ?, ?)`,
            args: [
              String(c.id),
              cleanDate,
              String(c.playerId || ''),
              String(c.text || ''),
              cleanRemoteTimestamp(c.timestamp),
            ],
          },
          notifStmt,
        ],
        'write'
      );
      return res.status(200).json({ success: true, notification: notif });
    }

    case 'DELETE_COMMENT': {
      await client.execute({
        sql: 'DELETE FROM comments WHERE id = ?',
        args: [String(body.commentId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'ADD_NOTICE': {
      const n = body.notice;
      if (!n?.id || !n?.title) {
        return res.status(400).json({ success: false, error: 'Invalid notice payload' });
      }
      const images = Array.isArray(body.images) ? body.images : [];
      const referencedIds = new Set(extractNoticeImageIds(n.content || ''));
      const { notif, stmt: notifStmt } = buildNotificationStmt({
        type: 'NOTICE',
        title: `새 게시글: ${n.title}`,
        message: stripHtmlForPreview(n.content) || '게시판에서 내용을 확인해 보세요.',
        targetTab: 'board',
        targetId: n.id,
        actorId: n.authorId || '',
        actorName: n.authorName || '',
      });
      const batch = [
        {
          sql: `INSERT OR REPLACE INTO notices
                (id, category, title, content, author_id, author_name, is_pinned, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            String(n.id),
            String(n.category || 'NOTICE'),
            String(n.title),
            String(n.content || ''),
            String(n.authorId || ''),
            String(n.authorName || ''),
            n.isPinned ? 1 : 0,
            String(n.createdAt || ''),
            String(n.updatedAt || ''),
          ],
        },
        notifStmt,
      ];
      images.forEach((img) => {
        if (
          img?.id &&
          typeof img.dataUrl === 'string' &&
          img.dataUrl.startsWith('data:image/') &&
          (referencedIds.size === 0 || referencedIds.has(String(img.id)))
        ) {
          batch.push({
            sql: `INSERT OR REPLACE INTO notice_images (id, notice_id, data_url, created_at)
                  VALUES (?, ?, ?, ?)`,
            args: [
              String(img.id),
              String(n.id),
              img.dataUrl,
              String(n.createdAt || ''),
            ],
          });
        }
      });
      await client.batch(batch, 'write');
      return res.status(200).json({ success: true, notification: notif });
    }

    case 'UPDATE_NOTICE': {
      const n = body.notice;
      if (!n?.id || !n?.title) {
        return res.status(400).json({ success: false, error: 'Invalid notice payload' });
      }
      const images = Array.isArray(body.images) ? body.images : [];
      const referencedIds = extractNoticeImageIds(n.content || '');
      const existingImgsRes = await client.execute({
        sql: 'SELECT id FROM notice_images WHERE notice_id = ?',
        args: [String(n.id)],
      });
      const keepSet = new Set(referencedIds);
      const batch = [
        {
          sql: `UPDATE notices
                SET category = ?, title = ?, content = ?, is_pinned = ?, updated_at = ?
                WHERE id = ?`,
          args: [
            String(n.category || 'NOTICE'),
            String(n.title),
            String(n.content || ''),
            n.isPinned ? 1 : 0,
            String(n.updatedAt || ''),
            String(n.id),
          ],
        },
      ];

      existingImgsRes.rows.forEach((r) => {
        if (!keepSet.has(String(r.id))) {
          batch.push({
            sql: 'DELETE FROM notice_images WHERE id = ?',
            args: [String(r.id)],
          });
        }
      });

      images.forEach((img) => {
        if (
          img?.id &&
          typeof img.dataUrl === 'string' &&
          img.dataUrl.startsWith('data:image/') &&
          keepSet.has(String(img.id))
        ) {
          batch.push({
            sql: `INSERT OR REPLACE INTO notice_images (id, notice_id, data_url, created_at)
                  VALUES (?, ?, ?, ?)`,
            args: [
              String(img.id),
              String(n.id),
              img.dataUrl,
              String(n.updatedAt || ''),
            ],
          });
        }
      });

      await client.batch(batch, 'write');
      return res.status(200).json({ success: true });
    }

    case 'DELETE_NOTICE': {
      const noticeId = String(body.noticeId || '');
      await client.batch(
        [
          { sql: 'DELETE FROM notices WHERE id = ?', args: [noticeId] },
          { sql: 'DELETE FROM notice_comments WHERE notice_id = ?', args: [noticeId] },
          { sql: 'DELETE FROM notice_images WHERE notice_id = ?', args: [noticeId] },
        ],
        'write'
      );
      return res.status(200).json({ success: true });
    }

    case 'ADD_NOTICE_COMMENT': {
      const c = body.comment;
      if (!c?.id || !body.noticeId) {
        return res.status(400).json({ success: false, error: 'Invalid notice comment payload' });
      }
      const noticeTitleRes = await client.execute({
        sql: 'SELECT title FROM notices WHERE id = ?',
        args: [String(body.noticeId)],
      });
      const noticeTitle = noticeTitleRes.rows[0]?.title || body.noticeTitle || '게시글';
      const { notif, stmt: notifStmt } = buildNotificationStmt({
        type: 'NOTICE_COMMENT',
        title: `게시글 댓글: ${noticeTitle}`,
        message: `${body.actorName || '회원'}: ${c.text || ''}`,
        targetTab: 'board',
        targetId: body.noticeId,
        actorId: c.playerId || '',
        actorName: body.actorName || '',
      });
      await client.batch(
        [
          {
            sql: `INSERT OR REPLACE INTO notice_comments (id, notice_id, player_id, text, timestamp)
                  VALUES (?, ?, ?, ?, ?)`,
            args: [
              String(c.id),
              String(body.noticeId),
              String(c.playerId || ''),
              String(c.text || ''),
              cleanRemoteTimestamp(c.timestamp),
            ],
          },
          notifStmt,
        ],
        'write'
      );
      return res.status(200).json({ success: true, notification: notif });
    }

    case 'DELETE_NOTICE_COMMENT': {
      await client.execute({
        sql: 'DELETE FROM notice_comments WHERE id = ?',
        args: [String(body.commentId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'UPDATE_NEXT_MEETING': {
      const nm = body.nextMeeting || {};
      const attendeesJson = JSON.stringify(
        Array.isArray(nm.attendeeIds) ? nm.attendeeIds : []
      );
      const prevRes = await client.execute(
        "SELECT date FROM next_meeting WHERE id = 'upcoming'"
      );
      const prevDate = formatDate(prevRes.rows[0]?.date || '');
      const nextDate = formatDate(nm.date || '');
      const shouldNotify = Boolean(nextDate && nextDate !== prevDate);

      const batch = [
        {
          sql: `INSERT OR REPLACE INTO next_meeting
                (id, date, time, location, games_note, memo, attendees_json, is_promotion, promotion_week, updated_by, updated_at)
                VALUES ('upcoming', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            nextDate,
            String(nm.time || ''),
            String(nm.location || ''),
            String(nm.gamesNote || ''),
            String(nm.memo || ''),
            attendeesJson,
            nm.isPromotion ? 1 : 0,
            Number(nm.promotionWeek || 0),
            String(nm.updatedBy || ''),
            String(nm.updatedAt || ''),
          ],
        },
      ];

      let notif = null;
      if (shouldNotify) {
        const built = buildNotificationStmt({
          type: 'MEETING',
          title: prevDate
            ? `모임 일정 날짜 변경: ${nextDate}`
            : `새 모임 일정 등록: ${nextDate}`,
          message: [nm.time, nm.location, nm.gamesNote].filter(Boolean).join(' · '),
          targetTab: 'dashboard',
          targetId: 'next-meeting-card',
          actorId: body.actorId || '',
          actorName: body.actorName || nm.updatedBy || '',
        });
        notif = built.notif;
        batch.push(built.stmt);
      }

      await client.batch(batch, 'write');
      return res.status(200).json({ success: true, notification: notif });
    }

    case 'SAVE_MEETING_POLL': {
      const poll = body.poll;
      if (!poll?.id || !poll?.title) {
        return res.status(400).json({ success: false, error: 'Invalid poll payload' });
      }
      const { notif, stmt: notifStmt } = buildNotificationStmt({
        type: 'POLL',
        title: `새 일정 투표: ${poll.title}`,
        message: `후보 ${(Array.isArray(poll.options) ? poll.options.length : 0)}개 · 가능한 날짜에 투표해 주세요.`,
        targetTab: 'dashboard',
        targetId: 'meeting-poll-card',
        actorId: body.actorId || '',
        actorName: body.actorName || poll.createdBy || '',
      });
      await client.batch(
        [
          {
            sql: `INSERT OR REPLACE INTO meeting_polls
                  (id, title, options_json, votes_json, status, created_by, created_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?)`,
            args: [
              String(poll.id),
              String(poll.title),
              JSON.stringify(Array.isArray(poll.options) ? poll.options : []),
              JSON.stringify(poll.votes && typeof poll.votes === 'object' ? poll.votes : {}),
              String(poll.status || 'OPEN'),
              String(poll.createdBy || ''),
              String(poll.createdAt || ''),
            ],
          },
          notifStmt,
        ],
        'write'
      );
      return res.status(200).json({ success: true, notification: notif });
    }

    case 'TOGGLE_POLL_VOTE': {
      const { pollId, optionId, playerId } = body;
      if (!pollId || !optionId || !playerId) {
        return res.status(400).json({ success: false, error: 'Invalid vote payload' });
      }
      const found = await client.execute({
        sql: 'SELECT votes_json, status FROM meeting_polls WHERE id = ?',
        args: [String(pollId)],
      });
      if (found.rows.length === 0) {
        return res.status(404).json({ success: false, error: '투표를 찾을 수 없습니다.' });
      }
      if (found.rows[0].status === 'CLOSED') {
        return res.status(400).json({ success: false, error: '이미 마감된 투표입니다.' });
      }
      let votes = {};
      try {
        votes = JSON.parse(found.rows[0].votes_json || '{}') || {};
      } catch {
        votes = {};
      }
      const currentList = Array.isArray(votes[optionId]) ? votes[optionId] : [];
      const pid = String(playerId);
      const nextList = currentList.includes(pid)
        ? currentList.filter((id) => id !== pid)
        : [...currentList, pid];
      votes[optionId] = nextList;

      await client.execute({
        sql: 'UPDATE meeting_polls SET votes_json = ? WHERE id = ?',
        args: [JSON.stringify(votes), String(pollId)],
      });
      return res.status(200).json({ success: true, votes });
    }

    case 'CLOSE_MEETING_POLL': {
      await client.execute({
        sql: "UPDATE meeting_polls SET status = 'CLOSED' WHERE id = ?",
        args: [String(body.pollId || '')],
      });
      return res.status(200).json({ success: true });
    }

    case 'DELETE_MEETING_POLL': {
      await client.execute({
        sql: 'DELETE FROM meeting_polls WHERE id = ?',
        args: [String(body.pollId || '')],
      });
      return res.status(200).json({ success: true });
    }

    default:
      return res.status(400).json({ success: false, error: `Unknown action: ${action}` });
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const client = getClient();
  if (!client) {
    return res.status(503).json({
      success: false,
      error: 'TURSO_NOT_CONFIGURED',
    });
  }

  try {
    await ensureSchema(client);

    if (req.method === 'GET') {
      return await handleGet(client, req, res);
    }
    if (req.method === 'POST') {
      return await handlePost(client, req, res);
    }

    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal Server Error',
    });
  }
}
