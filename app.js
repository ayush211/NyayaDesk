const THEMES = {
      teal: { header: '#0b2e3a', sidebar: '#0f3846', from: '#0b2e3a', via: '#114657', to: '#175b70', accent: '#d96b43', navActive: '#0f766e', bg: '#f4f7f9' },
      indigo: { header: '#1e1b4b', sidebar: '#26235c', from: '#1e1b4b', via: '#312e81', to: '#3730a3', accent: '#d97706', navActive: '#4338ca', bg: '#f5f6fb' },
      emerald: { header: '#064e3b', sidebar: '#065f46', from: '#064e3b', via: '#047857', to: '#0f766e', accent: '#e11d48', navActive: '#059669', bg: '#f2f8f5' },
      charcoal: { header: '#18181b', sidebar: '#27272a', from: '#18181b', via: '#27272a', to: '#3f3f46', accent: '#dc2626', navActive: '#b91c1c', bg: '#f6f6f7' }
    };

    function applyTheme(themeId) {
      const t = THEMES[themeId] || THEMES.teal;
      const root = document.documentElement.style;
      root.setProperty('--nd-header', t.header);
      root.setProperty('--nd-sidebar', t.sidebar);
      root.setProperty('--nd-hero-from', t.from);
      root.setProperty('--nd-hero-via', t.via);
      root.setProperty('--nd-hero-to', t.to);
      root.setProperty('--nd-accent', t.accent);
      root.setProperty('--nd-nav-active', t.navActive);
      root.setProperty('--nd-bg', t.bg);
    }


    const ADMIN_KEY = 'nyayadesk_admin_config_v1';
    const DEFAULT_CATEGORIES = ['RTI', 'Consumer', 'Govt Services', 'Banking/UPI'];

    function loadAdminConfig() {
      try {
        const raw = localStorage.getItem(ADMIN_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { categories: [...DEFAULT_CATEGORIES], customConcerns: {}, customTemplates: {} };
    }

    function saveAdminConfig(cfg) {
      try { localStorage.setItem(ADMIN_KEY, JSON.stringify(cfg)); } catch (e) {}
    }

    function applyAdminOverrides() {
      const cfg = loadAdminConfig();
      Object.entries(cfg.customConcerns || {}).forEach(([id, c]) => {
        CONCERN_MAP[id] = c;
      });
      const concernOpts = Object.entries(CONCERN_MAP).map(([id, c]) => ({ id, label: c.label, jurisdiction: c.jurisdiction }));
      SITUATIONS.forEach((s) => {
        if (s.hasConcernMapper) s.concernOptions = concernOpts;
      });
      Object.entries(cfg.customTemplates || {}).forEach(([id, tpl]) => {
        const idx = SITUATIONS.findIndex((s) => s.id === id);
        const builtObj = buildSituationFromAdmin(tpl);
        if (idx >= 0) {
          SITUATIONS[idx] = { ...SITUATIONS[idx], ...builtObj, isAdminEdited: true };
        } else {
          SITUATIONS.push(builtObj);
        }
      });
    }

    function buildSituationFromAdmin(tpl) {
      const stepsArr = Array.isArray(tpl.steps) ? tpl.steps : String(tpl.steps || '').split('\n').map((x) => x.trim()).filter(Boolean);
      return {
        id: tpl.id,
        category: tpl.category,
        title: tpl.title,
        summary: tpl.summary,
        authority: tpl.authority,
        portalName: tpl.portalName,
        portalUrl: tpl.portalUrl,
        fee: tpl.fee,
        deadline: tpl.deadline,
        triggerDays: Number(tpl.triggerDays) || 30,
        escalationRule: tpl.escalationRule,
        steps: stepsArr,
        customBody: tpl.body,
        questions: [
          { key: 'name', label: 'Your Full Name', type: 'text', required: true },
          { key: 'address', label: 'Address & Phone/Email', type: 'text', required: true },
          { key: 'refNo', label: 'Reference / Order / File Number', type: 'text', required: true },
          { key: 'appliedDate', label: 'Incident / Application Date', type: 'date', required: true },
          { key: 'amount', label: 'Disputed Amount (if any)', type: 'text', required: false }
        ],
        demo: {
          name: 'Rohan Mehta',
          address: 'Sector F, Lucknow 226021 | +91-9876543210',
          refNo: 'REF-2026-1042',
          appliedDate: '2026-11-01',
          amount: '₹5,000'
        },
        resolveRouting: () => ({
          authority: tpl.authority,
          portalName: tpl.portalName,
          portalUrl: tpl.portalUrl,
          fee: tpl.fee,
          jurisdiction: tpl.category,
          steps: stepsArr.map((st) => st.replace(/\{\{authority\}\}/g, tpl.authority))
        }),
        buildDraft: (a) => {
          const vars = {
            name: a.name || '',
            address: a.address || '',
            refNo: a.refNo || '',
            appliedDate: formatDateReadable(a.appliedDate),
            daysElapsed: String(computeDaysSince(a.appliedDate)),
            amount: a.amount || 'N/A',
            authority: tpl.authority,
            today: formatToday()
          };
          return String(tpl.body || '').replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] !== undefined ? vars[k] : '');
        }
      };
    }

    applyAdminOverrides();

    const STORAGE_KEY = 'nyayadesk_tracker_v2';
    const ACCOUNT_KEY = 'nyayadesk_account_v1';
    const USERS_KEY = 'nyayadesk_users_v1';
    const SESSION_KEY = 'nyayadesk_session_v1';

    function hashPassword(pw) {
      let h = 0;
      const s = String(pw || '');
      for (let i = 0; i < s.length; i++) {
        h = ((h << 5) - h) + s.charCodeAt(i);
        h |= 0;
      }
      return 'nd_' + Math.abs(h).toString(36);
    }

    const DEFAULT_USERS = [
      {
        name: 'Rohan Mehta',
        email: 'rohan.mehta@example.in',
        phone: '+91 98390 11223',
        address: 'Gomti Nagar, Lucknow, Uttar Pradesh',
        role: 'Citizen',
        passwordHash: hashPassword('Citizen@123'),
        createdAt: '2026-01-15'
      },
      {
        name: 'Admin Desk',
        email: 'admin@nyayadesk.in',
        phone: '+91 94150 99887',
        address: 'NyayaDesk Operations, Lucknow',
        role: 'Administrator',
        passwordHash: hashPassword('Admin@123'),
        createdAt: '2026-01-15'
      }
    ];

    function loadUsers() {
      try {
        const raw = localStorage.getItem(USERS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) return parsed;
        }
      } catch (e) {}
      try { localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS)); } catch (e) {}
      return DEFAULT_USERS.map((u) => ({ ...u }));
    }

    function saveUsers(users) {
      try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (e) {}
    }

    function loadSessionEmail() {
      try { return localStorage.getItem(SESSION_KEY) || ''; } catch (e) { return ''; }
    }

    function saveSessionEmail(email) {
      try {
        if (email) localStorage.setItem(SESSION_KEY, email);
        else localStorage.removeItem(SESSION_KEY);
      } catch (e) {}
    }

    function daysAgoISO(n) {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return d.toISOString().slice(0, 10);
    }

    function loadAccount() {
      const sessEmail = loadSessionEmail();
      if (sessEmail) {
        const users = loadUsers();
        const found = users.find((u) => u.email.toLowerCase() === sessEmail.toLowerCase());
        if (found) {
          let prefs = { tone: 'Formal Legal', theme: 'teal' };
          try {
            const raw = localStorage.getItem(ACCOUNT_KEY);
            if (raw) {
              const p = JSON.parse(raw);
              prefs = { tone: p.tone || 'Formal Legal', theme: p.theme || 'teal' };
            }
          } catch (e) {}
          return {
            name: found.name,
            email: found.email,
            phone: found.phone || '',
            role: found.role || 'Citizen',
            address: found.address || '',
            isAuthenticated: true,
            ...prefs
          };
        }
      }
      try {
        const raw = localStorage.getItem(ACCOUNT_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { name: 'Guest Citizen', email: '', phone: '', role: 'Guest Session', address: 'Lucknow, Uttar Pradesh', isAuthenticated: false, tone: 'Formal Legal', theme: 'teal' };
    }

    function saveAccount(acc) {
      try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acc)); } catch (e) {}
    }

    function loadTracker() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      return [
        {
          id: 'sample-1',
          situationId: 'rti-smart',
          title: 'RTI to RPO — Passport File Movement (Sample)',
          authority: 'CPIO, Regional Passport Office (MEA)',
          portalUrl: 'https://rtionline.gov.in/',
          filingDate: daysAgoISO(32),
          refNumber: 'MEAPD/R/E/26/00412',
          status: 'Awaiting Reply',
          triggerDays: 30,
          escalationText: 'No reply in 30 days → File First Appeal u/s 19(1)'
        },
        {
          id: 'sample-2',
          situationId: 'consumer-refund',
          title: 'Stage 1 Notice — Refund #ORD-7712 (Sample)',
          authority: 'Grievance Officer',
          portalUrl: 'https://e-jagriti.gov.in/',
          filingDate: daysAgoISO(9),
          refNumber: 'TK-4410',
          status: 'Filed',
          triggerDays: 15,
          escalationText: '15-day notice window → Escalate to NCH (1915) or e-Jagriti'
        }
      ];
    }

    function saveTracker(list) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) {}
    }

    const state = {
      view: 'home',
      step: 1,
      category: 'All',
      search: '',
      selectedId: SITUATIONS[0].id,
      answers: {},
      timingEligible: 'yes',
      tracker: loadTracker(),
      account: loadAccount(),
      accountModalMode: 'profile',
      adminTab: 'templates'
    };

    function showToast(msg) {
      const el = document.getElementById('toast');
      document.getElementById('toast-msg').textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.add('hidden'), 2800);
    }

    function getSelectedSituation() {
      return SITUATIONS.find((s) => s.id === state.selectedId) || SITUATIONS[0];
    }

    function getResolvedRouting(sit, ans) {
      if (sit.resolveRouting) return sit.resolveRouting(ans);
      return {
        authority: sit.authority,
        portalName: sit.portalName,
        portalUrl: sit.portalUrl,
        fee: sit.fee,
        steps: sit.steps,
        jurisdiction: sit.category
      };
    }

    function renderAccountUI() {
      const a = state.account;
      const initials = (a.name || 'GC').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      document.getElementById('account-avatar').textContent = initials || 'ND';
      document.getElementById('account-name').textContent = a.name || 'Guest Citizen';
      document.getElementById('account-role').textContent = a.isAuthenticated ? `${a.role || 'Citizen'} · Signed In` : (a.role || 'Guest Session');
      document.getElementById('menu-account-name').textContent = a.name || 'Guest Citizen';
      document.getElementById('menu-account-city').textContent = a.email || a.address || 'Not signed in';
      document.getElementById('active-tone-pill').textContent = `Tone: ${a.tone || 'Formal Legal'}`;

      const topAuthBtn = document.getElementById('top-auth-btn');
      const topUserWrap = document.getElementById('top-user-wrap');
      const topUserLabel = document.getElementById('top-user-label');
      const switchLabel = document.getElementById('acct-switch-label');
      if (a.isAuthenticated) {
        if (topAuthBtn) topAuthBtn.classList.add('hidden');
        if (topUserWrap) topUserWrap.classList.remove('hidden');
        if (topUserLabel) topUserLabel.textContent = `${a.name} (${a.role || 'Citizen'})`;
        if (switchLabel) switchLabel.textContent = 'Switch Account';
      } else {
        if (topAuthBtn) topAuthBtn.classList.remove('hidden');
        if (topUserWrap) topUserWrap.classList.add('hidden');
        if (switchLabel) switchLabel.textContent = 'Sign In / Create Account';
      }
      applyTheme(a.theme || 'teal');
    }

    function renderStepper() {
      const steps = [
        { num: 1, label: 'Pick Situation' },
        { num: 2, label: 'Eligibility & Facts' },
        { num: 3, label: 'Authority & Draft' }
      ];
      const bar = document.getElementById('stepper-bar');
      bar.innerHTML = steps.map((s) => {
        const active = state.step === s.num;
        const done = state.step > s.num;
        const cls = active
          ? 'bg-[#0b2e3a] text-white border-[#0b2e3a]'
          : done
            ? 'bg-teal-50 text-teal-900 border-teal-200'
            : 'bg-slate-50 text-slate-500 border-slate-200';
        return `
          <button type="button" data-step="${s.num}" class="step-btn flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition ${cls}">
            <span class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${active ? 'bg-[#d96b43] text-white' : done ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-600'}">
              ${done ? '✓' : s.num}
            </span>
            <span class="text-xs sm:text-sm font-semibold truncate">${s.label}</span>
          </button>
        `;
      }).join('');

      bar.querySelectorAll('.step-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = Number(btn.dataset.step);
          if (target <= state.step) {
            state.step = target;
        
    function renderAdmin() {
      const cfg = loadAdminConfig();
      const cats = cfg.categories || DEFAULT_CATEGORIES;

      // Tab buttons & panels
      document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
        const active = btn.dataset.adminTab === state.adminTab;
        btn.className = `admin-tab-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${active ? 'bg-[#0b2e3a] text-white' : 'text-slate-600 hover:bg-slate-100'}`;
      });
      ['templates', 'authorities', 'categories'].forEach((t) => {
        document.getElementById(`admin-panel-${t}`).classList.toggle('hidden', state.adminTab !== t);
      });

      // Category dropdown inside template form
      const catSel = document.getElementById('adm-tpl-cat');
      const curCat = catSel.value;
      catSel.innerHTML = cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
      if (curCat && cats.includes(curCat)) catSel.value = curCat;

      // 1. Templates list
      document.getElementById('admin-templates-list').innerHTML = SITUATIONS.map((s) => `
        <div class="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">${escapeHtml(s.category)}</span>
            <p class="text-xs font-bold text-slate-900 truncate mt-1">${escapeHtml(s.title)}</p>
          </div>
          <button type="button" data-edit-tpl="${s.id}" class="adm-edit-tpl-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-800 shrink-0">Edit</button>
        </div>
      `).join('');

      document.querySelectorAll('.adm-edit-tpl-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const s = SITUATIONS.find((x) => x.id === btn.dataset.editTpl);
          if (!s) return;
          document.getElementById('adm-tpl-id').value = s.id;
          document.getElementById('adm-tpl-title').value = s.title;
          document.getElementById('adm-tpl-cat').value = s.category;
          document.getElementById('adm-tpl-summary').value = s.summary;
          document.getElementById('adm-tpl-auth').value = s.authority;
          document.getElementById('adm-tpl-portal').value = s.portalName;
          document.getElementById('adm-tpl-url').value = s.portalUrl;
          document.getElementById('adm-tpl-fee').value = s.fee;
          document.getElementById('adm-tpl-days').value = s.triggerDays;
          document.getElementById('adm-tpl-deadline').value = s.deadline;
          document.getElementById('adm-tpl-escalation').value = s.escalationRule;
          document.getElementById('adm-tpl-steps').value = (s.steps || []).join('\n');
          document.getElementById('adm-tpl-body').value = s.customBody || `FORMAL APPLICATION / NOTICE\nDate: {{today}}\n\nTo,\n{{authority}}\n\nFrom:\n{{name}}\n{{address}}\n\nSubject: Reference {{refNo}} (Submitted {{appliedDate}}, {{daysElapsed}} days ago)\n\nSir/Madam,\n\nI submit this request regarding {{refNo}} (Amount: {{amount}}). Kindly take necessary action within the statutory period.\n\nSincerely,\n{{name}}`;
          showToast('Loaded template for editing');
        });
      });

      // 2. Authorities list
      document.getElementById('admin-authorities-list').innerHTML = Object.entries(CONCERN_MAP).map(([id, c]) => `
        <div class="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${escapeHtml(c.jurisdiction)}</span>
            <p class="text-xs font-bold text-slate-900 truncate mt-1">${escapeHtml(c.label)}</p>
            <p class="text-[11px] text-slate-500 truncate">${escapeHtml(c.authority)}</p>
          </div>
          <button type="button" data-edit-auth="${id}" class="adm-edit-auth-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-800 shrink-0">Edit</button>
        </div>
      `).join('');

      document.querySelectorAll('.adm-edit-auth-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.editAuth;
          const c = CONCERN_MAP[id];
          if (!c) return;
          document.getElementById('adm-auth-id').value = id;
          document.getElementById('adm-auth-label').value = c.label;
          document.getElementById('adm-auth-jur').value = c.jurisdiction;
          document.getElementById('adm-auth-pio').value = c.authority;
          document.getElementById('adm-auth-portal').value = c.portalName;
          document.getElementById('adm-auth-url').value = c.portalUrl;
          document.getElementById('adm-auth-path').value = c.ministryPath || '';
          document.getElementById('adm-auth-ipo').value = c.ipoPayableTo || '';
          showToast('Loaded authority rule');
        });
      });

      // 3. Categories list
      document.getElementById('admin-categories-list').innerHTML = cats.map((c) => `
        <div class="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
          <span class="text-xs font-bold text-slate-800">${escapeHtml(c)}</span>
          ${DEFAULT_CATEGORIES.includes(c)
            ? '<span class="text-[10px] text-slate-400">Built-in</span>'
            : `<button type="button" data-del-cat="${escapeHtml(c)}" class="adm-del-cat-btn text-xs font-semibold text-rose-600 hover:underline">Remove</button>`
          }
        </div>
      `).join('');

      document.querySelectorAll('.adm-del-cat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.delCat;
          const nextCfg = loadAdminConfig();
          nextCfg.categories = (nextCfg.categories || DEFAULT_CATEGORIES).filter((x) => x !== target);
          saveAdminConfig(nextCfg);
          renderAdmin();
          showToast(`Removed category "${target}"`);
        });
      });
    }

    document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminTab = btn.dataset.adminTab;
        renderAdmin();
      });
    });

    document.getElementById('admin-new-tpl-btn').addEventListener('click', () => {
      document.getElementById('admin-tpl-form').reset();
      document.getElementById('adm-tpl-id').value = '';
      document.getElementById('adm-tpl-days').value = 30;
      document.getElementById('adm-tpl-url').value = 'https://pgportal.gov.in/';
      showToast('Ready to create new template');
    });

    document.getElementById('admin-tpl-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('adm-tpl-id').value || ('custom-tpl-' + Date.now());
      const tpl = {
        id,
        title: document.getElementById('adm-tpl-title').value.trim(),
        category: document.getElementById('adm-tpl-cat').value,
        summary: document.getElementById('adm-tpl-summary').value.trim(),
        authority: document.getElementById('adm-tpl-auth').value.trim(),
        portalName: document.getElementById('adm-tpl-portal').value.trim(),
        portalUrl: document.getElementById('adm-tpl-url').value.trim(),
        fee: document.getElementById('adm-tpl-fee').value.trim(),
        triggerDays: Number(document.getElementById('adm-tpl-days').value) || 30,
        deadline: document.getElementById('adm-tpl-deadline').value.trim(),
        escalationRule: document.getElementById('adm-tpl-escalation').value.trim(),
        steps: document.getElementById('adm-tpl-steps').value.split('\n').map((x) => x.trim()).filter(Boolean),
        body: document.getElementById('adm-tpl-body').value
      };
      const cfg = loadAdminConfig();
      if (!cfg.customTemplates) cfg.customTemplates = {};
      cfg.customTemplates[id] = tpl;
      saveAdminConfig(cfg);
      applyAdminOverrides();
      renderAdmin();
      showToast('Template & rules saved live');
    });

    document.getElementById('admin-new-auth-btn').addEventListener('click', () => {
      document.getElementById('admin-auth-form').reset();
      document.getElementById('adm-auth-id').value = '';
      document.getElementById('adm-auth-url').value = 'https://rtionline.gov.in/';
      showToast('Ready to add authority rule');
    });

    document.getElementById('admin-auth-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('adm-auth-id').value || ('custom-auth-' + Date.now());
      const jur = document.getElementById('adm-auth-jur').value;
      const obj = {
        label: document.getElementById('adm-auth-label').value.trim(),
        jurisdiction: jur,
        authority: document.getElementById('adm-auth-pio').value.trim(),
        portalName: document.getElementById('adm-auth-portal').value.trim(),
        portalUrl: document.getElementById('adm-auth-url').value.trim(),
        ministryPath: jur === 'Central Government' ? (document.getElementById('adm-auth-path').value.trim() || 'Select Concerned Ministry') : null,
        ipoPayableTo: document.getElementById('adm-auth-ipo').value.trim()
      };
      const cfg = loadAdminConfig();
      if (!cfg.customConcerns) cfg.customConcerns = {};
      cfg.customConcerns[id] = obj;
      saveAdminConfig(cfg);
      applyAdminOverrides();
      renderAdmin();
      showToast('Authority mapping saved live');
    });

    document.getElementById('admin-cat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('adm-cat-name').value.trim();
      if (!name) return;
      const cfg = loadAdminConfig();
      if (!cfg.categories) cfg.categories = [...DEFAULT_CATEGORIES];
      if (!cfg.categories.includes(name)) cfg.categories.push(name);
      saveAdminConfig(cfg);
      document.getElementById('adm-cat-name').value = '';
      renderAdmin();
      showToast(`Category "${name}" added`);
    });

    document.getElementById('admin-export-btn').addEventListener('click', () => {
      const dataStr = JSON.stringify(loadAdminConfig(), null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nyayadesk-config.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported nyayadesk-config.json');
    });

    document.getElementById('admin-reset-btn').addEventListener('click', () => {
      try { localStorage.removeItem(ADMIN_KEY); } catch (e) {}
      showToast('Resetting to built-in defaults...');
      setTimeout(() => location.reload(), 500);
    });

    renderAll();
          }
        });
      });
    }

    function renderStep1() {
      const cats = ['All', ...(loadAdminConfig().categories || DEFAULT_CATEGORIES)];
      const filterEl = document.getElementById('category-filters');
      filterEl.innerHTML = cats.map((c) => {
        const active = state.category === c;
        return `<button type="button" data-cat="${c}" class="cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${active ? 'bg-[#0b2e3a] text-white border-[#0b2e3a]' : 'bg-white text-slate-600 border-slate-300 hover:border-teal-600'}">${c}</button>`;
      }).join('');

      filterEl.querySelectorAll('.cat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.cat;
          renderStep1();
        });
      });

      const q = state.search.trim().toLowerCase();
      const filtered = SITUATIONS.filter((s) => {
        const matchCat = state.category === 'All' || s.category === state.category;
        const matchQ = !q || s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q) || s.authority.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      const grid = document.getElementById('situation-grid');
      if (!filtered.length) {
        grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No matching situation found.</div>`;
        return;
      }

      grid.innerHTML = filtered.map((s) => `
        <button type="button" data-id="${s.id}" class="sit-card text-left bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-600 hover:shadow-md transition flex flex-col justify-between gap-4 group">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200">${s.category}</span>
              <span class="text-xs font-semibold text-[#b44d28]">${s.fee.split(' ')[0]}</span>
            </div>
            <h4 class="text-base font-bold text-slate-900 group-hover:text-teal-800 transition">${s.title}</h4>
            <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${s.summary}</p>
          </div>
          <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700">
            <span class="truncate pr-2">${s.portalName}</span>
            <span class="text-teal-700 shrink-0">Start &rarr;</span>
          </div>
        </button>
      `).join('');

      grid.querySelectorAll('.sit-card').forEach((card) => {
        card.addEventListener('click', () => {
          state.selectedId = card.dataset.id;
          state.answers = {};
          state.timingEligible = 'yes';
          state.step = 2;
          renderAll();
        });
      });
    }

    function updateLiveAuthorityBanner(sit) {
      const banner = document.getElementById('live-authority-banner');
      if (!sit.hasConcernMapper) {
        banner.classList.add('hidden');
        return;
      }
      const route = getResolvedRouting(sit, state.answers);
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div>
          <span class="font-bold text-teal-900">Auto-Matched Authority:</span>
          <span class="text-teal-800 ml-1">${escapeHtml(route.authority)}</span>
        </div>
        <span class="px-2.5 py-0.5 rounded-full bg-white text-teal-900 font-semibold border border-teal-200">${escapeHtml(route.jurisdiction)} &bull; ${escapeHtml(route.fee)}</span>
      `;
    }

    function renderStep2() {
      const sit = getSelectedSituation();
      if (state.account && state.account.isAuthenticated) {
        if (!state.answers.name && state.account.name) state.answers.name = state.account.name;
        if (!state.answers.address && state.account.address) state.answers.address = state.account.address;
        if (!state.answers.phone && state.account.phone) state.answers.phone = state.account.phone;
        if (!state.answers.email && state.account.email) state.answers.email = state.account.email;
      }
      document.getElementById('step2-title').textContent = sit.title;
      document.getElementById('step2-subtitle').textContent = sit.hasConcernMapper
        ? 'Check your concern below — NyayaDesk auto-maps the exact authority & filing mode.'
        : `Authority: ${sit.authority} • Fee: ${sit.fee}`;

      const gateBox = document.getElementById('timing-gate-box');
      if (sit.timingGate) {
        const g = sit.timingGate;
        const isBlocked = state.timingEligible === 'no';
        gateBox.classList.remove('hidden');
        gateBox.innerHTML = `
          <div class="p-4 rounded-xl border ${isBlocked ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'} space-y-2.5">
            <p class="text-xs font-bold text-slate-900">${g.question}</p>
            <div class="flex flex-wrap gap-3">
              <label class="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input type="radio" name="timingGate" value="yes" ${!isBlocked ? 'checked' : ''} class="text-teal-700 focus:ring-teal-600" />
                <span>${g.yesLabel}</span>
              </label>
              <label class="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input type="radio" name="timingGate" value="no" ${isBlocked ? 'checked' : ''} class="text-rose-600 focus:ring-rose-500" />
                <span>${g.noLabel}</span>
              </label>
            </div>
            ${isBlocked ? `
              <div class="mt-2 p-3 rounded-lg bg-white border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p class="text-xs text-rose-800 font-medium">${g.blockWarning}</p>
                <button id="timing-alt-btn" type="button" class="px-3 py-1.5 rounded-lg bg-[#d96b43] text-white text-xs font-semibold hover:bg-[#b44d28] shrink-0">${g.altActionLabel} &rarr;</button>
              </div>
            ` : ''}
          </div>
        `;
        gateBox.querySelectorAll('input[name="timingGate"]').forEach((r) => {
          r.addEventListener('change', () => {
            state.timingEligible = r.value;
            renderStep2();
          });
        });
        const altBtn = document.getElementById('timing-alt-btn');
        if (altBtn) {
          altBtn.addEventListener('click', () => {
            if (g.altActionTarget === 'tracker-view') {
              state.view = 'tracker';
            } else if (g.altActionTarget === 'portals-view') {
              state.view = 'portals';
            } else {
              state.selectedId = g.altActionTarget;
              state.timingEligible = 'yes';
              state.step = 2;
            }
            renderAll();
          });
        }
        document.getElementById('generate-draft-btn').disabled = isBlocked;
        document.getElementById('generate-draft-btn').classList.toggle('opacity-50', isBlocked);
        document.getElementById('generate-draft-btn').classList.toggle('cursor-not-allowed', isBlocked);
      } else {
        gateBox.classList.add('hidden');
        document.getElementById('generate-draft-btn').disabled = false;
        document.getElementById('generate-draft-btn').classList.remove('opacity-50', 'cursor-not-allowed');
      }

      const concernBox = document.getElementById('concern-mapper-box');
      if (sit.hasConcernMapper) {
        if (!state.answers.concernId) state.answers.concernId = sit.concernOptions[0].id;
        concernBox.classList.remove('hidden');
        concernBox.innerHTML = `
          <label class="block text-xs font-bold text-slate-800">Select Your Concern (We Auto-Map the Exact Authority) <span class="text-rose-600">*</span></label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${sit.concernOptions.map((opt) => {
              const checked = state.answers.concernId === opt.id;
              return `
                <label class="flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${checked ? 'bg-teal-50 border-teal-600 ring-1 ring-teal-600' : 'bg-slate-50/70 border-slate-200 hover:border-teal-400'}">
                  <input type="radio" name="concernId" value="${opt.id}" ${checked ? 'checked' : ''} class="mt-0.5 text-teal-700 focus:ring-teal-600" />
                  <div class="text-xs">
                    <p class="font-semibold text-slate-900">${opt.label}</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">${opt.jurisdiction}</p>
                  </div>
                </label>
              `;
            }).join('')}
          </div>
        `;
        concernBox.querySelectorAll('input[name="concernId"]').forEach((r) => {
          r.addEventListener('change', () => {
            state.answers.concernId = r.value;
            renderStep2();
          });
        });
      } else {
        concernBox.classList.add('hidden');
      }

      updateLiveAuthorityBanner(sit);

      const container = document.getElementById('questions-container');
      container.innerHTML = sit.questions.map((q) => {
        const val = state.answers[q.key] || '';
        const reqBadge = q.required
          ? '<span class="text-rose-600 font-bold ml-0.5">*</span>'
          : '<span class="text-slate-400 font-normal ml-1">(Optional)</span>';
        if (q.type === 'select') {
          return `
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="q-${q.key}">${q.label}${reqBadge}</label>
              <select id="q-${q.key}" name="${q.key}" ${q.required ? 'required' : ''} class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-600">
                ${q.options.map((o) => `<option value="${escapeHtml(o)}" ${val === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
              </select>
            </div>
          `;
        }
        return `
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="q-${q.key}">${q.label}${reqBadge}</label>
            <input id="q-${q.key}" name="${q.key}" type="${q.type}" ${q.required ? 'required' : ''} value="${escapeHtml(val)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600" />
            <p class="field-error hidden text-[11px] text-rose-600 mt-1 font-medium">This mandatory field is required.</p>
          </div>
        `;
      }).join('');

      const clausesBox = document.getElementById('clauses-box');
      if (sit.clauses && sit.clauses.length) {
        const selected = state.answers.clauses || sit.clauses.filter((c) => c.checked).map((c) => c.id);
        state.answers.clauses = selected;
        clausesBox.classList.remove('hidden');
        clausesBox.innerHTML = `
          <label class="block text-xs font-bold text-slate-800">${sit.clausesLabel}</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${sit.clauses.map((c) => {
              const isChecked = selected.includes(c.id);
              return `
                <label class="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-teal-500 cursor-pointer text-xs">
                  <input type="checkbox" name="clauses" value="${c.id}" ${isChecked ? 'checked' : ''} class="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600" />
                  <span class="text-slate-800 font-medium">${c.label}</span>
                </label>
              `;
            }).join('')}
          </div>
        `;
      } else {
        clausesBox.classList.add('hidden');
      }
    }

    function renderStep3() {
      const sit = getSelectedSituation();
      const route = getResolvedRouting(sit, state.answers);
      document.getElementById('authority-summary').innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Exact Authority (${escapeHtml(route.jurisdiction)})</p>
          <p class="text-sm font-bold text-slate-900 mt-1">${escapeHtml(route.authority)}</p>
          <a href="${route.portalUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline mt-1.5">
            ${escapeHtml(route.portalName)} <i data-lucide="external-link" class="w-3 h-3"></i>
          </a>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Applicable Fee</p>
          <p class="text-sm font-bold text-teal-700 mt-1">${escapeHtml(route.fee)}</p>
          <p class="text-xs text-slate-500 mt-1">Customized to your selection</p>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Statutory Deadline</p>
          <p class="text-sm font-bold text-slate-900 mt-1">${escapeHtml(sit.deadline)}</p>
          <p class="text-xs text-slate-500 mt-1">Follow-up alert at Day ${sit.triggerDays}</p>
        </div>
      `;

      document.getElementById('filing-guide-heading').textContent = `Customized Filing Process (${route.jurisdiction})`;
      document.getElementById('filing-steps-list').innerHTML = route.steps.map((st, idx) => `
        <li class="flex items-start gap-2.5">
          <span class="w-5 h-5 rounded-full bg-[#0b2e3a] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
          <span>${escapeHtml(st)}</span>
        </li>
      `).join('');

      document.getElementById('escalation-rule-box').textContent = sit.escalationRule;
      document.getElementById('printable-letter').textContent = sit.buildDraft(state.answers, sit, route);
    }

    function renderTracker() {
      const list = state.tracker;
      const now = new Date();
      let actionDueCount = 0;

      const enriched = list.map((item) => {
        const filed = new Date(item.filingDate + 'T00:00:00');
        const daysElapsed = Math.max(0, Math.floor((now - filed) / 86400000));
        const remaining = item.triggerDays - daysElapsed;
        const isActionDue = item.status !== 'Resolved' && remaining <= 0;
        if (isActionDue) actionDueCount++;
        return { ...item, daysElapsed, remaining, isActionDue };
      });

      document.getElementById('tracker-kpis').innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">Total Tracked Cases</p>
          <p class="text-2xl font-bold text-slate-900 mt-1">${list.length}</p>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">Escalations / Appeals Due</p>
          <p class="text-2xl font-bold ${actionDueCount > 0 ? 'text-[#d96b43]' : 'text-teal-700'} mt-1">${actionDueCount}</p>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">Resolved Cases</p>
          <p class="text-2xl font-bold text-teal-700 mt-1">${list.filter((i) => i.status === 'Resolved').length}</p>
        </div>
      `;

      const container = document.getElementById('tracker-list');
      if (!enriched.length) {
        container.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No tracked cases yet.</div>`;
        return;
      }

      container.innerHTML = enriched.map((item) => {
        const badge = item.status === 'Resolved'
          ? `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800">Resolved</span>`
          : item.isActionDue
            ? `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">${item.daysElapsed}d elapsed &bull; Escalation Due!</span>`
            : `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">${item.remaining}d left (Day ${item.daysElapsed}/${item.triggerDays})</span>`;

        return `
          <div class="bg-white rounded-2xl border ${item.isActionDue ? 'border-rose-300' : 'border-slate-200'} p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                ${badge}
                <span class="text-xs text-slate-500">Filed: ${item.filingDate}${item.refNumber ? ' &bull; Ref: ' + escapeHtml(item.refNumber) : ''}</span>
              </div>
              <h4 class="text-base font-bold text-slate-900">${escapeHtml(item.title)}</h4>
              <p class="text-xs text-slate-600">${escapeHtml(item.authority)} &bull; <span class="font-medium text-[#b44d28]">${escapeHtml(item.escalationText)}</span></p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <select data-status-id="${item.id}" class="tracker-status-select px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-xl bg-white">
                ${['Drafted', 'Filed', 'Awaiting Reply', 'Escalated', 'Resolved'].map((st) => `<option value="${st}" ${item.status === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
              <a href="${item.portalUrl}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Open Portal</a>
              <button type="button" data-del-id="${item.id}" class="tracker-del-btn p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50" title="Remove">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.tracker-status-select').forEach((sel) => {
        sel.addEventListener('change', () => {
          const id = sel.dataset.statusId;
          state.tracker = state.tracker.map((t) => (t.id === id ? { ...t, status: sel.value } : t));
          saveTracker(state.tracker);
          renderTracker();
          updateBadge();
          showToast('Status updated');
        });
      });

      container.querySelectorAll('.tracker-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.delId;
          state.tracker = state.tracker.filter((t) => t.id !== id);
          saveTracker(state.tracker);
          renderTracker();
          updateBadge();
          showToast('Case removed');
        });
      });
    }

    function renderPortals() {
      document.getElementById('portals-grid').innerHTML = PORTALS.map((p) => `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-3">
          <div>
            <h4 class="text-base font-bold text-slate-900">${p.name}</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">${p.desc}</p>
          </div>
          <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline">
            <span>Visit ${p.url.replace('https://', '')}</span>
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          </a>
        </div>
      `).join('');
    }

    function updateBadge() {
      document.getElementById('tracker-badge').textContent = state.tracker.length;
    }

    function goHome() {
      state.view = 'home';
      toggleSidebar(false);
      renderAll();
    }

    function renderAll() {
      const isHome = state.view === 'home';
      document.getElementById('view-home').classList.toggle('hidden', !isHome);
      document.getElementById('inner-main').classList.toggle('hidden', isHome);

      ['drafter', 'tracker', 'portals', 'admin'].forEach((v) => {
        document.getElementById(`view-${v}`).classList.toggle('hidden', state.view !== v);
      });

      ['home', 'drafter', 'tracker', 'portals', 'admin'].forEach((v) => {
        const btn = document.getElementById(`nav-${v}`);
        const active = state.view === v;
        btn.className = `w-full px-3.5 py-2.5 rounded-xl text-sm font-medium transition flex items-center ${v === 'tracker' ? 'justify-between' : 'gap-2.5'} ${active ? 'nd-nav-active text-white' : 'text-teal-100/80 hover:bg-white/10 hover:text-white'}`;
      });

      document.getElementById('top-home-btn').classList.toggle('hidden', isHome);

      if (state.view === 'drafter') {
        renderStepper();
        document.getElementById('step-1').classList.toggle('hidden', state.step !== 1);
        document.getElementById('step-2').classList.toggle('hidden', state.step !== 2);
        document.getElementById('step-3').classList.toggle('hidden', state.step !== 3);
        if (state.step === 1) renderStep1();
        if (state.step === 2) renderStep2();
        if (state.step === 3) renderStep3();
      } else if (state.view === 'tracker') {
        renderTracker();
      } else if (state.view === 'portals') {
        renderPortals();
      } else if (state.view === 'admin') {
        renderAdmin();
      }

      renderAccountUI();
      updateBadge();
      if (window.lucide) lucide.createIcons();
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function toggleSidebar(open) {
      document.getElementById('sidebar').classList.toggle('-translate-x-full', !open);
      document.getElementById('sidebar-backdrop').classList.toggle('hidden', !open);
    }

    function openTrackerModal(prefillSitId) {
      const sel = document.getElementById('modal-situation');
      sel.innerHTML = SITUATIONS.map((s) => `<option value="${s.id}" ${s.id === prefillSitId ? 'selected' : ''}>${s.title}</option>`).join('');
      const sit = SITUATIONS.find((s) => s.id === prefillSitId) || SITUATIONS[0];
      const route = getResolvedRouting(sit, state.answers);
      document.getElementById('modal-title').value = sit.hasConcernMapper ? `${sit.title.split('—')[0].trim()} — ${route.authority}` : sit.title;
      document.getElementById('modal-date').value = new Date().toISOString().slice(0, 10);
      document.getElementById('modal-ref').value = '';
      document.getElementById('tracker-modal').classList.remove('hidden');
    }

    function openAccountModal(mode) {
      state.accountModalMode = mode;
      document.getElementById('account-menu').classList.add('hidden');
      document.getElementById('account-modal-title').textContent = mode === 'profile' ? 'Profile & Default Address' : 'Preferences & Settings';
      document.getElementById('acct-profile-fields').classList.toggle('hidden', mode !== 'profile');
      document.getElementById('acct-settings-fields').classList.toggle('hidden', mode !== 'settings');
      document.getElementById('acct-input-name').value = state.account.name || '';
      document.getElementById('acct-input-address').value = state.account.address || '';
      document.getElementById('acct-input-tone').value = state.account.tone || 'Formal Legal';
      document.getElementById('acct-input-theme').value = state.account.theme || 'teal';
      document.getElementById('account-modal').classList.remove('hidden');
    }

    // Event Bindings
    document.getElementById('open-sidebar-btn').addEventListener('click', () => toggleSidebar(true));
    document.getElementById('close-sidebar-btn').addEventListener('click', () => toggleSidebar(false));
    document.getElementById('sidebar-backdrop').addEventListener('click', () => toggleSidebar(false));
    document.getElementById('brand-home-btn').addEventListener('click', goHome);
    document.getElementById('top-home-btn').addEventListener('click', goHome);

    ['home', 'drafter', 'tracker', 'portals', 'admin'].forEach((v) => {
      document.getElementById(`nav-${v}`).addEventListener('click', () => {
        state.view = v;
        if (v === 'drafter') state.step = 1;
        toggleSidebar(false);
        renderAll();
      });
    });

    document.getElementById('home-start-btn').addEventListener('click', () => { state.view = 'drafter'; state.step = 1; state.category = 'All'; renderAll(); });
    document.getElementById('home-tracker-btn').addEventListener('click', () => { state.view = 'tracker'; renderAll(); });
    document.getElementById('home-opt-drafter').addEventListener('click', () => { state.view = 'drafter'; state.step = 1; state.category = 'All'; renderAll(); });
    document.getElementById('home-opt-tracker').addEventListener('click', () => { state.view = 'tracker'; renderAll(); });
    document.getElementById('home-opt-portals').addEventListener('click', () => { state.view = 'portals'; renderAll(); });

    document.querySelectorAll('.quick-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = 'drafter';
        state.step = 1;
        state.category = btn.dataset.quickCat;
        renderAll();
      });
    });

    document.getElementById('account-trigger-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('account-menu').classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('account-menu');
      if (!menu.classList.contains('hidden') && !menu.contains(e.target)) {
        menu.classList.add('hidden');
      }
    });

    let authMode = 'login';
    function openAuthModal(mode = 'login') {
      authMode = mode;
      document.getElementById('account-menu').classList.add('hidden');
      document.getElementById('auth-error').classList.add('hidden');
      const isLogin = mode === 'login';
      document.getElementById('auth-modal-title').textContent = isLogin ? 'Sign In to NyayaDesk' : 'Create Your NyayaDesk Account';
      document.getElementById('auth-login-form').classList.toggle('hidden', !isLogin);
      document.getElementById('auth-signup-form').classList.toggle('hidden', isLogin);
      document.getElementById('auth-tab-login').className = isLogin
        ? 'py-2 text-xs font-semibold rounded-lg bg-white text-slate-900 shadow-sm transition'
        : 'py-2 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition';
      document.getElementById('auth-tab-signup').className = !isLogin
        ? 'py-2 text-xs font-semibold rounded-lg bg-white text-slate-900 shadow-sm transition'
        : 'py-2 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition';
      document.getElementById('auth-modal').classList.remove('hidden');
    }

    function completeAuthLogin(user) {
      saveSessionEmail(user.email);
      state.account = {
        ...state.account,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        address: user.address || '',
        role: user.role || 'Citizen',
        isAuthenticated: true
      };
      saveAccount(state.account);
      document.getElementById('auth-modal').classList.add('hidden');
      renderAccountUI();
      if (state.view === 'drafter' && state.step === 2) renderStep2();
      showToast(`Welcome, ${user.name}`);
    }

    function signOutUser() {
      saveSessionEmail('');
      state.account = {
        name: 'Guest Citizen',
        email: '',
        phone: '',
        role: 'Guest Session',
        address: '',
        isAuthenticated: false,
        tone: state.account.tone || 'Formal Legal',
        theme: state.account.theme || 'teal'
      };
      saveAccount(state.account);
      document.getElementById('account-menu').classList.add('hidden');
      renderAccountUI();
      showToast('Signed out to Guest session');
    }

    document.getElementById('top-auth-btn').addEventListener('click', () => openAuthModal('login'));
    document.getElementById('top-user-pill').addEventListener('click', () => openAccountModal('profile'));
    document.getElementById('top-signout-btn').addEventListener('click', signOutUser);
    document.getElementById('close-auth-modal-btn').addEventListener('click', () => document.getElementById('auth-modal').classList.add('hidden'));
    document.getElementById('auth-tab-login').addEventListener('click', () => openAuthModal('login'));
    document.getElementById('auth-tab-signup').addEventListener('click', () => openAuthModal('signup'));

    document.getElementById('toggle-login-pw').addEventListener('click', () => {
      const inp = document.getElementById('login-password');
      const btn = document.getElementById('toggle-login-pw');
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      btn.textContent = isPw ? 'Hide' : 'Show';
    });

    document.getElementById('demo-citizen-login-btn').addEventListener('click', () => {
      const users = loadUsers();
      const citizen = users.find((u) => u.email === 'rohan.mehta@example.in') || DEFAULT_USERS[0];
      completeAuthLogin(citizen);
    });

    document.getElementById('demo-admin-login-btn').addEventListener('click', () => {
      const users = loadUsers();
      const admin = users.find((u) => u.email === 'admin@nyayadesk.in') || DEFAULT_USERS[1];
      completeAuthLogin(admin);
    });

    document.getElementById('auth-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('auth-error');
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pw = document.getElementById('login-password').value;
      const users = loadUsers();
      const user = users.find((u) => u.email.toLowerCase() === email);
      if (!user || user.passwordHash !== hashPassword(pw)) {
        errEl.textContent = 'Invalid email or password. Try Demo Citizen or create a new account.';
        errEl.classList.remove('hidden');
        return;
      }
      errEl.classList.add('hidden');
      e.target.reset();
      completeAuthLogin(user);
    });

    document.getElementById('auth-signup-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('auth-error');
      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim().toLowerCase();
      const phone = document.getElementById('signup-phone').value.trim();
      const address = document.getElementById('signup-address').value.trim();
      const role = document.getElementById('signup-role').value;
      const pw = document.getElementById('signup-password').value;
      const confirm = document.getElementById('signup-confirm').value;

      if (!name || !email) {
        errEl.textContent = 'Please enter your full name and email address.';
        errEl.classList.remove('hidden');
        return;
      }
      if (pw.length < 6) {
        errEl.textContent = 'Password must be at least 6 characters.';
        errEl.classList.remove('hidden');
        return;
      }
      if (pw !== confirm) {
        errEl.textContent = 'Passwords do not match.';
        errEl.classList.remove('hidden');
        return;
      }
      const users = loadUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        errEl.textContent = 'An account with this email already exists. Please sign in instead.';
        errEl.classList.remove('hidden');
        return;
      }
      const newUser = {
        name,
        email,
        phone,
        address,
        role,
        passwordHash: hashPassword(pw),
        createdAt: new Date().toISOString().slice(0, 10)
      };
      users.push(newUser);
      saveUsers(users);
      errEl.classList.add('hidden');
      e.target.reset();
      completeAuthLogin(newUser);
    });

    document.getElementById('acct-profile-btn').addEventListener('click', () => openAccountModal('profile'));
    document.getElementById('acct-settings-btn').addEventListener('click', () => openAccountModal('settings'));
    document.getElementById('acct-switch-btn').addEventListener('click', () => openAuthModal('login'));
    document.getElementById('acct-signout-btn').addEventListener('click', signOutUser);

    document.getElementById('close-acct-modal-btn').addEventListener('click', () => document.getElementById('account-modal').classList.add('hidden'));
    document.getElementById('cancel-acct-modal-btn').addEventListener('click', () => document.getElementById('account-modal').classList.add('hidden'));
    document.getElementById('account-modal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.accountModalMode === 'profile') {
        state.account.name = document.getElementById('acct-input-name').value.trim() || 'Citizen User';
        state.account.address = document.getElementById('acct-input-address').value.trim();
      } else {
        state.account.tone = document.getElementById('acct-input-tone').value;
        state.account.theme = document.getElementById('acct-input-theme').value;
      }
      saveAccount(state.account);
      document.getElementById('account-modal').classList.add('hidden');
      renderAccountUI();
      showToast('Account updated');
    });

    document.getElementById('situation-search').addEventListener('input', (e) => { state.search = e.target.value; renderStep1(); });
    document.getElementById('back-to-step-1').addEventListener('click', () => { state.step = 1; renderAll(); });
    document.getElementById('back-to-step-2').addEventListener('click', () => { state.step = 2; renderAll(); });

    document.getElementById('fill-demo-btn').addEventListener('click', () => {
      const sit = getSelectedSituation();
      state.answers = { ...sit.demo };
      state.timingEligible = 'yes';
      if (sit.clauses) state.answers.clauses = sit.clauses.filter((c) => c.checked).map((c) => c.id);
      renderStep2();
      showToast('Demo case filled');
    });

    document.getElementById('clear-form-btn').addEventListener('click', () => {
      state.answers = {};
      renderStep2();
      showToast('Form cleared');
    });

    document.getElementById('questions-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.timingEligible === 'no') return;

      const sit = getSelectedSituation();
      let hasError = false;
      sit.questions.forEach((q) => {
        const input = document.getElementById(`q-${q.key}`);
        const errEl = input && input.parentElement ? input.parentElement.querySelector('.field-error') : null;
        if (q.required && input && !String(input.value || '').trim()) {
          hasError = true;
          input.classList.add('border-rose-500', 'ring-1', 'ring-rose-500');
          if (errEl) errEl.classList.remove('hidden');
        } else if (input) {
          input.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500');
          if (errEl) errEl.classList.add('hidden');
        }
      });

      if (hasError) {
        showToast('Please fill all mandatory (*) fields');
        return;
      }

      const formData = new FormData(e.target);
      const ans = {};
      for (const [k, v] of formData.entries()) {
        if (k === 'clauses') {
          if (!ans.clauses) ans.clauses = [];
          ans.clauses.push(String(v));
        } else if (k !== 'timingGate') {
          ans[k] = String(v).trim();
        }
      }
      state.answers = ans;
      state.step = 3;
      renderAll();
    });

    document.getElementById('copy-draft-btn').addEventListener('click', () => {
      const text = document.getElementById('printable-letter').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast('Draft copied')).catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
    });

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('Draft copied'); } catch (e) {}
      document.body.removeChild(ta);
    }

    document.getElementById('print-draft-btn').addEventListener('click', () => window.print());
    document.getElementById('download-pdf-btn').addEventListener('click', () => {
      const text = document.getElementById('printable-letter').textContent;
      const sit = getSelectedSituation();
      if (window.jspdf && window.jspdf.jsPDF) {
        const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFont('times', 'normal');
        doc.setFontSize(11);
        const margin = 48;
        const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
        const lines = doc.splitTextToSize(text, maxWidth);
        let y = 54;
        const pageHeight = doc.internal.pageSize.getHeight();
        lines.forEach((line) => {
          if (y > pageHeight - 48) { doc.addPage(); y = 54; }
          doc.text(line, margin, y);
          y += 16;
        });
        doc.save(`NyayaDesk_${sit.id}.pdf`);
        showToast('PDF downloaded');
      } else {
        window.print();
      }
    });

    document.getElementById('save-tracker-btn').addEventListener('click', () => openTrackerModal(state.selectedId));
    document.getElementById('add-manual-tracker-btn').addEventListener('click', () => openTrackerModal(SITUATIONS[0].id));
    document.getElementById('close-modal-btn').addEventListener('click', () => document.getElementById('tracker-modal').classList.add('hidden'));
    document.getElementById('cancel-modal-btn').addEventListener('click', () => document.getElementById('tracker-modal').classList.add('hidden'));

    document.getElementById('tracker-modal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const sitId = document.getElementById('modal-situation').value;
      const sit = SITUATIONS.find((s) => s.id === sitId) || SITUATIONS[0];
      const route = getResolvedRouting(sit, state.answers);
      const newItem = {
        id: 'case-' + Date.now(),
        situationId: sit.id,
        title: document.getElementById('modal-title').value.trim(),
        authority: route.authority,
        portalUrl: route.portalUrl,
        filingDate: document.getElementById('modal-date').value,
        refNumber: document.getElementById('modal-ref').value.trim(),
        status: 'Filed',
        triggerDays: sit.triggerDays,
        escalationText: sit.escalationRule
      };
      state.tracker.unshift(newItem);
      saveTracker(state.tracker);
      document.getElementById('tracker-modal').classList.add('hidden');
      state.view = 'tracker';
      renderAll();
      showToast('Saved to Follow-Up Tracker');
    });

    renderAll();
