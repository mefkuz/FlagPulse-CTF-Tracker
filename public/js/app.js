/* ─── FlagPulse CTF Tracker Dashboard App ─── */
(function () {
  const API = '/api';
  let currentPage = 'overview';
  let messagesPage = 0;
  const MSG_LIMIT = 30;

  // ─── i18n Dictionary ──────────────────────
  const i18n = {
    tr: {
      login_subtitle: "Discord Bot Yönetim Paneli",
      login_password_label: "Şifre / Password",
      login_button: "Giriş Yap",
      nav_overview: "Genel Bakış",
      nav_leaderboard: "Lider Tablosu",
      nav_announcements: "Duyuru Ayarları",
      nav_messages: "Mesaj Logları",
      nav_rules: "Otomatik Cevaplar",
      nav_users: "Katılımcı Profilleri",
      logout: "Çıkış Yap",
      page_overview_title: "Genel Bakış",
      page_overview_desc: "CTF bot aktivitesi ve canlı istatistikler",
      recent_users_title: "Son Aktif Katılımcılar (Profil için tıklayın)",
      th_participant: "Katılımcı",
      th_total_msg: "Toplam Mesaj",
      th_last_msg: "Son Mesaj",
      page_leaderboard_title: "🏆 Lider Tablosu",
      page_leaderboard_desc: "En hızlı çözenler ve kural bazlı sıralama",
      podium_title: "🏅 En Çok Flag Çözenler",
      rule_solvers_title: "Kural / Flag Bazlı Çözenler (Sıralama: 1., 2., 3...)",
      page_announcements_title: "📢 Otomatik Duyuru Ayarları",
      page_announcements_desc: "Bir kuralı 1., 2. ve 3. olarak çözenler için Discord kanalına otomatik mesaj atılmasını sağlayın",
      label_channel_id: "Discord Duyuru Kanal ID",
      desc_channel_id: "Botun erişimi ve mesaj gönderme izni olduğu bir kanalın ID'sini girin.",
      label_first_place: "🥇 1. Çözen Duyurusu (First Solver)",
      label_second_place: "🥈 2. Çözen Duyurusu",
      label_third_place: "🥉 3. Çözen Duyurusu",
      active: "Aktif",
      available_vars: "Kullanılabilir Şablon Değişkenleri:",
      var_user: "Kullanıcı etiketleme",
      var_username: "Kullanıcı adı",
      var_rule: "Çözülen kural / flag tetikleyicisi",
      var_rank: "Sıralama numarası (1., 2., 3.)",
      btn_save_settings: "Ayarları Kaydet",
      page_messages_title: "Mesaj Logları",
      page_messages_desc: "Bota gönderilen tüm DM cevapları",
      msg_history: "Mesaj Geçmişi",
      th_user: "Kullanıcı",
      th_message: "Mesaj",
      th_bot_reply: "Bot Cevabı",
      th_status: "Durum",
      th_date: "Tarih",
      page_rules_title: "Otomatik Cevap Kuralları",
      page_rules_desc: "CTF flag ve genel cevap kurallarını buradan yönetin",
      btn_add_rule: "Yeni Kural Ekle",
      empty_rules: "Henüz cevap kuralı yok",
      empty_rules_desc: "Yeni bir otomatik cevap kuralı ekleyin",
      page_users_title: "Katılımcı Profilleri",
      page_users_desc: "Discord profil kartı detayları ile tüm oyuncular",
      empty_users: "Henüz mesaj atan kullanıcı yok",
      empty_users_desc: "Bota DM gönderen katılımcılar burada görünecek",
      modal_add_rule: "Yeni Kural Ekle",
      label_trigger: "Tetikleyici Metin (Örn: flag{...} veya A)",
      label_match_type: "Eşleşme Türü",
      match_exact: "Tam Eşleşme (Exact)",
      match_contains: "İçeriyorsa (Contains)",
      match_startswith: "Başlıyorsa (StartsWith)",
      match_regex: "Regex (Düzenli İfade)",
      label_response: "Botun Vereceği Cevap",
      label_specific_user: "Belirli Kullanıcı ID (Opsiyonel)",
      label_specific_user_name: "Kullanıcı Adı Notu (Opsiyonel)",
      btn_cancel: "İptal",
      btn_save: "Kaydet",
      prof_member_since: "Şu Tarihten Beri Üye:",
      prof_stats: "Çözülen Flag / Cevap:",
      prof_history_title: "GÖNDERDİĞİ CTF CEVAPLARI",
      btn_close: "Kapat",
      // Dynamic strings
      stat_total_msg: "Toplam Cevap / Mesaj",
      stat_solved_flags: "Çözülen Benzersiz Flag",
      stat_participants: "Katılımcı (Kullanıcı)",
      stat_active_rules: "Aktif Otomatik Kural",
      no_participant_msg: "Henüz katılımcı mesajı yok",
      no_solver_msg: "Henüz kural çözen kullanıcı yok",
      no_rule_msg: "Henüz kural yok",
      no_rule_trigger: "Bu kuralı henüz kimse tetiklemedi.",
      msg_not_found: "Mesaj bulunamadı",
      status_matched: "✓ Eşleşti",
      status_unmatched: "Eşleşmedi",
      badge_active: "Aktif",
      badge_inactive: "Pasif",
      match_exact_dyn: "Tam Eşleşme",
      match_contains_dyn: "İçeriyorsa",
      match_startswith_dyn: "Başlıyorsa",
      match_regex_dyn: "Regex",
      private_user: "👤 Özel Kullanıcı",
      no_message_sent: "Henüz mesaj gönderilmedi.",
      rule_no_match: "(Cevap kuralı eşleşmedi)",
      toast_save_success: "Duyuru ayarları başarıyla kaydedildi!",
      toast_rule_active: "Kural aktif edildi",
      toast_rule_inactive: "Kural pasif edildi",
      toast_rule_deleted: "Kural başarıyla silindi",
      toast_rule_updated: "Kural güncellendi",
      toast_rule_added: "Yeni kural eklendi",
      confirm_delete: "Bu kuralı silmek istediğinize emin misiniz?",
      btn_prev: "← Önceki",
      btn_next: "Sonraki →",
      msg_val: "Mesaj",
      flag_val: "Doğru Flag"
    },
    en: {
      login_subtitle: "Discord Bot Management Dashboard",
      login_password_label: "Password",
      login_button: "Login",
      nav_overview: "Overview",
      nav_leaderboard: "Leaderboard",
      nav_announcements: "Announcements",
      nav_messages: "Message Logs",
      nav_rules: "Auto Responses",
      nav_users: "User Profiles",
      logout: "Logout",
      page_overview_title: "Overview",
      page_overview_desc: "CTF bot activity and live statistics",
      recent_users_title: "Recent Active Participants (Click for profile)",
      th_participant: "Participant",
      th_total_msg: "Total Messages",
      th_last_msg: "Last Message",
      page_leaderboard_title: "🏆 Leaderboard",
      page_leaderboard_desc: "Fastest solvers and rule-based rankings",
      podium_title: "🏅 Top Solvers",
      rule_solvers_title: "Rule / Flag Based Solvers (Rank: 1st, 2nd, 3rd...)",
      page_announcements_title: "📢 Auto Announcements",
      page_announcements_desc: "Configure automated Discord channel messages for 1st, 2nd, and 3rd solvers",
      label_channel_id: "Discord Announcement Channel ID",
      desc_channel_id: "Enter the ID of the channel where the bot has send permissions.",
      label_first_place: "🥇 1st Place Announcement",
      label_second_place: "🥈 2nd Place Announcement",
      label_third_place: "🥉 3rd Place Announcement",
      active: "Active",
      available_vars: "Available Template Variables:",
      var_user: "User mention",
      var_username: "Username",
      var_rule: "Rule / flag trigger text",
      var_rank: "Rank number (1., 2., 3.)",
      btn_save_settings: "Save Settings",
      page_messages_title: "Message Logs",
      page_messages_desc: "All DM responses sent to the bot",
      msg_history: "Message History",
      th_user: "User",
      th_message: "Message",
      th_bot_reply: "Bot Reply",
      th_status: "Status",
      th_date: "Date",
      page_rules_title: "Auto Response Rules",
      page_rules_desc: "Manage CTF flags and general response rules here",
      btn_add_rule: "Add New Rule",
      empty_rules: "No response rules yet",
      empty_rules_desc: "Add a new auto-response rule",
      page_users_title: "User Profiles",
      page_users_desc: "All players with Discord profile card details",
      empty_users: "No users have sent a message yet",
      empty_users_desc: "Participants who send a DM to the bot will appear here",
      modal_add_rule: "Add New Rule",
      label_trigger: "Trigger Text (e.g. flag{...} or A)",
      label_match_type: "Match Type",
      match_exact: "Exact Match",
      match_contains: "Contains",
      match_startswith: "Starts With",
      match_regex: "Regex (Regular Expression)",
      label_response: "Bot Response",
      label_specific_user: "Specific User ID (Optional)",
      label_specific_user_name: "Username Note (Optional)",
      btn_cancel: "Cancel",
      btn_save: "Save",
      prof_member_since: "Member Since:",
      prof_stats: "Solved Flags / Answers:",
      prof_history_title: "SENT CTF ANSWERS",
      btn_close: "Close",
      // Dynamic strings
      stat_total_msg: "Total Messages",
      stat_solved_flags: "Unique Solved Flags",
      stat_participants: "Participants",
      stat_active_rules: "Active Rules",
      no_participant_msg: "No participant messages yet",
      no_solver_msg: "No solvers yet",
      no_rule_msg: "No rules yet",
      no_rule_trigger: "No one has triggered this rule yet.",
      msg_not_found: "No messages found",
      status_matched: "✓ Matched",
      status_unmatched: "Unmatched",
      badge_active: "Active",
      badge_inactive: "Inactive",
      match_exact_dyn: "Exact Match",
      match_contains_dyn: "Contains",
      match_startswith_dyn: "Starts With",
      match_regex_dyn: "Regex",
      private_user: "👤 Private User",
      no_message_sent: "No messages sent yet.",
      rule_no_match: "(No rule matched)",
      toast_save_success: "Announcement settings saved successfully!",
      toast_rule_active: "Rule activated",
      toast_rule_inactive: "Rule deactivated",
      toast_rule_deleted: "Rule successfully deleted",
      toast_rule_updated: "Rule updated",
      toast_rule_added: "New rule added",
      confirm_delete: "Are you sure you want to delete this rule?",
      btn_prev: "← Previous",
      btn_next: "Next →",
      msg_val: "Messages",
      flag_val: "Valid Flags"
    }
  };

  let currentLang = localStorage.getItem('lang') || 'tr';

  function t(key) {
    return i18n[currentLang][key] || key;
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (i18n[currentLang][key]) {
        el.textContent = i18n[currentLang][key];
      }
    });
    
    // Update language toggle button text
    const langBtn = document.getElementById('lang-btn');
    if (langBtn) {
      langBtn.innerHTML = currentLang === 'tr' ? '🌐 EN' : '🌐 TR';
    }
    
    // Refresh current dynamic views if needed
    if (document.getElementById('dashboard-page').style.display !== 'none') {
      loadPage(currentPage);
    }
  }

  document.getElementById('lang-btn').addEventListener('click', () => {
    currentLang = currentLang === 'tr' ? 'en' : 'tr';
    localStorage.setItem('lang', currentLang);
    applyTranslations();
  });

  // ─── Helpers ──────────────────────────────
  async function apiFetch(url, opts = {}) {
    try {
      const res = await fetch(API + url, {
        headers: { 'Content-Type': 'application/json' },
        ...opts,
      });
      if (res.status === 401) { showLogin(); throw new Error('Unauthorized'); }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: 'Error' }));
        toast(errData.error || 'Error', 'error');
        throw new Error(errData.error || 'Error');
      }
      return res.json();
    } catch (err) {
      if (err.message !== 'Unauthorized') {
        toast('Server Error: ' + err.message, 'error');
      }
      throw err;
    }
  }

  function toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = msg;
    document.getElementById('toast-container').appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function formatDate(d) {
    if (!d) return '-';
    const dt = new Date(d.endsWith('Z') ? d : d + 'Z');
    return dt.toLocaleString(currentLang === 'tr' ? 'tr-TR' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function formatDiscordDate(d, userId) {
    let dt = null;
    if (d) {
      dt = new Date(d.endsWith('Z') ? d : d + 'Z');
    } else if (userId) {
      try {
        const ts = Number((BigInt(userId) >> 22n) + 1420070400000n);
        dt = new Date(ts);
      } catch (e) {}
    }
    if (!dt || isNaN(dt.getTime())) return '-';
    const monthsTr = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Ekim', 'Kas', 'Ara'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const months = currentLang === 'tr' ? monthsTr : monthsEn;
    return `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  function escapeHtml(text) {
    if (!text) return '';
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
  }

  function truncate(s, n = 80) {
    if (!s) return '';
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function defaultAvatar(userId) {
    try {
      const idx = (BigInt(userId || '0') >> 22n) % 6n;
      return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
    } catch {
      return `https://cdn.discordapp.com/embed/avatars/0.png`;
    }
  }

  // ─── Auth ─────────────────────────────────
  function showLogin() {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('dashboard-page').style.display = 'none';
  }

  function showDashboard() {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('dashboard-page').style.display = 'flex';
    loadPage('overview');
  }

  async function checkAuth() {
    try {
      await apiFetch('/auth/check');
      showDashboard();
    } catch { showLogin(); }
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');
    try {
      const data = await fetch(API + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      }).then(r => r.json());
      if (data.success) {
        errEl.style.display = 'none';
        showDashboard();
      } else {
        errEl.textContent = data.error || 'Giriş başarısız / Login failed';
        errEl.style.display = 'block';
      }
    } catch {
      errEl.textContent = 'Bağlantı hatası / Connection error';
      errEl.style.display = 'block';
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await fetch(API + '/logout', { method: 'POST' });
    showLogin();
  });

  // ─── Navigation ───────────────────────────
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      loadPage(item.dataset.page);
    });
  });

  function loadPage(page) {
    currentPage = page;
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    if (page === 'overview') loadOverview();
    else if (page === 'leaderboard') loadLeaderboard();
    else if (page === 'announcements') loadAnnouncementsSettings();
    else if (page === 'messages') { messagesPage = 0; loadMessages(); }
    else if (page === 'rules') loadRules();
    else if (page === 'users') loadUsers();
  }

  // ─── Overview ─────────────────────────────
  async function loadOverview() {
    try {
      const stats = await apiFetch('/stats');
      document.getElementById('stats-grid').innerHTML = `
        <div class="stat-card">
          <div class="stat-icon purple">💬</div>
          <div class="stat-value">${stats.totalMessages}</div>
          <div class="stat-label">${t('stat_total_msg')}</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">✅</div>
          <div class="stat-value">${stats.matchedMessages}</div>
          <div class="stat-label">${t('stat_solved_flags')}</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon cyan">👥</div>
          <div class="stat-value">${stats.uniqueUsers}</div>
          <div class="stat-label">${t('stat_participants')}</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange">⚙️</div>
          <div class="stat-value">${stats.totalRules}</div>
          <div class="stat-label">${t('stat_active_rules')}</div>
        </div>
      `;

      const tbody = document.getElementById('recent-users-table');
      if (!stats.recentUsers || stats.recentUsers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:40px;">${t('no_participant_msg')}</td></tr>`;
      } else {
        tbody.innerHTML = stats.recentUsers.map(u => `
          <tr>
            <td>
              <div class="user-profile" onclick="window.__openDiscordProfile('${u.discord_user_id}')">
                <img class="user-avatar" src="${escapeHtml(u.discord_avatar_url) || defaultAvatar(u.discord_user_id)}" alt="" onerror="this.src='${defaultAvatar(u.discord_user_id)}'">
                <div class="user-info">
                  <div class="user-name">${escapeHtml(u.discord_display_name || u.discord_username)}</div>
                  <div class="user-id">@${escapeHtml(u.discord_username)}</div>
                </div>
              </div>
            </td>
            <td><span class="badge badge-info">${u.message_count} ${currentLang === 'tr' ? 'mesaj' : 'msgs'}</span></td>
            <td><span class="timestamp">${formatDate(u.last_message)}</span></td>
          </tr>
        `).join('');
      }
    } catch (e) { console.error(e); }
  }

  // ─── Leaderboard ──────────────────────────
  async function loadLeaderboard() {
    try {
      const data = await apiFetch('/leaderboard');

      // 1. Top Solvers Podium
      const podiumEl = document.getElementById('leaderboard-podium');
      if (!data.topUsers || data.topUsers.length === 0) {
        podiumEl.innerHTML = `<div class="empty-state">${t('no_solver_msg')}</div>`;
      } else {
        const top3 = data.topUsers.slice(0, 3);
        const medals = currentLang === 'tr' ? ['🥇 1. Sıra', '🥈 2. Sıra', '🥉 3. Sıra'] : ['🥇 1st Place', '🥈 2nd Place', '🥉 3rd Place'];
        
        podiumEl.innerHTML = top3.map((u, i) => `
          <div class="podium-card rank-${i + 1}" onclick="window.__openDiscordProfile('${u.discord_user_id}')" style="cursor:pointer;">
            <div class="podium-rank-badge">${medals[i] || `#${i + 1}`}</div>
            <img class="podium-avatar" src="${escapeHtml(u.discord_avatar_url) || defaultAvatar(u.discord_user_id)}" alt="" onerror="this.src='${defaultAvatar(u.discord_user_id)}'">
            <div class="podium-name">${escapeHtml(u.discord_display_name || u.discord_username)}</div>
            <div class="podium-handle">@${escapeHtml(u.discord_username)}</div>
            <div class="podium-score">🏆 ${u.solve_count} Flag${currentLang==='en' ? 's' : ''}</div>
          </div>
        `).join('');
      }

      // 2. Per-Rule Solvers list
      const rulesContainer = document.getElementById('rule-leaderboards-container');
      if (!data.ruleLeaderboards || data.ruleLeaderboards.length === 0) {
        rulesContainer.innerHTML = `<div class="empty-state">${t('no_rule_msg')}</div>`;
      } else {
        rulesContainer.innerHTML = data.ruleLeaderboards.map(rl => `
          <div class="rule-leaderboard-card">
            <div class="rule-leaderboard-title">
              <h3>⚙️ ${currentLang==='tr'?'Kural':'Rule'}: "${escapeHtml(rl.triggerText)}"</h3>
              <span class="badge badge-info">${rl.solversCount} ${currentLang==='tr'?'Çözen':'Solvers'}</span>
            </div>
            ${rl.solvers.length === 0 ? `<div style="color:var(--text-muted);font-size:13px;padding:8px 0;">${t('no_rule_trigger')}</div>` : `
              <div class="solvers-list">
                ${rl.solvers.map((s, idx) => `
                  <div class="solver-row" onclick="window.__openDiscordProfile('${s.discord_user_id}')" style="cursor:pointer;">
                    <div class="solver-info">
                      <span class="solver-rank" style="color: ${idx === 0 ? '#f0b232' : idx === 1 ? '#a0a0a0' : idx === 2 ? '#cd7f32' : '#949ba4'}; font-weight: 800;">
                        ${idx + 1}.
                      </span>
                      <img class="user-avatar" style="width:28px;height:28px;" src="${escapeHtml(s.discord_avatar_url) || defaultAvatar(s.discord_user_id)}" alt="" onerror="this.src='${defaultAvatar(s.discord_user_id)}'">
                      <span style="font-weight:600;color:#fff;">${escapeHtml(s.discord_display_name || s.discord_username)}</span>
                      <span style="font-size:12px;color:var(--text-muted);">(@${escapeHtml(s.discord_username)})</span>
                    </div>
                    <span class="timestamp">${formatDate(s.solved_at)}</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        `).join('');
      }
    } catch (e) { console.error(e); }
  }

  // ─── Announcement Settings ─────────────────
  async function loadAnnouncementsSettings() {
    try {
      const settings = await apiFetch('/settings');
      document.getElementById('setting-channel-id').value = settings.announcement_channel_id || '';
      document.getElementById('setting-first-enabled').checked = settings.announce_first_enabled !== '0';
      document.getElementById('setting-first-msg').value = settings.announce_first_msg || '🎉 {user}, "{rule}" kuralını 1. olarak çözdü! 🥇';
      document.getElementById('setting-second-enabled').checked = settings.announce_second_enabled !== '0';
      document.getElementById('setting-second-msg').value = settings.announce_second_msg || '🥈 {user}, "{rule}" kuralını 2. olarak çözdü!';
      document.getElementById('setting-third-enabled').checked = settings.announce_third_enabled !== '0';
      document.getElementById('setting-third-msg').value = settings.announce_third_msg || '🥉 {user}, "{rule}" kuralını 3. olarak çözdü!';
    } catch (e) { console.error(e); }
  }

  document.getElementById('announcement-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      announcement_channel_id: document.getElementById('setting-channel-id').value.trim(),
      announce_first_enabled: document.getElementById('setting-first-enabled').checked ? '1' : '0',
      announce_first_msg: document.getElementById('setting-first-msg').value.trim(),
      announce_second_enabled: document.getElementById('setting-second-enabled').checked ? '1' : '0',
      announce_second_msg: document.getElementById('setting-second-msg').value.trim(),
      announce_third_enabled: document.getElementById('setting-third-enabled').checked ? '1' : '0',
      announce_third_msg: document.getElementById('setting-third-msg').value.trim(),
    };

    try {
      await apiFetch('/settings', { method: 'PUT', body: JSON.stringify(payload) });
      toast(t('toast_save_success'));
    } catch (err) { console.error(err); }
  });

  // ─── Messages ─────────────────────────────
  let searchTimeout;
  document.getElementById('message-search').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => { messagesPage = 0; loadMessages(); }, 400);
  });

  async function loadMessages() {
    try {
      const search = document.getElementById('message-search').value;
      const data = await apiFetch(`/messages?limit=${MSG_LIMIT}&offset=${messagesPage * MSG_LIMIT}&search=${encodeURIComponent(search)}`);
      const tbody = document.getElementById('messages-table');

      if (!data.messages || data.messages.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:40px;">${t('msg_not_found')}</td></tr>`;
      } else {
        tbody.innerHTML = data.messages.map(m => `
          <tr>
            <td>
              <div class="user-profile" onclick="window.__openDiscordProfile('${m.discord_user_id}')">
                <img class="user-avatar" src="${escapeHtml(m.discord_avatar_url) || defaultAvatar(m.discord_user_id)}" alt="" onerror="this.src='${defaultAvatar(m.discord_user_id)}'">
                <div class="user-info">
                  <div class="user-name">${escapeHtml(m.discord_display_name || m.discord_username)}</div>
                  <div class="user-id">@${escapeHtml(m.discord_username)}</div>
                </div>
              </div>
            </td>
            <td class="message-content-cell">${escapeHtml(truncate(m.message_content))}</td>
            <td class="response-cell">${m.bot_response ? escapeHtml(truncate(m.bot_response, 60)) : '<span style="color:var(--text-muted)">—</span>'}</td>
            <td>${m.matched_rule_id ? `<span class="badge badge-success">${t('status_matched')}</span>` : `<span class="badge badge-warning">${t('status_unmatched')}</span>`}</td>
            <td><span class="timestamp">${formatDate(m.timestamp)}</span></td>
          </tr>
        `).join('');
      }

      // Pagination
      const totalPages = Math.ceil((data.total || 0) / MSG_LIMIT);
      const pagDiv = document.getElementById('messages-pagination');
      if (totalPages > 1) {
        let html = '';
        if (messagesPage > 0) html += `<button class="btn btn-secondary btn-sm" onclick="window.__msgPrev()">${t('btn_prev')}</button>`;
        html += `<span style="padding:8px;color:var(--text-muted);font-size:13px;">${messagesPage + 1} / ${totalPages}</span>`;
        if (messagesPage < totalPages - 1) html += `<button class="btn btn-secondary btn-sm" onclick="window.__msgNext()">${t('btn_next')}</button>`;
        pagDiv.innerHTML = html;
      } else {
        pagDiv.innerHTML = '';
      }
    } catch (e) { console.error(e); }
  }

  window.__msgPrev = () => { messagesPage = Math.max(0, messagesPage - 1); loadMessages(); };
  window.__msgNext = () => { messagesPage++; loadMessages(); };

  // ─── Rules ────────────────────────────────
  async function loadRules() {
    try {
      const rules = await apiFetch('/rules');
      const grid = document.getElementById('rules-grid');
      const empty = document.getElementById('rules-empty');

      if (!rules || rules.length === 0) {
        grid.innerHTML = '';
        empty.style.display = 'block';
        return;
      }

      empty.style.display = 'none';
      grid.innerHTML = rules.map(r => `
        <div class="rule-card ${r.is_active ? '' : 'inactive'}">
          <div class="rule-card-header">
            <div class="rule-trigger">"${escapeHtml(truncate(r.trigger_text, 40))}"</div>
            <span class="badge ${r.is_active ? 'badge-success' : 'badge-danger'}">${r.is_active ? t('badge_active') : t('badge_inactive')}</span>
          </div>
          <div class="rule-arrow">↓ Eşleşme: <strong>${r.match_type === 'exact' ? t('match_exact_dyn') : r.match_type === 'contains' ? t('match_contains_dyn') : r.match_type === 'startswith' ? t('match_startswith_dyn') : t('match_regex_dyn')}</strong></div>
          <div class="rule-response">${escapeHtml(truncate(r.response_text, 120))}</div>
          ${r.specific_user_name || r.specific_user_id ? `<div style="margin-top:8px;font-size:12px;color:var(--cyan);">${t('private_user')}: ${escapeHtml(r.specific_user_name || r.specific_user_id)}</div>` : ''}
          <div class="rule-meta">
            <span class="timestamp">${formatDate(r.created_at)}</span>
            <div class="rule-actions">
              <button class="btn btn-secondary btn-sm" title="${r.is_active ? 'Pasif Et' : 'Aktif Et'}" onclick="window.__toggleRule(${r.id}, ${r.is_active ? 0 : 1})">${r.is_active ? '⏸️' : '▶️'}</button>
              <button class="btn btn-secondary btn-sm" title="Düzenle" onclick="window.__editRule(${r.id})">✏️</button>
              <button class="btn btn-danger btn-sm" title="Sil" onclick="window.__deleteRule(${r.id})">🗑️</button>
            </div>
          </div>
        </div>
      `).join('');
    } catch (e) { console.error(e); }
  }

  window.__toggleRule = async (id, active) => {
    try {
      await apiFetch(`/rules/${id}`, { method: 'PUT', body: JSON.stringify({ is_active: active }) });
      toast(active ? t('toast_rule_active') : t('toast_rule_inactive'));
      loadRules();
    } catch (e) { console.error(e); }
  };

  window.__deleteRule = async (id) => {
    try {
      await apiFetch(`/rules/${id}`, { method: 'DELETE' });
      toast(t('toast_rule_deleted'));
      loadRules();
    } catch (e) {
      console.error('Delete rule error:', e);
    }
  };

  window.__editRule = async (id) => {
    try {
      const rules = await apiFetch('/rules');
      const rule = rules.find(r => r.id === id);
      if (!rule) return;
      document.getElementById('rule-modal-title').textContent = t('modal_add_rule');
      document.getElementById('rule-id').value = rule.id;
      document.getElementById('rule-trigger').value = rule.trigger_text;
      document.getElementById('rule-match-type').value = rule.match_type;
      document.getElementById('rule-response').value = rule.response_text;
      document.getElementById('rule-user-id').value = rule.specific_user_id || '';
      document.getElementById('rule-user-name').value = rule.specific_user_name || '';
      document.getElementById('rule-modal').classList.add('active');
    } catch (e) { console.error(e); }
  };

  // Rule Modal Events
  document.getElementById('add-rule-btn').addEventListener('click', () => {
    document.getElementById('rule-modal-title').textContent = t('modal_add_rule');
    document.getElementById('rule-form').reset();
    document.getElementById('rule-id').value = '';
    document.getElementById('rule-modal').classList.add('active');
  });

  document.getElementById('cancel-rule-btn').addEventListener('click', () => {
    document.getElementById('rule-modal').classList.remove('active');
  });

  document.getElementById('rule-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('active');
  });

  document.getElementById('rule-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('rule-id').value;
    const payload = {
      trigger_text: document.getElementById('rule-trigger').value,
      response_text: document.getElementById('rule-response').value,
      match_type: document.getElementById('rule-match-type').value,
      specific_user_id: document.getElementById('rule-user-id').value || null,
      specific_user_name: document.getElementById('rule-user-name').value || null,
    };

    try {
      if (id) {
        await apiFetch(`/rules/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast(t('toast_rule_updated'));
      } else {
        await apiFetch('/rules', { method: 'POST', body: JSON.stringify(payload) });
        toast(t('toast_rule_added'));
      }
      document.getElementById('rule-modal').classList.remove('active');
      loadRules();
    } catch (err) { console.error(err); }
  });

  // ─── Users Page ───────────────────────────
  async function loadUsers() {
    try {
      const users = await apiFetch('/users');
      const grid = document.getElementById('users-grid');
      const empty = document.getElementById('users-empty');

      if (!users || users.length === 0) {
        grid.innerHTML = '';
        empty.style.display = 'block';
        return;
      }

      empty.style.display = 'none';
      grid.innerHTML = users.map(u => {
        const bgBanner = u.discord_banner_url ? `url('${u.discord_banner_url}') center/cover` : (u.discord_accent_color || '#5865f2');
        return `
          <div class="user-card" onclick="window.__openDiscordProfile('${u.discord_user_id}')">
            <div class="user-card-banner" style="background: ${bgBanner}"></div>
            <div class="user-card-body">
              <img class="user-avatar-lg" src="${escapeHtml(u.discord_avatar_url) || defaultAvatar(u.discord_user_id)}" alt="" onerror="this.src='${defaultAvatar(u.discord_user_id)}'">
              <h3>${escapeHtml(u.discord_display_name || u.discord_username)}</h3>
              <div class="user-id-text">@${escapeHtml(u.discord_username)} • ${escapeHtml(u.discord_user_id)}</div>
              <div class="user-stats">
                <div class="user-stat-item">
                  <div class="val">${u.message_count}</div>
                  <div class="lbl">${t('msg_val')}</div>
                </div>
                <div class="user-stat-item">
                  <div class="val" style="color:var(--success);">${u.matched_count || 0}</div>
                  <div class="lbl">${t('flag_val')}</div>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } catch (e) { console.error(e); }
  }

  // ─── AUTHENTIC DISCORD USER PROFILE MODAL ───
  window.__openDiscordProfile = async (userId) => {
    try {
      const prof = await apiFetch(`/users/${userId}/profile`);

      // Set Banner
      const bannerEl = document.getElementById('prof-banner');
      if (prof.bannerUrl) {
        bannerEl.style.background = `url('${prof.bannerUrl}') center/cover`;
      } else {
        bannerEl.style.background = prof.accentColor || '#5865f2';
      }

      // Avatar
      document.getElementById('prof-avatar').src = prof.avatarUrl || defaultAvatar(userId);

      // Identity
      document.getElementById('prof-display-name').textContent = prof.displayName;
      document.getElementById('prof-username').innerHTML = `<span id="prof-handle">@${escapeHtml(prof.username)}</span> • <span id="prof-id">${escapeHtml(prof.id)}</span>`;

      // Real Discord account creation date
      document.getElementById('prof-created-at').textContent = formatDiscordDate(prof.createdAt, userId);
      document.getElementById('prof-msg-stats').textContent = `${prof.messageCount} ${currentLang === 'tr' ? 'Mesaj' : 'Msgs'} (${prof.matchedCount} ${currentLang === 'tr' ? 'Doğru Flag' : 'Matched Flags'})`;

      // Render Messages
      const msgList = document.getElementById('prof-msg-list');
      if (!prof.messages || prof.messages.length === 0) {
        msgList.innerHTML = `<div style="color:var(--text-muted);font-size:12px;">${t('no_message_sent')}</div>`;
      } else {
        msgList.innerHTML = prof.messages.map(m => `
          <div class="discord-msg-card">
            <div class="msg-prompt">💬 ${escapeHtml(m.message_content)}</div>
            ${m.bot_response ? `<div class="msg-reply">🤖 Bot: ${escapeHtml(m.bot_response)}</div>` : `<div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${t('rule_no_match')}</div>`}
            <div class="msg-date">${formatDate(m.timestamp)}</div>
          </div>
        `).join('');
      }

      // Open Modal
      document.getElementById('discord-profile-modal-overlay').classList.add('active');
    } catch (e) { console.error('Profile open error:', e); }
  };

  // Close profile modal
  document.getElementById('close-discord-profile-btn').addEventListener('click', () => {
    document.getElementById('discord-profile-modal-overlay').classList.remove('active');
  });

  document.getElementById('discord-profile-modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('active');
  });

  // ─── Init ─────────────────────────────────
  applyTranslations(); // Set initial language state
  checkAuth();
})();
