require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const { initDatabase, dbAll, dbGet, dbRun } = require('./database');

// ─── Config ──────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const DASHBOARD_PASSWORD = process.env.DASHBOARD_PASSWORD || 'ctf2026';
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;

// Helper: Calculate exact Discord account creation date from Snowflake ID
function getDiscordCreatedAt(userId) {
  try {
    const timestamp = Number((BigInt(userId) >> 22n) + 1420070400000n);
    return new Date(timestamp).toISOString();
  } catch (e) {
    return null;
  }
}

// ─── Express App ─────────────────────────────────────────
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Auth Middleware ─────────────────────────────────────
function requireAuth(req, res, next) {
  const token = req.cookies.session_token;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const session = dbGet(
    'SELECT * FROM sessions WHERE token = ? AND expires_at > datetime("now")',
    [token]
  );

  if (!session) return res.status(401).json({ error: 'Session expired' });
  next();
}

// ─── Auth Routes ─────────────────────────────────────────
app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (password !== DASHBOARD_PASSWORD) {
    return res.status(401).json({ error: 'Yanlış şifre' });
  }

  dbRun('DELETE FROM sessions WHERE expires_at < datetime("now")');
  const token = uuidv4();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  dbRun('INSERT INTO sessions (token, expires_at) VALUES (?, ?)', [token, expiresAt]);

  res.cookie('session_token', token, {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'strict'
  });
  res.json({ success: true });
});

app.post('/api/logout', (req, res) => {
  const token = req.cookies.session_token;
  if (token) dbRun('DELETE FROM sessions WHERE token = ?', [token]);
  res.clearCookie('session_token');
  res.json({ success: true });
});

app.get('/api/auth/check', requireAuth, (req, res) => {
  res.json({ authenticated: true });
});

// ─── Settings API ────────────────────────────────────────
app.get('/api/settings', requireAuth, (req, res) => {
  try {
    const rows = dbAll('SELECT * FROM settings');
    const settings = {};
    rows.forEach(r => { settings[r.key] = r.value; });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', requireAuth, (req, res) => {
  try {
    const settings = req.body;
    for (const [key, val] of Object.entries(settings)) {
      const exists = dbGet('SELECT key FROM settings WHERE key = ?', [key]);
      if (exists) {
        dbRun('UPDATE settings SET value = ? WHERE key = ?', [String(val), key]);
      } else {
        dbRun('INSERT INTO settings (key, value) VALUES (?, ?)', [key, String(val)]);
      }
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Rules API ───────────────────────────────────────────
app.get('/api/rules', requireAuth, (req, res) => {
  try {
    const rules = dbAll('SELECT * FROM rules ORDER BY created_at DESC');
    res.json(rules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/rules', requireAuth, (req, res) => {
  try {
    const { trigger_text, response_text, match_type, specific_user_id, specific_user_name } = req.body;
    if (!trigger_text || !response_text) {
      return res.status(400).json({ error: 'Trigger ve cevap metni zorunlu' });
    }

    const result = dbRun(
      `INSERT INTO rules (trigger_text, response_text, match_type, specific_user_id, specific_user_name)
       VALUES (?, ?, ?, ?, ?)`,
      [trigger_text.trim(), response_text.trim(), match_type || 'exact',
       specific_user_id || null, specific_user_name || null]
    );

    const rule = dbGet('SELECT * FROM rules WHERE id = ?', [result.lastInsertRowid]);
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/rules/:id', requireAuth, (req, res) => {
  try {
    const { id } = req.params;
    const { trigger_text, response_text, match_type, specific_user_id, specific_user_name, is_active } = req.body;

    const ruleId = parseInt(id);
    if (isNaN(ruleId)) return res.status(400).json({ error: 'Geçersiz ID' });

    const current = dbGet('SELECT * FROM rules WHERE id = ?', [ruleId]);
    if (!current) return res.status(404).json({ error: 'Kural bulunamadı' });

    dbRun(
      `UPDATE rules SET
        trigger_text = ?, response_text = ?, match_type = ?,
        specific_user_id = ?, specific_user_name = ?,
        is_active = ?, updated_at = datetime('now')
      WHERE id = ?`,
      [
        trigger_text || current.trigger_text,
        response_text || current.response_text,
        match_type || current.match_type,
        specific_user_id !== undefined ? (specific_user_id || null) : current.specific_user_id,
        specific_user_name !== undefined ? (specific_user_name || null) : current.specific_user_name,
        is_active !== undefined ? is_active : current.is_active,
        ruleId
      ]
    );

    const rule = dbGet('SELECT * FROM rules WHERE id = ?', [ruleId]);
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulletproof Delete Rule with Direct Sanitized Integer Query
app.delete('/api/rules/:id', requireAuth, (req, res) => {
  try {
    const ruleId = parseInt(req.params.id);
    if (isNaN(ruleId)) return res.status(400).json({ error: 'Geçersiz ID' });

    dbRun(`UPDATE messages SET matched_rule_id = NULL WHERE matched_rule_id = ${ruleId}`);
    dbRun(`DELETE FROM rules WHERE id = ${ruleId}`);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete rule error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Messages API ────────────────────────────────────────
app.get('/api/messages', requireAuth, (req, res) => {
  try {
    const { limit = 100, offset = 0, user_id, search } = req.query;

    let query = `
      SELECT m.*, r.trigger_text as rule_trigger, r.response_text as rule_response
      FROM messages m
      LEFT JOIN rules r ON m.matched_rule_id = r.id
    `;
    const params = [];
    const conditions = [];

    if (user_id) {
      conditions.push('m.discord_user_id = ?');
      params.push(user_id);
    }

    if (search) {
      conditions.push('(m.message_content LIKE ? OR m.discord_username LIKE ? OR m.discord_display_name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    let countQuery = 'SELECT COUNT(*) as count FROM messages m';
    if (conditions.length > 0) countQuery += ' WHERE ' + conditions.join(' AND ');
    const total = dbGet(countQuery, params.slice());

    query += ' ORDER BY m.timestamp DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const messages = dbAll(query, params);
    res.json({ messages, total: total ? total.count : 0 });
  } catch (err) {
    console.error('Messages API error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Leaderboard API ─────────────────────────────────────
app.get('/api/leaderboard', requireAuth, (req, res) => {
  try {
    const topUsers = dbAll(`
      SELECT m.discord_user_id, m.discord_username, m.discord_display_name, m.discord_avatar_url,
             COUNT(DISTINCT m.matched_rule_id) as solve_count,
             MIN(m.timestamp) as first_solve_at,
             MAX(m.timestamp) as last_solve_at
      FROM messages m
      WHERE m.matched_rule_id IS NOT NULL
      GROUP BY m.discord_user_id
      ORDER BY solve_count DESC, last_solve_at ASC
    `);

    const rules = dbAll('SELECT * FROM rules ORDER BY id ASC');
    const ruleLeaderboards = rules.map(rule => {
      const solvers = dbAll(`
        SELECT m.discord_user_id, m.discord_username, m.discord_display_name, m.discord_avatar_url,
               MIN(m.timestamp) as solved_at
        FROM messages m
        WHERE m.matched_rule_id = ?
        GROUP BY m.discord_user_id
        ORDER BY solved_at ASC
      `, [rule.id]);

      return {
        ruleId: rule.id,
        triggerText: rule.trigger_text,
        responseText: rule.response_text,
        matchType: rule.match_type,
        solversCount: solvers.length,
        solvers
      };
    });

    res.json({
      topUsers,
      ruleLeaderboards
    });
  } catch (err) {
    console.error('Leaderboard API error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Rich User Profile API ───────────────────────────────
app.get('/api/users/:id/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    const discordCreatedAt = getDiscordCreatedAt(userId);

    const dbUser = dbGet(`
      SELECT discord_user_id, discord_username, discord_display_name, discord_avatar_url,
             discord_banner_url, discord_accent_color,
             COUNT(*) as message_count,
             COUNT(DISTINCT matched_rule_id) as matched_count,
             MIN(timestamp) as first_seen,
             MAX(timestamp) as last_seen
      FROM messages
      WHERE discord_user_id = ?
      GROUP BY discord_user_id
    `, [userId]);

    if (!dbUser) {
      return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    }

    let discordLive = null;
    if (client.isReady()) {
      try {
        const fetchedUser = await client.users.fetch(userId, { force: true });
        if (fetchedUser) {
          discordLive = {
            id: fetchedUser.id,
            username: fetchedUser.username,
            displayName: fetchedUser.displayName || fetchedUser.globalName || fetchedUser.username,
            avatarUrl: fetchedUser.displayAvatarURL({ dynamic: true, size: 512 }),
            bannerUrl: fetchedUser.bannerURL({ dynamic: true, size: 1024 }),
            accentColor: fetchedUser.hexAccentColor || null,
            createdAt: fetchedUser.createdAt ? fetchedUser.createdAt.toISOString() : null,
          };
        }
      } catch (e) {}
    }

    const messages = dbAll(`
      SELECT m.*, r.trigger_text as rule_trigger
      FROM messages m
      LEFT JOIN rules r ON m.matched_rule_id = r.id
      WHERE m.discord_user_id = ?
      ORDER BY m.timestamp DESC
      LIMIT 100
    `, [userId]);

    res.json({
      id: userId,
      username: (discordLive && discordLive.username) || dbUser.discord_username,
      displayName: (discordLive && discordLive.displayName) || dbUser.discord_display_name || dbUser.discord_username,
      avatarUrl: (discordLive && discordLive.avatarUrl) || dbUser.discord_avatar_url,
      bannerUrl: (discordLive && discordLive.bannerUrl) || dbUser.discord_banner_url || null,
      accentColor: (discordLive && discordLive.accentColor) || dbUser.discord_accent_color || '#5865f2',
      createdAt: (discordLive && discordLive.createdAt) || discordCreatedAt || dbUser.first_seen,
      firstSeen: dbUser.first_seen,
      lastSeen: dbUser.last_seen,
      messageCount: dbUser.message_count,
      matchedCount: dbUser.matched_count || 0,
      messages
    });
  } catch (err) {
    console.error('Profile API error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Stats API ───────────────────────────────────────────
app.get('/api/stats', requireAuth, (req, res) => {
  try {
    const totalMessages = dbGet('SELECT COUNT(*) as count FROM messages').count;
    const totalRules = dbGet('SELECT COUNT(*) as count FROM rules WHERE is_active = 1').count;
    const uniqueUsers = dbGet('SELECT COUNT(DISTINCT discord_user_id) as count FROM messages').count;
    const matchedMessages = dbGet('SELECT COUNT(DISTINCT matched_rule_id) as count FROM messages WHERE matched_rule_id IS NOT NULL').count;

    const recentUsers = dbAll(`
      SELECT discord_user_id, discord_username, discord_display_name, discord_avatar_url,
             COUNT(*) as message_count,
             MAX(timestamp) as last_message
      FROM messages
      GROUP BY discord_user_id
      ORDER BY last_message DESC
      LIMIT 10
    `);

    res.json({
      totalMessages, totalRules, uniqueUsers, matchedMessages,
      unmatchedMessages: totalMessages - matchedMessages,
      recentUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Users API ───────────────────────────────────────────
app.get('/api/users', requireAuth, (req, res) => {
  try {
    const users = dbAll(`
      SELECT m.discord_user_id, m.discord_username, m.discord_display_name, m.discord_avatar_url,
             m.discord_banner_url, m.discord_accent_color,
             COUNT(m.id) as message_count,
             COUNT(DISTINCT m.matched_rule_id) as matched_count,
             MIN(m.timestamp) as first_message,
             MAX(m.timestamp) as last_message
      FROM messages m
      GROUP BY m.discord_user_id
      ORDER BY last_message DESC
    `);
    res.json(users);
  } catch (err) {
    console.error('Users API error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── SPA Fallback ────────────────────────────────────────
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Discord Bot ─────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.Message]
});

client.on('clientReady', () => {
  console.log(`🤖 Bot hazır: ${client.user.tag}`);
  client.user.setActivity('DM ile cevap ver!', { type: 0 });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.channel.isDMBased()) return;

  const content = message.content.trim();
  const userId = message.author.id;

  let username = message.author.username;
  let displayName = message.author.displayName || message.author.globalName || username;
  let avatarUrl = message.author.displayAvatarURL({ dynamic: true, size: 512 });
  let bannerUrl = null;
  let accentColor = '#5865f2';
  let discordCreatedAt = getDiscordCreatedAt(userId);

  try {
    const fullUser = await client.users.fetch(userId, { force: true });
    if (fullUser) {
      bannerUrl = fullUser.bannerURL({ dynamic: true, size: 1024 });
      accentColor = fullUser.hexAccentColor || '#5865f2';
    }
  } catch (e) {}

  // 1. Find matching rule
  let matchedRule = null;

  const userRules = dbAll(
    'SELECT * FROM rules WHERE is_active = 1 AND specific_user_id = ? ORDER BY id ASC',
    [userId]
  );
  for (const rule of userRules) {
    if (matchesRule(content, rule)) { matchedRule = rule; break; }
  }

  if (!matchedRule) {
    const generalRules = dbAll(
      'SELECT * FROM rules WHERE is_active = 1 AND specific_user_id IS NULL ORDER BY id ASC'
    );
    for (const rule of generalRules) {
      if (matchesRule(content, rule)) { matchedRule = rule; break; }
    }
  }

  // 2. Check if user already solved this rule
  let isAlreadySolved = false;
  let currentSolversCount = 0;
  if (matchedRule) {
    const existingSolve = dbGet(
      'SELECT id FROM messages WHERE discord_user_id = ? AND matched_rule_id = ? LIMIT 1',
      [userId, matchedRule.id]
    );
    if (existingSolve) {
      isAlreadySolved = true;
    } else {
      const solverRes = dbGet(
        'SELECT COUNT(DISTINCT discord_user_id) as count FROM messages WHERE matched_rule_id = ?',
        [matchedRule.id]
      );
      currentSolversCount = solverRes ? solverRes.count : 0;
    }
  }

  let botResponse = null;
  let finalMatchedRuleId = null;

  if (matchedRule) {
    if (isAlreadySolved) {
      botResponse = '⚠️ Bu cevabı/flag\'i daha önce zaten gönderdiniz!';
      finalMatchedRuleId = null;
    } else {
      botResponse = matchedRule.response_text;
      finalMatchedRuleId = matchedRule.id;
    }
  }

  // Log message
  dbRun(
    `INSERT INTO messages (discord_user_id, discord_username, discord_display_name, discord_avatar_url, discord_banner_url, discord_accent_color, discord_created_at, message_content, bot_response, matched_rule_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, username, displayName, avatarUrl, bannerUrl, accentColor, discordCreatedAt, content, botResponse, finalMatchedRuleId]
  );

  // Send DM response
  if (botResponse) {
    try { await message.reply(botResponse); }
    catch (err) { console.error('Mesaj gönderilemedi:', err.message); }
  }

  // 3. Send Channel Announcement for 1st, 2nd, or 3rd place solvers
  if (matchedRule && !isAlreadySolved) {
    const solveRank = currentSolversCount + 1; // 1st, 2nd, or 3rd solver
    sendChannelAnnouncement(userId, displayName || username, matchedRule.trigger_text, solveRank);
  }
});

// Announcement helper
async function sendChannelAnnouncement(userId, username, ruleTrigger, rank) {
  try {
    const channelIdRow = dbGet('SELECT value FROM settings WHERE key = "announcement_channel_id"');
    const channelId = channelIdRow ? channelIdRow.value.trim() : '';
    if (!channelId || !client.isReady()) return;

    let isEnabled = false;
    let template = '';

    if (rank === 1) {
      const en = dbGet('SELECT value FROM settings WHERE key = "announce_first_enabled"');
      const msg = dbGet('SELECT value FROM settings WHERE key = "announce_first_msg"');
      isEnabled = en && en.value === '1';
      template = (msg && msg.value) || '🎉 {user}, "{rule}" kuralını 1. olarak çözdü! 🥇';
    } else if (rank === 2) {
      const en = dbGet('SELECT value FROM settings WHERE key = "announce_second_enabled"');
      const msg = dbGet('SELECT value FROM settings WHERE key = "announce_second_msg"');
      isEnabled = en && en.value === '1';
      template = (msg && msg.value) || '🥈 {user}, "{rule}" kuralını 2. olarak çözdü!';
    } else if (rank === 3) {
      const en = dbGet('SELECT value FROM settings WHERE key = "announce_third_enabled"');
      const msg = dbGet('SELECT value FROM settings WHERE key = "announce_third_msg"');
      isEnabled = en && en.value === '1';
      template = (msg && msg.value) || '🥉 {user}, "{rule}" kuralını 3. olarak çözdü!';
    }

    if (!isEnabled || !template) return;

    const formattedMsg = template
      .replace(/{user}/g, `<@${userId}>`)
      .replace(/{username}/g, username)
      .replace(/{rule}/g, ruleTrigger)
      .replace(/{rank}/g, `${rank}.`);

    const channel = await client.channels.fetch(channelId);
    if (channel && channel.isTextBased()) {
      await channel.send(formattedMsg);
    }
  } catch (err) {
    console.error('Duyuru kanalına mesaj atılamadı:', err.message);
  }
}

function matchesRule(content, rule) {
  const trigger = rule.trigger_text;
  switch (rule.match_type) {
    case 'exact': return content.toLowerCase() === trigger.toLowerCase();
    case 'contains': return content.toLowerCase().includes(trigger.toLowerCase());
    case 'startswith': return content.toLowerCase().startsWith(trigger.toLowerCase());
    case 'regex':
      try { return new RegExp(trigger, 'i').test(content); }
      catch { return false; }
    default: return content.toLowerCase() === trigger.toLowerCase();
  }
}

// ─── Start ───────────────────────────────────────────────
async function start() {
  await initDatabase();
  console.log('✅ Veritabanı hazır');

  app.listen(PORT, () => {
    console.log(`🌐 Dashboard: http://localhost:${PORT}`);
  });

  if (DISCORD_TOKEN && DISCORD_TOKEN !== 'your_discord_bot_token_here') {
    client.login(DISCORD_TOKEN).catch(err => {
      console.error('❌ Discord bağlantı hatası:', err.message);
      console.log('⚠️  Dashboard bot olmadan çalışmaya devam ediyor...');
    });
  } else {
    console.log('⚠️  DISCORD_TOKEN ayarlanmadı. Bot başlatılmadı.');
  }
}

start();
