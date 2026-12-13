// NyayaDesk — Application State, UI Rendering, PDF Export & Follow-Up Tracker

const STORAGE_KEY = 'nyayadesk_tracker_v1';

function daysAgoISO(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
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
      situationId: 'rti-request',
      title: 'RTI to RPO — Passport File Movement (Sample)',
      authority: 'CPIO, Regional Passport Office',
      portalUrl: 'https://rtionline.gov.in/',
      filingDate: daysAgoISO(32),
      refNumber: 'RPO/R/E/26/00412',
      status: 'Awaiting Reply',
      triggerDays: 30,
      escalationText: 'No reply in 30 days → File First Appeal under Sec 19(1)'
    },
    {
      id: 'sample-2',
      situationId: 'consumer-refund',
      title: 'Refund Notice — Undelivered Order #ORD-7712 (Sample)',
      authority: 'National Consumer Helpline / e-Jagriti',
      portalUrl: 'https://e-jagriti.gov.in/',
      filingDate: daysAgoISO(9),
      refNumber: 'NCH-1915-8821',
      status: 'Filed',
      triggerDays: 15,
      escalationText: '15-day seller window → Escalate on e-Jagriti (₹0 fee up to ₹5L)'
    }
  ];
}

function saveTracker(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {}
}

const state = {
  view: 'drafter',
  step: 1,
  category: 'All',
  search: '',
  selectedId: SITUATIONS[0].id,
  answers: {},
  tracker: loadTracker()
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

function renderStepper() {
  const steps = [
    { num: 1, label: 'Pick Situation' },
    { num: 2, label: 'Answer 6 Questions' },
    { num: 3, label: 'Authority & PDF Draft' }
  ];
  const bar = document.getElementById('stepper-bar');
  bar.innerHTML = steps.map((s) => {
    const active = state.step === s.num;
    const done = state.step > s.num;
    const cls = active
      ? 'bg-slate-900 text-white border-slate-900'
      : done
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : 'bg-slate-50 text-slate-500 border-slate-200';
    return `
      <button type="button" data-step="${s.num}" class="step-btn flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition ${cls}">
        <span class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${active ? 'bg-amber-500 text-slate-950' : done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}">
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
        renderAll();
      }
    });
  });
}

function renderStep1() {
  const cats = ['All', 'Consumer', 'RTI', 'Govt Services', 'Banking/UPI'];
  const filterEl = document.getElementById('category-filters');
  filterEl.innerHTML = cats.map((c) => {
    const active = state.category === c;
    return `<button type="button" data-cat="${c}" class="cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${active ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'}">${c}</button>`;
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
    grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No matching situation found. Try clearing your search or category filter.</div>`;
    return;
  }

  grid.innerHTML = filtered.map((s) => `
    <button type="button" data-id="${s.id}" class="sit-card text-left bg-white rounded-2xl border border-slate-200 p-5 hover:border-amber-500 hover:shadow-md transition flex flex-col justify-between gap-4 group">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">${s.category}</span>
          <span class="text-xs font-semibold text-emerald-700">${s.fee.split(' ')[0]}</span>
        </div>
        <h3 class="text-base font-bold text-slate-900 group-hover:text-amber-700 transition">${s.title}</h3>
        <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${s.summary}</p>
      </div>
      <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700">
        <span class="truncate pr-2">${s.portalName}</span>
        <span class="text-amber-600 shrink-0">Start &rarr;</span>
      </div>
    </button>
  `).join('');

  grid.querySelectorAll('.sit-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.selectedId = card.dataset.id;
      state.answers = {};
      state.step = 2;
      renderAll();
    });
  });
}

function renderStep2() {
  const sit = getSelectedSituation();
  document.getElementById('step2-title').textContent = sit.title;
  document.getElementById('step2-subtitle').textContent = `Routes to: ${sit.authority} • Fee: ${sit.fee}`;

  const container = document.getElementById('questions-container');
  container.innerHTML = sit.questions.map((q) => {
    const val = state.answers[q.key] || '';
    const span = q.type === 'textarea' ? 'md:col-span-2' : '';
    if (q.type === 'textarea') {
      return `
        <div class="${span}">
          <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="q-${q.key}">${q.label}</label>
          <textarea id="q-${q.key}" name="${q.key}" rows="3" required placeholder="${q.placeholder}" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500">${escapeHtml(val)}</textarea>
        </div>
      `;
    }
    if (q.type === 'select') {
      return `
        <div class="${span}">
          <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="q-${q.key}">${q.label}</label>
          <select id="q-${q.key}" name="${q.key}" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-500">
            ${q.options.map((o) => `<option value="${escapeHtml(o)}" ${val === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
          </select>
        </div>
      `;
    }
    return `
      <div class="${span}">
        <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="q-${q.key}">${q.label}</label>
        <input id="q-${q.key}" name="${q.key}" type="text" required value="${escapeHtml(val)}" placeholder="${q.placeholder}" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500" />
      </div>
    `;
  }).join('');
}

function renderStep3() {
  const sit = getSelectedSituation();
  const summary = document.getElementById('authority-summary');
  summary.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Right Authority &amp; Portal</p>
      <p class="text-sm font-bold text-slate-900 mt-1">${sit.authority}</p>
      <a href="${sit.portalUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline mt-1.5">
        Open ${sit.portalName} <i data-lucide="external-link" class="w-3 h-3"></i>
      </a>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Applicable Fee</p>
      <p class="text-sm font-bold text-emerald-700 mt-1">${sit.fee}</p>
      <p class="text-xs text-slate-500 mt-1">No middleman or lawyer required</p>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Statutory Deadline</p>
      <p class="text-sm font-bold text-slate-900 mt-1">${sit.deadline}</p>
      <p class="text-xs text-slate-500 mt-1">Follow-up alert at Day ${sit.triggerDays}</p>
    </div>
  `;

  document.getElementById('filing-steps-list').innerHTML = sit.steps.map((st, idx) => `
    <li class="flex items-start gap-2.5">
      <span class="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
      <span>${st}</span>
    </li>
  `).join('');

  document.getElementById('escalation-rule-box').textContent = sit.escalationRule;
  document.getElementById('printable-letter').textContent = sit.buildDraft(state.answers);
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
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <p class="text-xs font-semibold text-slate-500">Total Tracked Cases</p>
      <p class="text-2xl font-bold text-slate-900 mt-1">${list.length}</p>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <p class="text-xs font-semibold text-slate-500">Escalations / Appeals Due</p>
      <p class="text-2xl font-bold ${actionDueCount > 0 ? 'text-amber-600' : 'text-emerald-600'} mt-1">${actionDueCount}</p>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <p class="text-xs font-semibold text-slate-500">Resolved Cases</p>
      <p class="text-2xl font-bold text-emerald-700 mt-1">${list.filter((i) => i.status === 'Resolved').length}</p>
    </div>
  `;

  const container = document.getElementById('tracker-list');
  if (!enriched.length) {
    container.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No tracked cases yet. Generate a draft or click "Log Existing Filing" to start tracking deadlines.</div>`;
    return;
  }

  container.innerHTML = enriched.map((item) => {
    const badge = item.status === 'Resolved'
      ? `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Resolved</span>`
      : item.isActionDue
        ? `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">${item.daysElapsed}d elapsed &bull; Escalation Due!</span>`
        : `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">${item.remaining}d left (Day ${item.daysElapsed}/${item.triggerDays})</span>`;

    return `
      <div class="bg-white rounded-2xl border ${item.isActionDue ? 'border-rose-300' : 'border-slate-200'} p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            ${badge}
            <span class="text-xs text-slate-500">Filed: ${item.filingDate}${item.refNumber ? ' &bull; Ref: ' + escapeHtml(item.refNumber) : ''}</span>
          </div>
          <h3 class="text-base font-bold text-slate-900">${escapeHtml(item.title)}</h3>
          <p class="text-xs text-slate-600">${escapeHtml(item.authority)} &bull; <span class="font-medium text-amber-800">${escapeHtml(item.escalationText)}</span></p>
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
      showToast('Case removed from tracker');
    });
  });
}

function updateBadge() {
  document.getElementById('tracker-badge').textContent = state.tracker.length;
}

function renderAll() {
  const isDrafter = state.view === 'drafter';
  document.getElementById('view-drafter').classList.toggle('hidden', !isDrafter);
  document.getElementById('view-tracker').classList.toggle('hidden', isDrafter);

  const navDrafter = document.getElementById('nav-drafter');
  const navTracker = document.getElementById('nav-tracker');
  navDrafter.className = `px-3.5 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${isDrafter ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'}`;
  navTracker.className = `px-3.5 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${!isDrafter ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'}`;

  if (isDrafter) {
    renderStepper();
    document.getElementById('step-1').classList.toggle('hidden', state.step !== 1);
    document.getElementById('step-2').classList.toggle('hidden', state.step !== 2);
    document.getElementById('step-3').classList.toggle('hidden', state.step !== 3);
    if (state.step === 1) renderStep1();
    if (state.step === 2) renderStep2();
    if (state.step === 3) renderStep3();
  } else {
    renderTracker();
  }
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

function openTrackerModal(prefillSitId) {
  const sel = document.getElementById('modal-situation');
  sel.innerHTML = SITUATIONS.map((s) => `<option value="${s.id}" ${s.id === prefillSitId ? 'selected' : ''}>${s.title}</option>`).join('');
  const sit = SITUATIONS.find((s) => s.id === prefillSitId) || SITUATIONS[0];
  document.getElementById('modal-title').value = sit.title;
  document.getElementById('modal-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('modal-ref').value = '';
  document.getElementById('tracker-modal').classList.remove('hidden');
}

// Event Bindings
document.getElementById('nav-drafter').addEventListener('click', () => { state.view = 'drafter'; renderAll(); });
document.getElementById('nav-tracker').addEventListener('click', () => { state.view = 'tracker'; renderAll(); });
document.getElementById('situation-search').addEventListener('input', (e) => { state.search = e.target.value; renderStep1(); });
document.getElementById('back-to-step-1').addEventListener('click', () => { state.step = 1; renderAll(); });
document.getElementById('back-to-step-2').addEventListener('click', () => { state.step = 2; renderAll(); });

document.getElementById('fill-demo-btn').addEventListener('click', () => {
  const sit = getSelectedSituation();
  state.answers = { ...sit.demo };
  renderStep2();
  showToast('Demo details filled');
});

document.getElementById('questions-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const ans = {};
  for (const [k, v] of formData.entries()) ans[k] = String(v).trim();
  state.answers = ans;
  state.step = 3;
  renderAll();
});

document.getElementById('copy-draft-btn').addEventListener('click', () => {
  const text = document.getElementById('printable-letter').textContent;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast('Draft copied to clipboard')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
});

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast('Draft copied to clipboard'); } catch (e) {}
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
      if (y > pageHeight - 48) {
        doc.addPage();
        y = 54;
      }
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
  const newItem = {
    id: 'case-' + Date.now(),
    situationId: sit.id,
    title: document.getElementById('modal-title').value.trim(),
    authority: sit.authority,
    portalUrl: sit.portalUrl,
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
