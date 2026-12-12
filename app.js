/* =========================================================
   MarioCash — app.js
   Vanilla JS · Sin backend · Persistencia en localStorage
   ========================================================= */
(() => {
  'use strict';

  const STORAGE_KEY = 'finance_dashboard_v1';
  const ACCOUNTS = { cash: 'Efectivo', card: 'Tarjeta' };
  const TAGS = { personal: 'Personal', project: 'Proyecto' };
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const APP_VERSION = '13 · 12 dic 2026';
  const CUTOFF_DAY = 20; // las cuotas se cobran los días 20: son los cortes naturales

  /* ---------------- Iconos ---------------- */
  const svg = (p, extra = '') => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
  const I = {
    home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
    repeat: svg('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
    chart: svg('<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>'),
    note: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>', 'stroke-width="2.4"'),
    minus: svg('<path d="M5 12h14"/>', 'stroke-width="2.4"'),
    arrowDown: svg('<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'),
    arrowUp: svg('<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>', 'stroke-width="2.6"'),
    x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    download: svg('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'),
    upload: svg('<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>'),
    phone: svg('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'),
    share: svg('<path d="M12 3v13"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
    plusSq: svg('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>'),
    reset: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    sliders: svg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
    swap: svg('<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: svg('<path d="M17.9 17.9A10.4 10.4 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 4.1-4.9M9.9 5.2A9.6 9.6 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="m2 2 20 20"/>'),
    laptop: svg('<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>'),
    shirt: svg('<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>'),
    game: svg('<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3M15.5 11.5h.01M18 14h.01"/>'),
    plane: svg('<path d="M21 3 3 10.500l6.500 3L12.500 20z"/><path d="m9.500 13.500 5-5"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8S10.500 3 8 3a2.500 2.500 0 0 0 0 5zM12 8s1.500-5 4-5a2.500 2.500 0 0 1 0 5z"/>'),
    bike: svg('<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="m6 16 4-8h5l3 8M10 8l4 8H6M13 5h3"/>'),
    edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    target: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    bag: svg('<path d="M6 8h12l1.2 12.2a.8.8 0 0 1-.8.8H5.6a.8.8 0 0 1-.8-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>'),
    piggy: svg('<path d="M12 3v18"/><path d="M17 6.500H9.500a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6.500"/>'),
    zap: svg('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>')
  };

  /* ---------------- Números y formato ---------------- */
  const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const sumBy = (arr, fn = (x) => x.amount) => round2(arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const eurFmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const eur = (n) => eurFmt.format(round2(n) || 0);
  const eurSigned = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + eur(Math.abs(n));
  const eurShort = (n) => {
    const r = round2(n);
    return Number.isInteger(r) ? `${new Intl.NumberFormat('es-ES').format(r)} €` : eur(r);
  };
  const num = (n, d = 2) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n);
  const toInputNum = (n) => (n === '' || n == null ? '' : String(round2(n)).replace('.', ','));
  function moneyHTML(n) {
    const s = eur(Math.abs(n));
    const i = s.lastIndexOf(',');
    const sign = n < 0 ? '−' : '';
    return `${sign}${s.slice(0, i)}<span class="dec">${s.slice(i)}</span>`;
  }
  function parseAmount(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    let s = String(v || '').trim().replace(/\s|€/g, '');
    if (!s) return NaN;
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    const n = parseFloat(s);
    return isFinite(n) ? round2(n) : NaN;
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
  const initial = (t) => esc((String(t || '?').trim()[0] || '?').toUpperCase());

  /* ---------------- Fechas (sin zona horaria) ----------------
     Todo se maneja como 'YYYY-MM-DD' y se convierte a número de día
     con Date.UTC: el horario de verano o el huso no afectan. */
  const pad = (n) => String(n).padStart(2, '0');
  function todayISO() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function parseISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const [y, m, d] = s.split('-').map(Number);
    if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
    return { y, m, d };
  }
  const isValidISO = (s) => parseISO(s) !== null;
  function dayNum(s) { const p = parseISO(s); return p ? Math.round(Date.UTC(p.y, p.m - 1, p.d) / 86400000) : NaN; }
  function fmtDate(iso, withYear = true) { const p = parseISO(iso); return p ? `${p.d} ${MONTHS[p.m - 1]}${withYear ? ' ' + p.y : ''}` : '—'; }
  const daysBetween = (a, b) => dayNum(b) - dayNum(a);

  /** Cobros del día `billingDay` dentro de [start, end]. Si excludeEnd, no cuenta el que cae justo en `end`.
   *  Meses cortos: se cobra el último día del mes. */
  function billingDates(startISO, endISO, billingDay, excludeEnd) {
    const s = dayNum(startISO), e = dayNum(endISO);
    const bd = clamp(parseInt(billingDay, 10) || 1, 1, 31);
    if (isNaN(s) || isNaN(e) || e < s) return [];
    const out = [];
    let { y, m } = parseISO(startISO);
    for (let g = 0; g < 600; g++) {
      const iso = `${y}-${pad(m)}-${pad(Math.min(bd, daysInMonth(y, m)))}`;
      const n = dayNum(iso);
      if (n > e) break;
      if (n >= s && (n < e || !excludeEnd)) out.push(iso);
      m++; if (m > 12) { m = 1; y++; }
    }
    return out;
  }
  function nextBillingDate(fromISO, billingDay) {
    const p = parseISO(fromISO);
    if (!p) return null;
    let { y, m } = p;
    for (let i = 0; i < 3; i++) {
      const iso = `${y}-${pad(m)}-${pad(Math.min(clamp(billingDay, 1, 31), daysInMonth(y, m)))}`;
      if (dayNum(iso) >= dayNum(fromISO)) return iso;
      m++; if (m > 12) { m = 1; y++; }
    }
    return null;
  }
  function weeksInfo(a, b) {
    const days = Math.max(0, daysBetween(a, b) || 0);
    return { days, exact: days / 7, full: Math.floor(days / 7), rest: days % 7 };
  }

  /* ---------------- Estado ---------------- */
  function defaultSim(cutoff = '2027-02-20') {
    return {
      cutoffDate: cutoff, startDate: '', excludeCutoffDay: true,
      includeLiquidity: true, includePending: true, includeAllowance: true,
      uncertain: {}, oneOffAmounts: {}, extraIncome: 0, view: 'current'
    };
  }
  function defaultState() {
    return {
      version: 1,
      // App vacía por defecto: los datos reales se cargan con Ajustes → Importar copia (JSON).
      balances: { cash: 0, card: 0 },
      settings: { nextCutoffDate: '2027-02-20' },
      recurringIncome: [],
      pendingIncome: [],
      uncertainIncome: [],
      subscriptions: [],
      oneOffPlannedExpenses: [],
      goals: [],
      transactions: [],
      notes: [{
        id: 'n-bienvenida',
        title: 'Bienvenido a MarioCash',
        content: 'Para cargar tus datos: Ajustes (engranaje) → Importar copia (JSON).\nPara empezar de cero: toca tu dinero actual arriba y pon tus saldos, y añade lo demás con el botón +.',
        updatedAt: new Date().toISOString()
      }],
      simulator: defaultSim('2027-02-20')
    };
  }

  const schedule = (x) => ({ freq: x.freq === 'week' ? 'week' : 'month', weekday: clamp(parseInt(x.weekday, 10) || 0, 0, 7), billingDay: clamp(parseInt(x.billingDay, 10) || 20, 1, 31) });
  const isNum = (n) => typeof n === 'number' && isFinite(n);
  const acc = (a) => (a === 'card' ? 'card' : 'cash');

  function normalize(raw) {
    const d = defaultState();
    if (!raw || typeof raw !== 'object') return d;
    const arr = (x) => (Array.isArray(x) ? x : []);
    const s = {
      version: 1,
      balances: {
        cash: isNum(raw.balances?.cash) ? round2(raw.balances.cash) : d.balances.cash,
        card: isNum(raw.balances?.card) ? round2(raw.balances.card) : d.balances.card
      },
      settings: {
        nextCutoffDate: isValidISO(raw.settings?.nextCutoffDate) ? raw.settings.nextCutoffDate : d.settings.nextCutoffDate
      },
      pendingIncome: arr(raw.pendingIncome).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Sin título'), amount: round2(x.amount),
        targetAccount: acc(x.targetAccount), category: x.category === 'project' ? 'project' : 'personal'
      })),
      uncertainIncome: arr(raw.uncertainIncome).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Sin título'), amount: round2(x.amount),
        probabilityNote: String(x.probabilityNote || ''), targetAccount: acc(x.targetAccount)
      })),
      // freq: 'week' | 'month' · weekday: 1 (lunes) a 7, 0 = sin día fijo · billingDay: día del mes
      recurringIncome: arr(raw.recurringIncome).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Ingreso'), amount: round2(Math.abs(x.amount)), ...schedule(x),
        account: acc(x.account), active: x.active !== false, startDate: isValidISO(x.startDate) ? x.startDate : '',
        // lastPaid: último cobro ya recibido · endDate: deja de cobrarse ese día
        lastPaid: isValidISO(x.lastPaid) ? x.lastPaid : todayISO(), endDate: isValidISO(x.endDate) ? x.endDate : ''
      })),
      subscriptions: arr(raw.subscriptions).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Sin título'), amount: round2(x.amount),
        isApprox: !!x.isApprox, ...schedule(x), active: x.active !== false,
        // probable = gasto habitual sin importe ni día exactos (salir, caprichos…)
        probable: !!x.probable && !x.planned,
        // planned = suscripción aún no confirmada; startDate = cuándo empezaría a cobrarse (aprox.)
        planned: !!x.planned, startDate: isValidISO(x.startDate) ? x.startDate : '',
        // lastPaid: último pago ya descontado (se cobran solos) · endDate: el plan termina ese día
        lastPaid: isValidISO(x.lastPaid) ? x.lastPaid : todayISO(), endDate: isValidISO(x.endDate) ? x.endDate : '', account: x.account === 'cash' ? 'cash' : 'card'
      })),
      oneOffPlannedExpenses: arr(raw.oneOffPlannedExpenses).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Sin título'), amount: round2(x.amount),
        isApprox: !!x.isApprox, activeInSim: x.activeInSim !== false
      })),
      // metas: compras o ahorros con fecha ({ kind: 'buy' | 'save' })
      goals: arr(raw.goals).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Sin título'), amount: round2(Math.abs(x.amount)),
        date: isValidISO(x.date) ? x.date : todayISO(), kind: x.kind === 'save' ? 'save' : 'buy', active: x.active !== false,
        icon: String(x.icon || ''),
        // mode: 'days' = en unos días (fecha fija) · 'plan' = hasta el fin del plan (sigue a la fecha de corte)
        mode: x.mode === 'plan' ? 'plan' : 'days',
        // aportaciones (negativas = dinero sacado)
        contribs: arr(x.contribs).filter((k) => k && isNum(k.amount)).map((k) => ({ id: String(k.id || uid()), date: isValidISO(k.date) ? k.date : todayISO(), amount: round2(k.amount), label: String(k.label || 'Aportación') }))
      })),
      transactions: arr(raw.transactions).filter((x) => x && isNum(x.amount)).map((x) => ({
        id: String(x.id || uid()), date: isValidISO(x.date) ? x.date : todayISO(), title: String(x.title || ''),
        amount: round2(Math.abs(x.amount)), type: x.type === 'income' ? 'income' : 'expense', account: acc(x.account),
        tag: x.tag === 'project' ? 'project' : 'personal',
        ...(x.sourceAction ? { sourceAction: String(x.sourceAction) } : {}),
        ...(x.restore && typeof x.restore === 'object' ? { restore: x.restore } : {}),
        ...(x.link && x.link.goal ? { link: { goal: String(x.link.goal), contrib: String(x.link.contrib) } } : {}),
        ...(x.createdAt ? { createdAt: String(x.createdAt) } : {})
      })),
      notes: arr(raw.notes).filter(Boolean).map((x) => ({
        id: String(x.id || uid()), title: String(x.title || 'Nota'), content: String(x.content || ''),
        updatedAt: String(x.updatedAt || new Date().toISOString())
      })),
      simulator: Object.assign(defaultSim(raw.settings?.nextCutoffDate || d.settings.nextCutoffDate), raw.simulator && typeof raw.simulator === 'object' ? raw.simulator : {})
    };
    // Versiones anteriores: la paga era un ajuste aparte, o se apuntó como un ingreso suelto
    if (!Array.isArray(raw.recurringIncome)) {
      const paga = s.transactions.find((t) => t.type === 'income' && /^(mi )?paga( semanal| de la semana)?$/i.test(t.title.trim()));
      const amount = isNum(raw.settings?.weeklyAllowance) && raw.settings.weeklyAllowance > 0 ? round2(raw.settings.weeklyAllowance) : paga ? paga.amount : 0;
      if (amount > 0) s.recurringIncome.push({ id: 'paga', title: 'Paga semanal', amount, freq: 'week', weekday: 0, billingDay: 20, account: acc(raw.settings?.allowanceTarget), active: true, startDate: '', lastPaid: todayISO(), endDate: '' });
    }
    const sim = s.simulator;
    if (!isValidISO(sim.cutoffDate)) sim.cutoffDate = s.settings.nextCutoffDate;
    if (sim.startDate && !isValidISO(sim.startDate)) sim.startDate = '';
    sim.extraIncome = isNum(sim.extraIncome) ? clamp(sim.extraIncome, 0, 100000) : 0;
    if (!['conservative', 'current', 'optimistic'].includes(sim.view)) sim.view = 'current';
    if (sim.incomeMode !== 'have') sim.incomeMode = 'expected';
    if (!sim.uncertain || typeof sim.uncertain !== 'object') sim.uncertain = {};
    if (!sim.oneOffAmounts || typeof sim.oneOffAmounts !== 'object') sim.oneOffAmounts = {};
    ['excludeCutoffDay', 'includeLiquidity', 'includePending', 'includeAllowance'].forEach((k) => { sim[k] = sim[k] !== false; });
    const uIds = new Set(s.uncertainIncome.map((x) => x.id));
    Object.keys(sim.uncertain).forEach((k) => { if (!uIds.has(k)) delete sim.uncertain[k]; });
    const oIds = new Set(s.oneOffPlannedExpenses.map((x) => x.id));
    Object.keys(sim.oneOffAmounts).forEach((k) => { if (!oIds.has(k) || !isNum(sim.oneOffAmounts[k])) delete sim.oneOffAmounts[k]; });
    return s;
  }

  let storageOK = true, memoryStore = null;
  function storageGet() { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { storageOK = false; return memoryStore; } }
  function storageSet(v) { try { localStorage.setItem(STORAGE_KEY, v); } catch (e) { storageOK = false; memoryStore = v; } }
  function load() {
    const raw = storageGet();
    if (!raw) { const d = defaultState(); storageSet(JSON.stringify(d)); return d; }
    try { return normalize(JSON.parse(raw)); } catch (e) { return defaultState(); }
  }
  let state = load();
  const save = () => storageSet(JSON.stringify(state));

  /* ---------------- Estado de UI ---------------- */
  const ui = {
    view: 'inicio',
    homeTab: 'pending',
    hide: (() => { try { return localStorage.getItem(STORAGE_KEY + '_hide') === '1'; } catch (e) { return false; } })(),
    costTab: 'subs',
    fixTab: 'out',
    toolsTab: 'notes',
    planTab: 'goals',
    tweaks: new Set(),   // cambios de prueba en Metas (no tocan los datos)
    lastTotal: null,
    calc: { splitTotal: '', splitPeople: 2, price: 4.99, users: 50, commission: 15 }
  };
  let deferredInstallPrompt = null;

  /* ---------------- Derivados ---------------- */
  const liquidity = () => round2(state.balances.cash + state.balances.card);
  /* ---------------- Huchas ----------------
     Lo aportado a una meta sigue en tu saldo, pero apartado:
     disponible = saldo − apartado. A la meta solo le falta el resto. */
  const goalSaved = (g) => clamp(sumBy(g.contribs || []), 0, g.amount);
  const goalLeft = (g) => round2(g.amount - goalSaved(g));
  const reserved = () => sumBy(state.goals, goalSaved);
  const available = () => round2(liquidity() - reserved());
  const openGoals = () => state.goals.filter((g) => goalLeft(g) > 0).sort((a, b) => dayNum(a.date) - dayNum(b.date));

  /** Costes seguros y activos. */
  const activeSubs = () => state.subscriptions.filter((s) => s.active && !s.planned && !s.probable);
  /** Costes probables activos: salir, caprichos… Sin día de cobro. */
  const probableSubs = () => state.subscriptions.filter((s) => s.probable);
  const plannedSubs = () => state.subscriptions.filter((s) => s.planned);
  const activeIncome = () => state.recurringIncome.filter((x) => x.active);

  const WEEKDAYS = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const weekdayOf = (n) => ((n + 3) % 7) + 1;          // el día 0 (1-1-1970) fue jueves
  const isoOf = (n) => { const d = new Date(n * 86400000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
  const isoAddDays = (iso, n) => isoOf(dayNum(iso) + n);
  /** Equivalente mensual: un año tiene 52 semanas y 12 meses. */
  const perMonth = (x) => (x.freq === 'week' ? (x.amount * 52) / 12 : x.amount);
  const incomeMonthly = () => sumBy(activeIncome(), perMonth);
  const monthlyTotal = () => round2(sumBy(activeSubs(), perMonth) + sumBy(probableSubs().filter((s) => s.active), perMonth));
  const freqText = (x) => (x.probable ? 'Más o menos' : x.freq === 'week' ? (x.weekday ? `Cada ${WEEKDAYS[x.weekday]}` : 'Cada semana') : `Cada mes, día ${x.billingDay}`);

  /* ---------------- Calendario de cobros y pagos ----------------
     Cada ingreso y coste fijo guarda `lastPaid`: el último cobro o pago ya hecho
     (o el día desde el que se empezó a contar). Lo siguiente sale de ahí, así que
     nada se cuenta dos veces: un pago hecho deja de aparecer en el plan. */
  const lastOf = (x) => (isValidISO(x.lastPaid) ? x.lastPaid : todayISO());
  const later = (a, b) => (dayNum(a) >= dayNum(b) ? a : b);

  /** Fechas de cobro o pago después de `after` y hasta `until`.
   *  - excludeUntil: no cuenta lo que cae justo en `until` (el día de corte).
   *  - endDate: la suscripción termina ese día; el último pago es el anterior,
   *    que ya cubre hasta ese día, así que nunca hay pago en la fecha de fin. */
  function datesOf(x, afterISO, untilISO, excludeUntil = false) {
    const weekNoDay = x.freq === 'week' && !x.weekday;
    let a = dayNum(afterISO);
    if (x.startDate && dayNum(x.startDate) - 1 > a) a = dayNum(x.startDate) - (weekNoDay ? 7 : 1);
    let u = dayNum(untilISO) - (excludeUntil ? 1 : 0);
    if (x.endDate) u = Math.min(u, dayNum(x.endDate) - 1);
    if (u <= a) return [];
    if (x.freq !== 'week') return billingDates(isoOf(a + 1), isoOf(u), x.billingDay, false);
    const out = [];
    for (let n = weekNoDay ? a + 7 : a + 1 + ((x.weekday - weekdayOf(a + 1) + 7) % 7); n <= u; n += 7) out.push(isoOf(n));
    return out;
  }
  /** Un coste probable no tiene día: se reparte semana a semana según los días que falten. */
  function spread(x, startISO, endISO) {
    const s = dayNum(subFrom(x, startISO)), e = Math.min(dayNum(endISO), x.endDate ? dayNum(x.endDate) : Infinity), perDay = (perMonth(x) * 12) / 365, out = [];
    let paid = 0;
    for (let n = s + 7; n - 7 < e; n += 7) { const day = Math.min(n, e), total = round2(perDay * (day - s)); out.push({ day, amount: round2(total - paid) }); paid = total; }
    return out;
  }
  const subFrom = (s, from) => (s.startDate && dayNum(s.startDate) > dayNum(from) ? s.startDate : from);
  /** Cobros previstos de un ingreso. Los atrasados (ya debían haber llegado) cuentan desde hoy. */
  const incomeEvents = (x, start, end, excl = state.simulator.excludeCutoffDay) => {
    const s = dayNum(start), t = dayNum(todayISO());
    return datesOf(x, lastOf(x), end, excl).map((d) => ({ day: Math.max(dayNum(d), s), date: d, amount: x.amount, late: dayNum(d) <= t }));
  };
  /** Pagos previstos de un coste. Los ya hechos no salen: se cobran solos al llegar su día. */
  const costEvents = (x, start, end, excl = state.simulator.excludeCutoffDay) => (x.probable ? spread(x, start, end)
    : datesOf(x, later(lastOf(x), isoAddDays(start, -1)), end, excl).map((d) => ({ day: dayNum(d), date: d, amount: x.amount })));
  const nextDate = (x) => datesOf(x, lastOf(x), isoAddDays(todayISO(), 400))[0] || null;
  const sumEvents = (list, fn) => sumBy(list.flatMap(fn));
  const times = (n, word = 'cobro') => `${n} ${word}${n === 1 ? '' : 's'}`;

  /** Próximo cargo mensual y todo lo fijo que se paga hasta ese día. */
  function nextCharges() {
    const first = (list) => list.map(nextDate).filter(Boolean).sort((a, b) => dayNum(a) - dayNum(b))[0] || null;
    const date = first(activeSubs().filter((s) => s.freq !== 'week')) || first(activeSubs());
    return { date, total: date ? sumEvents(activeSubs(), (s) => costEvents(s, todayISO(), date, false)) : 0 };
  }

  /** Cobra solos los costes fijos cuyo día ya ha llegado. Devuelve los movimientos creados. */
  function processDue() {
    const t = todayISO(), made = [];
    state.subscriptions.forEach((s) => {
      if (!s.active || s.planned || s.probable) return;
      datesOf(s, lastOf(s), t).forEach((d) => {
        made.push(applyTx({ title: s.title, amount: s.amount, type: 'expense', account: s.account, tag: 'personal', date: d, sourceAction: 'auto', link: { fixed: s.id, prev: lastOf(s) } }));
        s.lastPaid = d;
      });
    });
    if (made.length) save();
    return made;
  }

  const simStart = () => state.simulator.startDate || todayISO();
  const oneOffSimAmount = (o) => (isNum(state.simulator.oneOffAmounts[o.id]) ? state.simulator.oneOffAmounts[o.id] : o.amount);
  function uncertainSim(u) {
    const c = state.simulator.uncertain[u.id] || {};
    return { on: !!c.on, amount: isNum(c.amount) ? c.amount : u.amount };
  }

  /** Próximos cuatro días 20, para elegir el corte de un toque. */
  function quickCutoffs() {
    const out = [];
    let from = isoAddDays(todayISO(), 1);
    while (out.length < 4) { const d = nextBillingDate(from, CUTOFF_DAY); out.push({ iso: d, label: fmtDate(d, false) }); from = isoAddDays(d, 1); }
    return out;
  }

  /* ---------------- Plan ----------------
     Un único cálculo para Metas y Simulador: los dos parten de buildPlan,
     así que para el mismo día dan siempre las mismas cifras. */
  const goalDate = (g) => (g.mode === 'plan' ? state.simulator.cutoffDate : g.date);
  const goalEvent = (g) => ({ id: g.id, day: dayNum(goalDate(g)), amount: -goalLeft(g), label: g.title, key: 'goal:' + g.id });
  const goalsUntil = (end) => state.goals.filter((g) => g.active && goalLeft(g) > 0 && dayNum(goalDate(g)) <= dayNum(end));
  const goalHorizon = (date) => (dayNum(date) <= dayNum(state.simulator.cutoffDate) ? state.simulator.cutoffDate : nextBillingDate(date, CUTOFF_DAY));
  const fmtDay = (n) => fmtDate(isoAddDays(todayISO(), n - dayNum(todayISO())), false);
  const countsExpected = () => state.simulator.incomeMode !== 'have';

  /** mode: 'current' (tu plan) | 'conservative' (sin dudas ni extras) | 'optimistic' (todo lo dudoso, sin probables).
   *  Lo que tienes y lo previsto se separan en `group` para poder enseñarlos aparte. */
  function buildPlan(end, { mode = 'current', tweaks = ui.tweaks, goals = true } = {}) {
    const sim = state.simulator, startISO = simStart(), s = dayNum(startISO), e = dayNum(end), parts = [], events = [];
    const expected = countsExpected();
    if (sim.includeLiquidity) parts.push({ key: 'cash', label: 'Dinero disponible', group: 'have', amount: available(), sub: reserved() > 0 ? `${eur(liquidity())} menos ${eur(reserved())} apartados para metas` : `Efectivo ${eur(state.balances.cash)} · Tarjeta ${eur(state.balances.card)}` });
    if (expected) {
      if (sim.includePending && state.pendingIncome.length) parts.push({ key: 'pending', label: `Pendiente seguro (${state.pendingIncome.length})`, group: 'expected', amount: sumBy(state.pendingIncome) });
      state.uncertainIncome.forEach((u) => {
        const c = uncertainSim(u);
        const on = mode === 'optimistic' || (mode === 'current' && (c.on || tweaks.has('unc:' + u.id)));
        if (on) parts.push({ key: 'unc:' + u.id, label: u.title, sub: 'En duda', group: 'expected', amount: c.amount, warn: true });
      });
      if (mode !== 'conservative' && sim.extraIncome > 0) parts.push({ key: 'extra', label: 'Ingresos extra (app)', sub: 'Estimación', group: 'expected', amount: round2(sim.extraIncome) });
      if (sim.includeAllowance) activeIncome().forEach((x) => incomeEvents(x, startISO, end).forEach((v) => events.push({ ...v, label: x.title, key: 'in:' + x.id })));
    }
    state.subscriptions.forEach((x) => {
      if (!x.active || tweaks.has('sub:' + x.id) || (x.probable && mode === 'optimistic')) return;
      costEvents(x, startISO, end).forEach((v) => events.push({ ...v, amount: -v.amount, label: x.title, key: 'sub:' + x.id }));
    });
    // los gastos puntuales no tienen fecha: se cuentan al final del plazo
    state.oneOffPlannedExpenses.forEach((o) => { if (o.activeInSim && !tweaks.has('one:' + o.id)) events.push({ day: e, amount: -oneOffSimAmount(o), label: o.title, key: 'one:' + o.id }); });
    if (goals) goalsUntil(end).forEach((g) => events.push(goalEvent(g)));
    return { start: s, end: e, startISO, endISO: end, valid: e > s, opening: sumBy(parts), parts, events };
  }

  /** Resultado del plan con lo necesario para pintarlo: saldo final, punto más bajo,
   *  lo que falta para no bajar de 0, ritmo y líneas de desglose. */
  function planResult(mode = 'current', end = state.simulator.cutoffDate) {
    const p = buildPlan(end, { mode });
    const r = MarioPlan.analyze(p);
    const lines = new Map();
    p.events.forEach((v) => {
      const l = lines.get(v.key) || { label: v.label, key: v.key, amount: 0, n: 0, late: 0, days: [] };
      l.amount = round2(l.amount + v.amount); l.n++; if (v.late) l.late++; l.days.push(v.day);
      lines.set(v.key, l);
    });
    const subOf = (l) => {
      const id = l.key.split(':')[1];
      if (l.key.startsWith('in:')) return `Previsto · ${times(l.n)}${l.late ? ` · ${l.late} sin cobrar aún` : ''}`;
      if (l.key.startsWith('goal:')) { const g = findById('goals', id); return `Meta · ${fmtDate(goalDate(g), false)}${goalSaved(g) > 0 ? ` · ya aportados ${eur(goalSaved(g))}` : ''}`; }
      if (l.key.startsWith('one:')) return 'Gasto puntual';
      const x = findById('subscriptions', id);
      if (x.probable) return `Probable · unos ${num(-l.amount / x.amount, 1)} ${x.freq === 'week' ? 'semanas' : 'meses'} × ${eur(x.amount)}`;
      return `${x.planned ? 'Planeado · ' : ''}${times(l.n, 'pago')} × ${eur(x.amount)}${l.n <= 4 ? ' · ' + l.days.map(fmtDay).join(', ') : ''}`;
    };
    const all = [...lines.values()].map((l) => ({ ...l, sub: subOf(l) }));
    const have = sumBy(p.parts.filter((x) => x.group === 'have'));
    const inLines = [...p.parts, ...all.filter((l) => l.amount > 0)];
    const outLines = all.filter((l) => l.amount < 0).map((l) => ({ ...l, amount: -l.amount }));
    return {
      ...p, ...r, mode, weeks: weeksInfo(p.startISO, end), inLines, outLines,
      have, expected: round2(sumBy(inLines) - have), totalIn: sumBy(inLines), totalOut: sumBy(outLines)
    };
  }

  /** Cambios posibles para cubrir lo que falta, con lo que aporta cada uno hasta el corte. */
  function tweakOptions(end) {
    const start = simStart(), out = [];
    if (countsExpected()) state.uncertainIncome.forEach((u) => { const c = uncertainSim(u); if (!c.on) out.push({ key: 'unc:' + u.id, label: u.title, sub: 'Si al final te llega', gain: c.amount }); });
    state.oneOffPlannedExpenses.forEach((o) => { if (o.activeInSim) out.push({ key: 'one:' + o.id, label: o.title, sub: 'Si no haces este gasto', gain: oneOffSimAmount(o) }); });
    state.subscriptions.filter((x) => x.active).forEach((x) => {
      const ev = costEvents(x, start, end);
      out.push({ key: 'sub:' + x.id, label: x.title, sub: x.probable ? 'Si no gastas en esto' : `${x.planned ? 'Si no lo coges' : 'Si lo pausas'} · ${times(ev.length, 'pago')}`, gain: sumBy(ev) });
    });
    return out.filter((o) => o.gain > 0);
  }
  const simulate = (mode) => planResult(mode);


  /* ---------------- Movimientos y deshacer ---------------- */
  function applyTx({ title, amount, type, account, tag, sourceAction, restore, link, date }) {
    amount = round2(Math.abs(amount));
    account = acc(account);
    state.balances[account] = round2(state.balances[account] + (type === 'income' ? 1 : -1) * amount);
    const tx = { id: uid(), date: isValidISO(date) ? date : todayISO(), title, amount, type, account, tag: tag === 'project' ? 'project' : 'personal', createdAt: new Date().toISOString() };
    if (sourceAction) tx.sourceAction = sourceAction;
    if (restore) tx.restore = restore;
    if (link) tx.link = link;
    state.transactions.unshift(tx);
    if (state.transactions.length > 2000) state.transactions.length = 2000;
    save();
    return tx;
  }

  /** Anula un movimiento: devuelve el saldo, la partida de la que salió y la aportación a la meta. */
  function revertTx(tx) {
    state.balances[tx.account] = round2(state.balances[tx.account] + (tx.type === 'income' ? -1 : 1) * tx.amount);
    state.transactions = state.transactions.filter((t) => t !== tx);
    const r = tx.restore;
    if (r && Array.isArray(state[r.collection]) && r.item && !state[r.collection].some((x) => x.id === r.item.id)) {
      const a = state[r.collection];
      a.splice(clamp(r.index ?? a.length, 0, a.length), 0, r.item);
    }
    if (tx.link?.goal) {
      // la meta puede seguir viva o estar guardada dentro de la compra que la cerró
      [...state.goals, ...state.transactions.map((t) => t.restore?.item)].forEach((g) => {
        if (g && g.id === tx.link.goal && g.contribs) g.contribs = g.contribs.filter((x) => x.id !== tx.link.contrib);
      });
    }
    // Un cobro anulado vuelve a estar pendiente. Un pago automático anulado no se repite:
    // se entiende que ese mes no se cobró.
    if (tx.link?.fixed && tx.sourceAction === 'income-got') {
      const x = findById('recurringIncome', tx.link.fixed);
      if (x && isValidISO(tx.link.prev)) x.lastPaid = tx.link.prev;
    }
    save();
  }
  function undoLast() {
    const tx = state.transactions[0];
    if (!tx) { toast('No hay movimientos que deshacer', 'info'); return; }
    revertTx(tx); render();
    toast(`Deshecho: <b>${esc(tx.title)}</b>`, 'info');
  }

  /** Dinero que entra y se aparta para una meta. Si sobra, el resto queda disponible. */
  function incomeToGoal(g, { amount, title, account, tag, sourceAction = 'goal-add', restore }) {
    const part = Math.min(amount, goalLeft(g));
    const contrib = { id: uid(), date: todayISO(), amount: round2(part), label: title };
    g.contribs.push(contrib);
    return applyTx({ title, amount, type: 'income', account, tag, sourceAction, restore, link: { goal: g.id, contrib: contrib.id } });
  }
  function goalToast(g, amount, undo) {
    const left = goalLeft(g);
    toast(left > 0 ? `<b>+${eur(amount)}</b> para ${esc(g.title)}. Quedan ${eur(left)}` : `¡<b>${esc(g.title)}</b> cubierto! Ya lo tienes todo`, 'pos', undo ? { undo: true } : {});
  }
  function takeFrom(collection, id) {
    const a = state[collection];
    const index = a.findIndex((x) => x.id === id);
    if (index < 0) return null;
    const [item] = a.splice(index, 1);
    return { collection, item, index };
  }
  const findById = (coll, id) => state[coll].find((x) => x.id === id);

  /* ---------------- Toasts ---------------- */
  function toast(html, type = 'pos', opts = {}) {
    const root = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="t-ico">${type === 'neg' ? I.arrowUp : type === 'info' ? I.info : I.check}</span><span class="t-msg">${html}</span>${opts.undo ? `<button class="btn btn-ghost" data-toast-undo>Deshacer</button>` : ''}`;
    root.appendChild(el);
    while (root.children.length > 2) root.firstElementChild.remove();
    const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 230); };
    const timer = setTimeout(kill, opts.duration || 3400);
    el.querySelector('[data-toast-undo]')?.addEventListener('click', () => { clearTimeout(timer); kill(); undoLast(); });
  }

  /* ---------------- Hojas inferiores (sheets) ---------------- */
  let sheetState = null;
  const isTouch = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  function openSheet({ title, body, onMount, onClose }) {
    closeSheet(true);
    const root = document.getElementById('sheet-root');
    const bd = document.createElement('div');
    bd.className = 'sheet-backdrop';
    bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grab"></div><div class="sheet-head"><h3>${esc(title)}</h3><button class="icon-btn sm" data-sheet-close aria-label="Cerrar">${I.x}</button></div><div class="sheet-body">${body}</div></div>`;
    root.appendChild(bd);
    sheetState = { el: bd, onClose };
    bd.addEventListener('click', (e) => { if (e.target === bd || e.target.closest('[data-sheet-close]')) closeSheet(); });
    const sheet = bd.querySelector('.sheet');
    if (onMount) onMount(sheet);
    const af = sheet.querySelector('[data-autofocus]');
    if (af && !isTouch()) setTimeout(() => af.focus(), 60);
    sheet.querySelectorAll('input.range').forEach(paintRange);
    sheet.querySelectorAll('.big-amount input').forEach(fitAmount);
    return sheet;
  }
  function closeSheet(immediate = false) {
    if (!sheetState) return;
    const { el, onClose } = sheetState;
    sheetState = null;
    if (onClose) onClose();
    if (immediate) { el.remove(); return; }
    el.classList.add('closing');
    el.querySelector('.sheet')?.classList.add('closing');
    setTimeout(() => el.remove(), 220);
  }
  function confirmSheet({ title, message, okLabel = 'Confirmar', danger = false }) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };
      openSheet({
        title,
        body: `<p>${message}</p><div class="row-btns"><button class="btn btn-ghost" data-c="no">Cancelar</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-c="yes">${esc(okLabel)}</button></div>`,
        onClose: () => finish(false),
        onMount: (s) => {
          s.querySelector('[data-c="no"]').addEventListener('click', () => closeSheet());
          s.querySelector('[data-c="yes"]').addEventListener('click', () => { finish(true); closeSheet(); });
        }
      });
    });
  }

  /* ---------------- Piezas de UI ---------------- */
  const segRadio = (name, options, value, cls = '') =>
    `<div class="seg ${cls}">${options.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${v === value ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
  const switchEl = (attrs, checked, cls = '') => `<label class="switch ${cls}"><input type="checkbox" ${attrs} ${checked ? 'checked' : ''}><span class="track"></span></label>`;
  const amtClass = (n) => (n >= 0 ? 'pos' : 'neg');
  /** El campo de importe grande crece con lo que escribes, con el € pegado. */
  function fitAmount(inp) {
    const len = (inp.value || inp.placeholder || '0').length;
    inp.style.width = `${Math.max(1, len) * 0.62 + 0.3}em`;
  }
  function paintRange(r) {
    const min = parseFloat(r.min) || 0, max = parseFloat(r.max) || 100, v = parseFloat(r.value) || 0;
    r.style.setProperty('--p', `${((v - min) / (max - min || 1)) * 100}%`);
  }

  /** Mini gráfico de evolución del saldo (a partir del historial). */
  function sparkline() {
    let bal = liquidity();
    const pts = [bal];
    for (const t of state.transactions.slice(0, 30)) { bal = round2(bal - (t.type === 'income' ? t.amount : -t.amount)); pts.push(bal); }
    pts.reverse();
    if (pts.length < 2) pts.unshift(pts[0]);
    const W = 400, H = 78;
    let min = Math.min(...pts), max = Math.max(...pts);
    if (max - min < 1) { max += 1; min -= 1; }
    const xy = pts.map((v, i) => [(i / (pts.length - 1)) * W, 10 + (1 - (v - min) / (max - min)) * (H - 26)]);
    let d = `M${xy[0][0]},${xy[0][1]}`;
    for (let i = 0; i < xy.length - 1; i++) {
      const p0 = xy[i - 1] || xy[i], p1 = xy[i], p2 = xy[i + 1], p3 = xy[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="spf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B6BF0" stop-opacity=".34"/><stop offset="1" stop-color="#2B6BF0" stop-opacity="0"/></linearGradient>
        <linearGradient id="sps" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2B6BF0" stop-opacity=".4"/><stop offset="1" stop-color="#1B4FCB"/></linearGradient>
      </defs>
      <path d="${d} L${W},${H} L0,${H} Z" fill="url(#spf)"/>
      <path d="${d}" fill="none" stroke="url(#sps)" stroke-width="2" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }

  /* ---------------- Navegación ---------------- */
  const VIEWS = [
    { id: 'inicio', label: 'Inicio', icon: I.home },
    { id: 'costes', label: 'Fijos', long: 'Costes e ingresos', icon: I.swap },
    { id: 'plan', label: 'Plan', icon: I.target },
    { id: 'notas', label: 'Notas', icon: I.note }
  ];
  function isIOS() { const ua = navigator.userAgent || ''; return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }

  /** Traduce enlaces antiguos (#simulador, #caja…) a la sección actual. */
  function resolveView(id) {
    if (id === 'simulador') ui.planTab = 'sim';
    if (id === 'metas') ui.planTab = 'goals';
    const alias = { simulador: 'plan', metas: 'plan', caja: 'inicio', suscripciones: 'costes', calculadora: 'notas' };
    id = alias[id] || id;
    return VIEWS.some((v) => v.id === id) ? id : 'inicio';
  }

  function renderChrome() {
    document.getElementById('header').innerHTML = `
      <div class="brand"><img src="icons/icon.svg" alt="" width="38" height="38">
        <div class="brand-text"><small>${greeting()}, Mario</small><strong>Mario<span>Cash</span></strong></div></div>
      <nav class="top-tabs" aria-label="Secciones">${VIEWS.map((v) => `<button data-nav="${v.id}" class="${ui.view === v.id ? 'on' : ''}">${v.long || v.label}</button>`).join('')}</nav>
      <div class="header-actions">
        <button class="btn btn-green btn-sm desk-only" data-action="fab">${I.plus}Añadir</button>
        <button class="icon-btn" data-action="settings" aria-label="Ajustes" title="Ajustes">${I.settings}</button>
      </div>`;
    // La barra se crea una vez y luego solo se actualiza, para que el indicador se deslice
    const bar = document.getElementById('tabbar');
    if (!bar.firstElementChild) {
      const tb = (v) => `<button data-nav="${v.id}" aria-label="${v.long || v.label}">${v.icon}<span>${v.label}</span></button>`;
      bar.innerHTML = '<i class="tab-ind" aria-hidden="true"></i>' + tb(VIEWS[0]) + tb(VIEWS[1])
        + `<button class="fab" data-action="fab" aria-label="Añadir">${I.plus}</button>` + tb(VIEWS[2]) + tb(VIEWS[3]);
    }
    const pos = VIEWS.findIndex((v) => v.id === ui.view);
    bar.style.setProperty('--i', pos < 2 ? pos : pos + 1);
    bar.querySelectorAll('[data-nav]').forEach((b) => {
      const on = b.dataset.nav === ui.view;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  function greeting() {
    const h = new Date().getHours();
    return h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
  }

  function setView(id) {
    id = resolveView(id);
    const changed = ui.view !== id;
    ui.view = id;
    try { if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id); } catch (e) { /* visor */ }
    render(changed);
    if (changed) window.scrollTo(0, 0);
  }

  function render(animate = false) {
    renderChrome();
    const map = { inicio: viewHome, costes: viewCosts, plan: viewPlan, notas: viewTools };
    const el = document.getElementById('view');
    el.innerHTML = `<div class="${animate ? 'view' : ''}">${map[ui.view]()}</div>`;
    el.querySelectorAll('input.range').forEach(paintRange);
    countUp();
  }

  /** Animación del saldo principal cuando cambia. */
  function countUp() {
    const el = document.querySelector('[data-count]');
    const total = liquidity();
    const from = ui.lastTotal;
    ui.lastTotal = total;
    if (!el || ui.hide || from === null || from === total) return;
    const t0 = performance.now(), dur = 650;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.innerHTML = moneyHTML(from + (total - from) * e);
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* =========================================================
     INICIO
     ========================================================= */
  function viewHome() {
    const { cash, card } = state.balances;
    const total = liquidity();
    const pendingSum = sumBy(state.pendingIncome);
    const doubtSum = sumBy(state.uncertainIncome);
    const nc = nextCharges();
    const free = round2(total - nc.total);
    const t = ui.homeTab;

    const left = `
      <section class="hero">
        <div class="hero-top">
          <button class="hero-eye" data-action="toggle-hide" aria-label="${ui.hide ? 'Mostrar saldo' : 'Ocultar saldo'}">${ui.hide ? I.eyeOff : I.eye}</button>
          <div class="hero-label">Dinero actual</div>
          <span class="hero-date">${fmtDate(todayISO(), false)}</span>
        </div>
        <button class="hero-amount ${total < 0 ? 'neg' : ''} ${ui.hide ? 'hidden-amt' : ''}" data-action="edit-balances" ${ui.hide ? '' : 'data-count'} aria-label="Cuadrar saldos">${ui.hide ? '••••<span class="dec"> €</span>' : moneyHTML(total)}</button>
        ${reserved() > 0 ? `<div class="hero-sub">Disponible <b>${ui.hide ? '•••' : eur(available())}</b> · Metas <b>${ui.hide ? '•••' : eur(reserved())}</b></div>` : ''}
        <div class="acc-pills">
          <button class="acc-pill" data-action="edit-balances"><span><i></i>Efectivo</span><b>${ui.hide ? '•••' : eur(cash)}</b></button>
          <button class="acc-pill" data-action="edit-balances"><span><i class="card"></i>Tarjeta</span><b>${ui.hide ? '•••' : eur(card)}</b></button>
        </div>
        ${state.transactions.length ? sparkline() : '<div class="hero-pad"></div>'}
      </section>

      <div class="actions">
        <button class="action pos" data-action="add" data-kind="income"><span class="circ">${I.arrowDown}</span>Ingreso</button>
        <button class="action neg" data-action="add" data-kind="expense"><span class="circ">${I.arrowUp}</span>Gasto</button>
        <button class="action lav" data-action="add" data-kind="pending"><span class="circ">${I.clock}</span>Pendiente</button>
        <button class="action warn" data-action="add" data-kind="doubt"><span class="circ">${I.help}</span>En duda</button>
      </div>

      <div class="tiles">
        <button class="tile" data-action="home-tab" data-v="pending"><small>Con lo seguro</small><b>${eurShort(total + pendingSum)}</b><span class="pos">+${eurShort(pendingSum)}</span></button>
        <button class="tile" data-action="home-tab" data-v="doubt"><small>Con lo dudoso</small><b>${eurShort(total + pendingSum + doubtSum)}</b><span class="warn">+${eurShort(doubtSum)}</span></button>
        <button class="tile" data-nav="costes"><small>Tras el ${nc.date ? fmtDate(nc.date, false) : 'día 20'}</small><b class="${amtClass(free)}">${eurShort(free)}</b><span>−${eurShort(nc.total)} costes</span></button>
      </div>
      ${homeGoal()}`;

    let list = '';
    if (t === 'pending') {
      list = `<div class="panel">
        <div class="panel-head"><h3>Llegará casi seguro</h3><span class="item-amt pos">+${eur(pendingSum)}</span></div>
        <ul class="list">${state.pendingIncome.map((p) => `
          <li class="item" data-row="${esc(p.id)}">
            <span class="item-ico lav">${initial(p.title)}</span>
            <div class="item-main tap" data-action="edit-item" data-coll="pendingIncome" data-id="${esc(p.id)}"><b>${esc(p.title)}</b><small>${ACCOUNTS[p.targetAccount]} · ${TAGS[p.category]}</small></div>
            <div class="item-side">
              <span class="item-amt pos">+${eur(p.amount)}</span>
              <div class="item-act">
                <button class="mini ok" data-action="collect" data-coll="pendingIncome" data-id="${esc(p.id)}" aria-label="Sí, cobrado" title="Sí, cobrado">${I.check}Cobrado</button>
                <button class="mini no" data-action="drop" data-coll="pendingIncome" data-id="${esc(p.id)}" aria-label="No, quitar" title="No, quitar">${I.x}</button>
              </div>
            </div>
          </li>`).join('') || '<li class="empty">Nada pendiente. Todo cobrado ✨</li>'}</ul>
        <button class="add-row" data-action="add" data-kind="pending">${I.plus}Añadir pendiente</button>
      </div>`;
    } else if (t === 'doubt') {
      list = `<div class="panel">
        <div class="panel-head"><h3>No se sabe si llegará</h3><span class="item-amt warn">~${eur(doubtSum)}</span></div>
        <ul class="list">${state.uncertainIncome.map((u) => `
          <li class="item" data-row="${esc(u.id)}">
            <span class="item-ico warn">?</span>
            <div class="item-main tap" data-action="edit-item" data-coll="uncertainIncome" data-id="${esc(u.id)}"><b>${esc(u.title)}</b><small>${ACCOUNTS[u.targetAccount]}${u.probabilityNote ? ' · ' + esc(u.probabilityNote) : ' · en duda'}</small></div>
            <div class="item-side">
              <span class="item-amt warn">${eur(u.amount)}</span>
              <div class="item-act">
                <button class="mini ok" data-action="collect" data-coll="uncertainIncome" data-id="${esc(u.id)}" aria-label="Sí, ha llegado" title="Sí, ha llegado">${I.check}Llegó</button>
                <button class="mini no" data-action="drop" data-coll="uncertainIncome" data-id="${esc(u.id)}" aria-label="No llegará" title="No llegará">${I.x}</button>
              </div>
            </div>
          </li>`).join('') || '<li class="empty">Sin partidas en duda.</li>'}</ul>
        <button class="add-row" data-action="add" data-kind="doubt">${I.plus}Añadir dinero en duda</button>
      </div>`;
    } else {
      const txs = state.transactions.slice(0, 7);
      list = `<div class="panel">
        <div class="panel-head"><h3>Últimos movimientos</h3>
          <span>${state.transactions.length ? `<button class="link" data-action="undo">${I.undo}Deshacer</button>` : ''}${state.transactions.length > 7 ? `<button class="link" data-action="all-moves">Ver todo</button>` : ''}</span></div>
        <ul class="list">${txs.map(txItem).join('') || '<li class="empty">Aún no hay movimientos. Pulsa <b>+</b> para añadir el primero.</li>'}</ul>
      </div>`;
    }

    const veil = ui.hide ? 'veil' : '';
    const right = `
      <div class="seg" role="tablist">
        <button class="${t === 'pending' ? 'on' : ''}" data-action="home-tab" data-v="pending">Pendiente <span class="cnt">${state.pendingIncome.length}</span></button>
        <button class="${t === 'doubt' ? 'on' : ''}" data-action="home-tab" data-v="doubt">En duda <span class="cnt">${state.uncertainIncome.length}</span></button>
        <button class="${t === 'moves' ? 'on' : ''}" data-action="home-tab" data-v="moves">Movimientos</button>
      </div>
      ${list}`;
    return `<div class="split ${veil}"><div class="col-main">${left}</div><div class="col-side">${right}</div></div>`;
  }

  /** Meta más próxima, con acceso directo para aportar. */
  function homeGoal() {
    const list = openGoals();
    if (!list.length) return '';
    const g = list[0], pct = g.amount ? (goalSaved(g) / g.amount) * 100 : 0;
    return `<div class="home-goal">
      <button class="hg-main" data-action="open-goal" data-id="${esc(g.id)}"><span class="item-ico lav">${goalIcon(g)}</span>
        <span class="hg-text"><b>${esc(g.title)}</b><small><span class="amt">${eurShort(goalSaved(g))} de ${eurShort(g.amount)}</span></small><span class="bar"><i class="saved" style="width:${pct}%"></i></span></span></button>
      <button class="btn btn-green btn-sm" data-action="contribute" data-id="${esc(g.id)}">Aportar</button>
    </div>`;
  }

  function txItem(t) {
    const inc = t.type === 'income';
    return `<li class="item tap" data-action="edit-tx" data-id="${esc(t.id)}">
      <span class="item-ico ${inc ? 'pos' : 'neg'}">${inc ? I.arrowDown : I.arrowUp}</span>
      <div class="item-main"><b>${esc(t.title)}</b><small>${fmtDate(t.date, false)} · ${ACCOUNTS[t.account]} · ${t.link ? 'para una meta' : TAGS[t.tag]}</small></div>
      <span class="item-amt ${inc ? 'pos' : ''}">${inc ? '+' : '−'}${eur(t.amount)}</span>
    </li>`;
  }

  /* =========================================================
     COSTES E INGRESOS
     ========================================================= */
  function viewCosts() {
    const t = ui.fixTab;
    return `<div class="seg plan-tabs">
        <button class="${t === 'out' ? 'on' : ''}" data-action="fix-tab" data-v="out">Costes</button>
        <button class="${t === 'in' ? 'on' : ''}" data-action="fix-tab" data-v="in">Ingresos</button>
      </div>${t === 'out' ? viewOut() : viewIn()}`;
  }

  function viewIn() {
    const list = state.recurringIncome, inM = incomeMonthly(), bal = round2(inM - monthlyTotal()), t = todayISO(), cut = state.simulator.cutoffDate;
    const ev = activeIncome().flatMap((x) => incomeEvents(x, t, cut)), late = ev.filter((v) => v.late);
    const month = t.slice(0, 7), got = state.transactions.filter((x) => x.sourceAction === 'income-got' && x.date.startsWith(month));
    const left = `
      <section class="hero plain" style="padding-bottom:20px">
        <div class="hero-label">Ingresos fijos al mes</div>
        <div class="hero-amount ${inM > 0 ? 'pos-c' : ''}">${moneyHTML(inM)}</div>
        <div class="hero-sub">Costes <b>${eur(monthlyTotal())}</b> · Balance <b class="${amtClass(bal)}">${eurSigned(bal)}</b></div>
      </section>
      <div class="tiles">
        <div class="tile"><small>Recibido en ${MONTHS[Number(month.slice(5)) - 1]}</small><b class="pos">${eurShort(sumBy(got))}</b><span>${times(got.length)}</span></div>
        <div class="tile"><small>Previsto al ${fmtDate(cut, false)}</small><b>${eurShort(sumBy(ev))}</b><span>${times(ev.length)}</span></div>
        <div class="tile"><small>Sin cobrar</small><b class="${late.length ? 'warn' : ''}">${late.length ? eurShort(sumBy(late)) : '—'}</b><span>${late.length ? 'ya debía llegar' : 'al día'}</span></div>
      </div>`;
    const status = (x) => {
      const d = nextDate(x);
      if (!d) return x.endDate ? `Terminó el ${fmtDate(x.endDate, false)}` : '';
      return dayNum(d) <= dayNum(t) ? `<em class="warn">Sin cobrar · ${fmtDate(d, false)}</em>` : `Próximo: ${fmtDate(d, false)}`;
    };
    const right = `<div class="panel"><ul class="list">${list.map((x) => `
        <li class="item ${x.active ? '' : 'off'}">
          <span class="item-ico pos">${I.arrowDown}</span>
          <div class="item-main tap" data-action="edit-cost" data-kind="income" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><small>${freqText(x)}${x.active ? ' · ' + status(x) : ' · en pausa'}</small></div>
          <div class="item-side"><span class="item-amt pos">+${eur(x.amount)}</span>
            ${x.active && nextDate(x) ? `<button class="mini ok" data-action="collect-income" data-id="${esc(x.id)}">${I.check}Cobrado</button>` : ''}</div>
          ${switchEl(`data-action="toggle-fixed" data-kind="income" data-id="${esc(x.id)}" aria-label="Contar ${esc(x.title)}"`, x.active)}
        </li>`).join('') || '<li class="empty"><b>¿Qué cobras siempre?</b>Pon tu paga u otro ingreso, por semana o por mes, y el plan contará todos los cobros.</li>'}</ul>
        <button class="add-row" data-action="add-cost" data-kind="income">${I.plus}Añadir ingreso fijo</button></div>
      <p class="sheet-foot">Pulsa <b>Cobrado</b> cuando te llegue: se suma a tu saldo y ese cobro deja de contar como previsto.</p>`;
    return `<div class="split"><div class="col-main">${left}</div><div class="col-side">${right}</div></div>`;
  }

  /** Marca como recibido el siguiente cobro de un ingreso fijo. */
  function collectSheet(id) {
    const x = findById('recurringIncome', id), d = x && nextDate(x);
    if (!d) return;
    const lateBy = dayNum(todayISO()) - dayNum(d);
    openSheet({
      title: `Cobrar ${x.title}`,
      body: `<form class="form" data-form="collect" data-id="${esc(id)}" autocomplete="off">
        <p class="hint">Cobro del <b>${fmtDate(d)}</b>${lateBy > 0 ? `, que ya debía haber llegado` : lateBy < 0 ? `, que llega por adelantado` : ''}. Pon lo que te ha llegado de verdad.</p>
        <div class="big-amount pos"><input name="amount" type="text" inputmode="decimal" value="${esc(toInputNum(x.amount))}" aria-label="Importe recibido" data-autofocus></div>
        <div class="field"><span>Entra en</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], x.account, 'sm')}</div>
        <button class="btn btn-green btn-block" type="submit">${I.check}Cobrado</button>
      </form>`
    });
  }

  function viewOut() {
    const monthly = monthlyTotal(), inM = incomeMonthly(), bal = round2(inM - monthly), t = todayISO(), cut = state.simulator.cutoffDate;
    const fixedM = sumBy(activeSubs(), perMonth), probM = round2(monthly - fixedM), plannedM = sumBy(plannedSubs().filter((s) => s.active), perMonth);
    const months = bal < 0 ? Math.max(0, available()) / -bal : Infinity;
    const counted = [...activeSubs(), ...probableSubs().filter((s) => s.active)];
    const tab = ui.costTab;
    // cada coste tiene su color, el mismo en la barra y en la lista
    const shades = ['#1F66F0', '#0A7D6F', '#7A55E8', '#A85E00', '#CB2C63', '#0A74A8', '#5A6B85'];
    const shadeOf = (s) => { const i = counted.indexOf(s); return i < 0 ? '#7A8BA8' : shades[i % shades.length]; };
    const unit = (s) => `<span class="unit">/${s.freq === 'week' ? 'sem' : 'mes'}</span>`;
    const toggle = (s) => switchEl(`data-action="toggle-fixed" data-kind="sub" data-id="${esc(s.id)}" aria-label="Contar ${esc(s.title)}"`, s.active);

    const left = `
      <section class="hero plain" style="padding-bottom:20px">
        <div class="hero-label">Costes al mes</div>
        <div class="hero-amount">${moneyHTML(monthly)}</div>
        <div class="hero-sub">Ingresos <b>${eur(inM)}</b> · Balance <b class="${amtClass(bal)}">${eurSigned(bal)}</b></div>
        ${probM > 0 || plannedM > 0 ? `<div class="note-chip warn-chip">${[probM > 0 && `${eurShort(probM)} son probables`, plannedM > 0 && `+${eurShort(plannedM)} planeados`].filter(Boolean).join(' · ')}</div>` : ''}
        <div class="stack-bar" aria-hidden="true">${counted.map((s) => `<span style="flex:${perMonth(s)};background:${shadeOf(s)}"></span>`).join('')}</div>
      </section>
      <div class="tiles">
        <div class="tile"><small>Tu dinero dura</small><b class="${months >= 1 ? 'pos' : 'neg'}">${months === Infinity ? 'Sin límite' : `${months.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} meses`}</b><span>a este ritmo</span></div>
        <div class="tile"><small>Hasta ${fmtDate(cut, false)}</small><b>${eurShort(sumEvents(counted, (s) => costEvents(s, t, cut)))}</b><span>en costes</span></div>
        <div class="tile"><small>Puntuales</small><b>${eurShort(sumBy(state.oneOffPlannedExpenses))}</b><span>${state.oneOffPlannedExpenses.length} previstos</span></div>
      </div>`;

    const row = (s, kind) => `
        <li class="item ${s.active ? '' : 'off'}">
          <span class="item-ico tint" style="--c:${shadeOf(s)}">${initial(s.title)}</span>
          <div class="item-main tap" data-action="edit-cost" data-kind="${kind}" data-id="${esc(s.id)}"><b>${esc(s.title)}</b><small>${freqText(s)}${s.startDate ? ' · desde ' + fmtDate(s.startDate, false) : ''}${s.endDate ? ' · hasta ' + fmtDate(s.endDate, false) : ''}${s.active ? '' : ' · en pausa'}</small></div>
          <span class="item-amt">${s.isApprox || s.probable ? '~' : ''}${eur(s.amount)}${unit(s)}</span>
          ${toggle(s)}
        </li>`;
    const lists = {
      subs: () => `<div class="panel"><ul class="list">${state.subscriptions.filter((s) => !s.planned && !s.probable).map((s) => row(s, 'sub')).join('') || '<li class="empty">Sin costes fijos.</li>'}</ul>
        <button class="add-row" data-action="add-cost" data-kind="sub">${I.plus}Añadir coste fijo</button></div>`,
      probable: () => `<div class="panel"><ul class="list">${probableSubs().map((s) => row(s, 'probable')).join('') || '<li class="empty"><b>¿En qué se te suele ir el dinero?</b>Salir, caprichos, transporte… Pon más o menos cuánto, por semana o por mes.</li>'}</ul>
        <button class="add-row" data-action="add-cost" data-kind="probable">${I.plus}Añadir coste probable</button></div>`,
      future: () => `<div class="panel"><div class="panel-head"><h3>Suscripciones que quizá cojas</h3></div><ul class="list">${plannedSubs().map((s) => `
        <li class="item ${s.active ? '' : 'off'}">
          <span class="item-ico warn">${I.calendar}</span>
          <div class="item-main tap" data-action="edit-cost" data-kind="planned" data-id="${esc(s.id)}"><b>${esc(s.title)}</b><small>Desde ~${fmtDate(s.startDate || t, false)}</small></div>
          <div class="item-side"><span class="item-amt">${s.isApprox ? '~' : ''}${eur(s.amount)}${unit(s)}</span>
            <button class="mini ok" data-action="confirm-sub" data-id="${esc(s.id)}">${I.check}Confirmar</button></div>
          ${toggle(s)}
        </li>`).join('') || '<li class="empty">Ninguna planeada.</li>'}</ul>
        <button class="add-row" data-action="add-cost" data-kind="planned">${I.plus}Añadir planeada</button></div>
        <div class="panel"><div class="panel-head"><h3>Gastos de una sola vez</h3></div><ul class="list">${state.oneOffPlannedExpenses.map((o) => `
        <li class="item ${o.activeInSim ? '' : 'off'}">
          <span class="item-ico neg">${I.zap}</span>
          <div class="item-main tap" data-action="edit-cost" data-kind="oneoff" data-id="${esc(o.id)}"><b>${esc(o.title)}</b><small>${o.activeInSim ? 'Cuenta en el plan' : 'Fuera del plan'}</small></div>
          <div class="item-side"><span class="item-amt">${o.isApprox ? '~' : ''}${eur(o.amount)}</span>
            <button class="mini pay" data-action="pay-oneoff" data-id="${esc(o.id)}">Pagar</button></div>
        </li>`).join('') || '<li class="empty">Ninguno previsto.</li>'}</ul>
        <button class="add-row" data-action="add-cost" data-kind="oneoff">${I.plus}Añadir gasto puntual</button></div>`
    };
    const tabs = [['subs', 'Fijos', state.subscriptions.length - plannedSubs().length - probableSubs().length], ['probable', 'Probables', probableSubs().length], ['future', 'Previstos', plannedSubs().length + state.oneOffPlannedExpenses.length]];
    const right = `<div class="seg">${tabs.map(([k, l, n]) => `<button class="${tab === k ? 'on' : ''}" data-action="cost-tab" data-v="${k}">${l} <span class="cnt">${n}</span></button>`).join('')}</div>${lists[tab]()}`;
    return `<div class="split"><div class="col-main">${left}</div><div class="col-side">${right}</div></div>`;
  }

  /* =========================================================
     PLAN: METAS + SIMULADOR
     ========================================================= */
  function viewPlan() {
    const t = ui.planTab, m = state.simulator.incomeMode;
    return `<div class="seg plan-tabs">
        <button class="${t === 'goals' ? 'on' : ''}" data-action="plan-tab" data-v="goals">Metas</button>
        <button class="${t === 'sim' ? 'on' : ''}" data-action="plan-tab" data-v="sim">Simulador</button>
      </div>
      <div class="seg sm money-mode" role="group" aria-label="Con qué dinero cuentas">
        <button class="${m === 'have' ? 'on' : ''}" data-action="income-mode" data-v="have">Solo lo que tengo</button>
        <button class="${m !== 'have' ? 'on' : ''}" data-action="income-mode" data-v="expected">Con lo previsto</button>
      </div>${t === 'goals' ? viewGoals() : viewSim()}`;
  }

  /** Selector de fecha de corte, común a Metas y Simulador. */
  function cutoffPicker() {
    const cut = state.simulator.cutoffDate, q = quickCutoffs(), custom = !q.some((x) => x.iso === cut);
    return `<div class="seg dates">${q.map((x) => `<button class="${cut === x.iso ? 'on' : ''}" data-action="sim-cutoff" data-v="${x.iso}">${x.label}</button>`).join('')}
      <span class="date-other ${custom ? 'on' : ''}">${custom ? fmtDate(cut, false) : I.calendar}<input type="date" data-sim="cutoffDate" value="${esc(cut)}" aria-label="Otra fecha de corte"></span></div>`;
  }

  /** Cuánto hay que ganar de más al día, a la semana y al mes. */
  function paceHTML(stages) {
    const s = stages[0], p = MarioPlan.pace(s.perDay);
    const cell = (v, l) => `<div><b>${eur(v)}</b><small>${l}</small></div>`;
    const later = stages.slice(1, 2).map((x) => `Después, hasta el ${fmtDay(x.to)}, te basta con ${eur(MarioPlan.pace(x.perDay).day)} al día.`).join(' ');
    return `<div class="pace">${cell(p.day, 'al día')}${cell(p.week, 'a la semana')}${cell(p.month, 'al mes')}</div>
      <p class="pace-note">Ganando esto de más hasta el ${fmtDay(s.to)} (${s.days} día${s.days === 1 ? '' : 's'}) llegas sin bajar de 0 €.${later ? ' ' + later : ''}</p>`;
  }

  function goalsResult() {
    const end = state.simulator.cutoffDate;
    if (dayNum(end) <= dayNum(simStart())) return null;
    const all = planResult('current', end), input = buildPlan(end, { goals: false }), goals = goalsUntil(end);
    return {
      end, goals, input, all,
      base: MarioPlan.analyze(input),
      split: MarioPlan.splitByGoal(input, goals.map((g) => ({ id: g.id, day: dayNum(goalDate(g)), amount: goalLeft(g), label: g.title })))
    };
  }

  const GOAL_ICONS = { bag: 'Compra', phone: 'Móvil', laptop: 'Ordenador', game: 'Juegos', shirt: 'Ropa', plane: 'Viaje', bike: 'Transporte', gift: 'Regalo', piggy: 'Ahorro' };
  const goalIcon = (g) => I[GOAL_ICONS[g.icon] ? g.icon : g.kind === 'save' ? 'piggy' : 'bag'];

  /** Situación de una meta aunque esté pausada o después del corte:
   *  lo aportado, lo que ya cubre el plan, lo que falta y los días que quedan. */
  function goalStatus(g) {
    const date = goalDate(g), end = goalHorizon(date), saved = goalSaved(g), left = goalLeft(g);
    const days = Math.max(1, dayNum(date) - dayNum(todayISO()));
    if (dayNum(end) <= dayNum(simStart()) || left <= 0) return { saved, plan: 0, missing: left, days, date };
    const goals = [...goalsUntil(end).filter((x) => x.id !== g.id), g].map((x) => ({ id: x.id, day: dayNum(goalDate(x)), amount: goalLeft(x), label: x.title }));
    const s = MarioPlan.splitByGoal(buildPlan(end, { goals: false }), goals).find((x) => x.id === g.id);
    return { saved, plan: s.covered, missing: s.missing, days, date };
  }
  function goalBar(g, s, cls = '') {
    const w = (n) => (g.amount ? clamp((n / g.amount) * 100, 0, 100) : 0);
    return `<span class="bar ${cls}"><i class="saved" style="width:${w(s.saved)}%"></i><i class="plan" style="width:${w(s.plan)}%"></i></span>`;
  }

  /** Cabecera común de Metas y Simulador: mismas cifras, distinto protagonista. */
  function planHero(r, lead) {
    if (!r || !r.valid) return '<section class="hero plain"><div class="hero-label">Elige una fecha de corte futura</div><div class="hero-pad"></div></section>';
    const cut = fmtDate(r.endISO, false), short = r.missing > 0, low = r.margin < r.balance;
    const split = countsExpected() ? `Tienes <b>${eur(r.have)}</b> · Previsto <b class="pos">+${eur(r.expected)}</b>` : `Solo con lo que tienes: <b>${eur(r.have)}</b>`;
    const head = lead === 'goals'
      ? `<div class="hero-label">${short ? `Te faltan para llegar al ${cut}` : `Puedes gastar hasta el ${cut}`}</div>
        <div class="hero-amount ${short ? 'neg' : 'pos-c'}">${moneyHTML(short ? r.missing : r.margin)}</div>
        <div class="hero-sub">Saldo el ${cut}: <b class="${amtClass(r.balance)}">${eurSigned(r.balance)}</b></div>`
      : `<div class="hero-label">Saldo previsto el ${fmtDate(r.endISO)}</div>
        <div class="hero-amount ${r.balance < 0 ? 'neg' : 'pos-c'}">${moneyHTML(r.balance)}</div>
        ${short ? `<div class="note-chip neg">Para no bajar de 0 te faltan ${eur(r.missing)}</div>` : `<div class="note-chip pos">No bajas de 0 en todo el plazo</div>`}`;
    return `<section class="hero plain goal-hero">${head}
      <div class="hero-sub">${split}</div>
      ${low ? `<p class="pace-note">Tu día más justo es el ${fmtDay(r.lowDay)}: ${eurSigned(r.margin)}.</p>` : ''}
      ${short && lead === 'goals' ? paceHTML(r.stages) : ''}
    </section>`;
  }
  function goalCard(g) {
    const s = goalStatus(g), left = goalLeft(g);
    const late = dayNum(goalDate(g)) > dayNum(state.simulator.cutoffDate);
    const status = left <= 0 ? '<em class="pos">Cubierta</em>' : s.missing > 0 ? `<em class="neg">Faltan ${eurShort(s.missing)}</em>` : '<em class="pos">Te llega con tu plan</em>';
    return `<li class="goal ${g.active ? '' : 'off'}">
      <button class="goal-main" data-action="open-goal" data-id="${esc(g.id)}">
        <span class="goal-top"><span class="item-ico lav">${goalIcon(g)}</span>
          <span class="goal-name"><b>${esc(g.title)}</b><small>${g.mode === 'plan' ? 'Fin del plan · ' : ''}${fmtDate(goalDate(g), false)}${!g.active ? ' · en pausa' : late ? ' · tras el corte' : left > 0 ? ` · ${times(s.days, 'día')}` : ''}</small></span>
          <span class="goal-price"><b>${eurShort(g.amount)}</b>${status}</span></span>
        ${goalBar(g, s)}
      </button>
      <div class="goal-foot"><span>Aportado <b>${eurShort(s.saved)}</b></span>
        ${left > 0 ? `<button class="mini ok" data-action="contribute" data-id="${esc(g.id)}">${I.plus}Aportar</button>` : `<button class="mini ok" data-action="goal-done" data-id="${esc(g.id)}">${I.check}${g.kind === 'save' ? 'Conseguido' : 'Comprado'}</button>`}</div>
    </li>`;
  }

  function viewGoals() {
    const r = goalsResult(), sim = state.simulator, saved = reserved();
    const counting = !countsExpected() ? [sim.includeLiquidity && 'dinero disponible'] : [
      sim.includeLiquidity && 'dinero disponible',
      sim.extraIncome > 0 && 'ingresos extra',
      sim.includePending && 'pendiente',
      sim.includeAllowance && activeIncome().length > 0 && 'ingresos fijos',
      state.uncertainIncome.some((u) => uncertainSim(u).on) && 'algo en duda'
    ].filter(Boolean);
    const trial = r ? tweakOptions(r.end).filter((o) => ui.tweaks.has(o.key)) : [];
    const left = `${planHero(r && r.all, 'goals')}
      ${trial.length ? `<div class="trial"><span>Probando ${trial.length} cambio${trial.length === 1 ? '' : 's'}: +${eurShort(sumBy(trial, (o) => o.gain))}</span><button class="link" data-action="tweaks-clear">Quitar</button></div>` : ''}
      <div class="label-row first"><h4>Llegar hasta el</h4></div>
      ${cutoffPicker()}`;
    const cards = [...state.goals].sort((a, b) => dayNum(a.date) - dayNum(b.date)).map(goalCard).join('');
    const right = `
      <div class="label-row first"><h4>Tus metas</h4>${saved > 0 ? `<span class="label-val">${eurShort(saved)} apartados</span>` : ''}</div>
      ${cards ? `<ul class="goals">${cards}</ul><button class="add-goal" data-action="edit-goal">${I.plus}Añadir meta</button>`
        : `<div class="panel"><div class="empty"><b>¿Qué te quieres comprar?</b>Pon el precio y la fecha. Verás cuánto te falta y podrás ir aportando hasta cubrirlo.</div><button class="add-row" data-action="edit-goal">${I.plus}Añadir meta</button></div>`}
      <div class="row-btns">
        <button class="btn btn-ghost btn-sm" data-action="tweaks">${I.sliders}Probar cambios</button>
        <button class="btn btn-ghost btn-sm" data-action="goal-steps">${I.list}Paso a paso</button>
      </div>
      <button class="counting" data-action="goal-sources"><span>Contando con: <b>${counting.join(', ') || 'nada'}</b></span><em>Cambiar</em></button>
      ${state.recurringIncome.length ? '' : '<button class="counting" data-action="add-cost" data-kind="income"><span>¿Cobras una paga u otro ingreso fijo?</span><em>Añadir</em></button>'}`;
    return `<div class="split"><div class="col-main">${left}</div><div class="col-side">${right}</div></div>`;
  }

  function viewSim() {
    const sim = state.simulator;
    const res = { conservative: simulate('conservative'), current: simulate('current'), optimistic: simulate('optimistic') };
    const r = res[sim.view];
    const got = r.valid ? activeIncome().flatMap((x) => incomeEvents(x, simStart(), sim.cutoffDate)) : [];

    const left = `
      ${planHero(r, 'sim')}
      <div class="scen" role="tablist">
        ${[['conservative', 'Conservador'], ['current', 'Tu plan'], ['optimistic', 'Optimista']].map(([m, l]) => `
          <button class="${sim.view === m ? 'on' : ''}" data-action="sim-view" data-v="${m}"><small>${l}</small><b class="${amtClass(res[m].balance)}">${eurSigned(res[m].balance).replace(',00', '')}</b></button>`).join('')}
      </div>
      <div class="row-btns">
        <button class="btn btn-ghost btn-sm" data-action="sim-breakdown">${I.list}Ver desglose</button>
        <button class="btn btn-ghost btn-sm" data-action="sim-options">${I.settings}Opciones</button>
      </div>`;

    const chip = (on, attrs, label, val, tone = 'pos') => `<button class="tchip ${tone} ${on ? 'on' : ''}" ${attrs} aria-pressed="${on}"><span class="t"><span>${label}</span><b>${val}</b></span><span class="dot">${I.check}</span></button>`;
    const right = `
      <div class="label-row first"><h4>Fecha de corte</h4></div>
      ${cutoffPicker()}

      <div class="label-row"><h4>Qué entra en tu plan</h4>${state.oneOffPlannedExpenses.length || state.uncertainIncome.length ? '<button class="link" data-action="sim-adjust">Ajustar importes</button>' : ''}</div>
      <div class="tgrid ${countsExpected() ? '' : 'have-only'}">
        ${chip(sim.includeLiquidity, 'data-action="sim-toggle" data-k="includeLiquidity"', 'Dinero disponible', eurShort(available()))}
        ${chip(sim.includePending, 'data-action="sim-toggle" data-k="includePending"', 'Pendiente', eurShort(sumBy(state.pendingIncome)))}
        ${activeIncome().length ? chip(sim.includeAllowance, 'data-action="sim-toggle" data-k="includeAllowance"', `Ingresos fijos · ${got.length}`, eurShort(sumBy(got))) : chip(false, 'data-action="add-cost" data-kind="income"', 'Ingresos fijos', 'Añadir')}
        ${state.uncertainIncome.map((u) => { const c = uncertainSim(u); return chip(c.on, `data-action="sim-unc" data-id="${esc(u.id)}"`, esc(u.title), eurShort(c.amount), 'warn'); }).join('')}
      </div>

      ${probableSubs().length ? `<div class="label-row"><h4>Costes probables</h4></div>
      <div class="tgrid">
        ${probableSubs().map((s) => chip(s.active, `data-action="sim-planned" data-id="${esc(s.id)}"`, esc(s.title), `−${eurShort(s.amount)}/${s.freq === 'week' ? 'sem' : 'mes'}`, 'neg')).join('')}
      </div>` : ''}

      ${plannedSubs().length ? `<div class="label-row"><h4>Costes planeados</h4></div>
      <div class="tgrid">
        ${plannedSubs().map((s) => chip(s.active, `data-action="sim-planned" data-id="${esc(s.id)}"`, `${esc(s.title)} · ${fmtDate(s.startDate || todayISO(), false)}`, `−${eurShort(s.amount)}/${s.freq === 'week' ? 'sem' : 'mes'}`, 'neg')).join('')}
      </div>` : ''}

      ${state.goals.length ? `<div class="label-row"><h4>Metas</h4></div>
      <div class="tgrid">
        ${state.goals.map((g) => chip(g.active, `data-action="goal-toggle" data-id="${esc(g.id)}"`, `${esc(g.title)} · ${fmtDate(goalDate(g), false)}`, dayNum(goalDate(g)) <= dayNum(sim.cutoffDate) ? '−' + eurShort(goalLeft(g)) : 'tras el corte', 'neg')).join('')}
      </div>` : ''}

      <div class="label-row"><h4>Gastos puntuales</h4></div>
      <div class="tgrid">
        ${state.oneOffPlannedExpenses.map((o) => chip(o.activeInSim, `data-action="sim-oneoff" data-id="${esc(o.id)}"`, esc(o.title), '−' + eurShort(oneOffSimAmount(o)), 'neg')).join('') || '<span class="muted" style="font-size:13px">Añádelos en Costes.</span>'}
      </div>

      <div class="label-row"><h4>Ingresos extra de tu app</h4></div>
      <div class="stepper">
        <button class="icon-btn" data-action="extra-step" data-d="-25" aria-label="Menos">${I.minus}</button>
        <div class="val">${eur(sim.extraIncome)}<small>en todo el periodo</small></div>
        <button class="icon-btn" data-action="extra-step" data-d="25" aria-label="Más">${I.plus}</button>
      </div>
`;
    return `<div class="split"><div class="col-main">${left}</div><div class="col-side">${right}</div></div>`;
  }

  /* =========================================================
     NOTAS Y HERRAMIENTAS
     ========================================================= */
  function viewTools() {
    const t = ui.toolsTab;
    let body = '';
    if (t === 'notes') {
      const notes = [...state.notes].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
      body = `<div class="panel"><ul class="list">${notes.map((n) => `
        <li class="item tap" data-action="edit-note" data-id="${esc(n.id)}">
          <span class="item-ico lav">${I.note}</span>
          <div class="item-main"><b>${esc(n.title)}</b><small>${esc((n.content || 'Sin contenido').split('\n')[0])}</small></div>
          <span class="muted" style="font-size:12px;white-space:nowrap">${fmtStamp(n.updatedAt)}</span>
        </li>`).join('') || '<li class="empty">Sin notas todavía.</li>'}</ul>
        <button class="add-row" data-action="edit-note">${I.plus}Nueva nota</button></div>`;
    } else {
      const c = ui.calc;
      body = `<div class="box">
        <h3>${I.users}Dividir una cuenta</h3>
        <div class="form-row">
          <label class="field"><span>Total (€)</span><input class="input num" type="text" inputmode="decimal" placeholder="0,00" data-calc="splitTotal" value="${esc(toInputNum(c.splitTotal))}"></label>
          <div class="field"><span>Personas</span><div class="stepper"><button class="icon-btn sm" data-action="calc-step" data-d="-1" aria-label="Menos">${I.minus}</button><span class="val">${c.splitPeople}</span><button class="icon-btn sm" data-action="calc-step" data-d="1" aria-label="Más">${I.plus}</button></div></div>
        </div>
        <div id="calc-split" style="margin-top:10px">${calcSplitResults()}</div>
      </div>
      <div class="box">
        <h3>${I.zap}Suscripciones de tu app</h3>
        <div class="form-row" style="grid-template-columns:1fr 1fr 1fr">
          <label class="field"><span>Precio/mes</span><input class="input num" type="text" inputmode="decimal" data-calc="price" value="${esc(toInputNum(c.price))}"></label>
          <label class="field"><span>Usuarios</span><input class="input num" type="text" inputmode="numeric" data-calc="users" value="${esc(String(c.users))}"></label>
          <label class="field"><span>Comisión %</span><input class="input num" type="text" inputmode="decimal" data-calc="commission" value="${esc(toInputNum(c.commission))}"></label>
        </div>
        <div id="calc-subs" style="margin-top:10px">${calcSubsResults()}</div>
      </div>`;
    }
    return `<div class="narrow">
      <div class="seg" style="margin-top:6px">
        <button class="${t === 'notes' ? 'on' : ''}" data-action="tools-tab" data-v="notes">Notas</button>
        <button class="${t === 'split' ? 'on' : ''}" data-action="tools-tab" data-v="split">Repartos</button>
      </div>
      ${body}
    </div>`;
  }

  function fmtStamp(iso) { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]}`; }

  function calcSplitResults() {
    const c = ui.calc;
    const t = parseAmount(c.splitTotal), p = parseInt(c.splitPeople, 10);
    if (!isFinite(t) || !(p > 0)) return '<div class="stat"><small>Por persona</small><b class="muted">—</b></div>';
    const each = Math.floor((t / p) * 100) / 100;
    const rem = round2(t - each * p);
    return `<div class="stat"><small>Por persona</small><b>${eur(each)}</b><span>${p} persona${p === 1 ? '' : 's'}${rem > 0 ? ` · sobran ${eur(rem)}` : ''}</span></div>`;
  }
  function calcSubsResults() {
    const c = ui.calc;
    const price = parseAmount(c.price), users = parseInt(c.users, 10) || 0, com = parseAmount(c.commission);
    const monthly = monthlyTotal();
    if (!(price > 0) || !isFinite(com) || com < 0 || com >= 100) return '<div class="note-chip neg">Revisa precio y comisión (0–99 %)</div>';
    const perUser = price * (1 - com / 100);
    const net = round2(perUser * users);
    const need = monthly > 0 ? Math.ceil(monthly / perUser - 1e-9) : 0;
    const diff = round2(net - monthly);
    return `<div class="grid2">
      <div class="stat"><small>Ingreso neto/mes</small><b class="pos">${eur(net)}</b><span>${eur(perUser)} por usuario</span></div>
      <div class="stat"><small>Usuarios para cubrir</small><b class="lav">${need}</b><span>tus ${eur(monthly)}/mes</span></div>
      <div class="stat wide"><small>Resultado mensual</small><b class="${amtClass(diff)}">${eurSigned(diff)}</b><span>${diff >= 0 ? 'Cubres tus costes' : 'Aún no cubres tus costes'}</span></div>
    </div>`;
  }

  /* =========================================================
     HOJAS (formularios)
     ========================================================= */
  const MONEY_KINDS = {
    expense: { label: 'Gasto', tone: 'neg', btn: 'Añadir gasto', hint: 'Sale dinero ahora de tu efectivo o tarjeta.', ph: 'Ej. Cena con amigos', acc: 'Pagado con' },
    income: { label: 'Ingreso', tone: 'pos', btn: 'Añadir ingreso', hint: 'Entra dinero ahora en tu efectivo o tarjeta.', ph: 'Ej. Regalo de la tía', acc: 'Entra en' },
    pending: { label: 'Pendiente', tone: 'lav', btn: 'Guardar pendiente', hint: 'Dinero que casi seguro te llegará. Cuando lo cobres, márcalo con ✓.', ph: 'Ej. Me debe Pablo', acc: 'Llegará a' },
    doubt: { label: 'En duda', tone: 'warn', btn: 'Guardar en duda', hint: 'Dinero que no sabes si llegará. Solo cuenta en el escenario optimista.', ph: 'Ej. Venta de la consola', acc: 'Llegaría a' }
  };

  function addMoneySheet(kind = 'expense') {
    const quick = activeIncome().slice(0, 3);
    openSheet({
      title: 'Añadir',
      body: `<form class="form" data-form="money" autocomplete="off">
        ${segRadio('kind', Object.entries(MONEY_KINDS).map(([k, v]) => [k, v.label]), kind, 'sm')}
        <div class="big-amount" id="m-amount"><input name="amount" type="text" inputmode="decimal" placeholder="0" aria-label="Importe" data-autofocus></div>
        <div class="quick" id="m-quick">${quick.map((x, i) => `<button type="button" data-fill="${i}">${esc(x.title)} · ${eur(x.amount)}</button>`).join('')}</div>
        <p class="hint" id="m-hint"></p>
        <label class="field"><span>Concepto</span><input class="input" name="title" maxlength="80" required></label>
        <div class="field"><span id="m-acc">Cuenta</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], 'cash')}</div>
        <div class="field" id="m-tag"><span>Etiqueta</span>${segRadio('tag', [['personal', 'Personal'], ['project', 'Proyecto']], 'personal', 'sm')}</div>
        <div class="field" id="m-rep"><span>¿Se repite?</span>${segRadio('repeat', [['', 'No'], ['week', 'Cada semana'], ['month', 'Cada mes']], '', 'sm')}</div>
        ${openGoals().length ? `<div class="field" id="m-goal"><span>Apartar para una meta</span><div class="choices"><label><input type="radio" name="goal" value="" checked><span>Ninguna</span></label>${openGoals().map((g) => `<label><input type="radio" name="goal" value="${esc(g.id)}"><span>${esc(g.title)}</span></label>`).join('')}</div></div>` : ''}
        <button class="btn btn-primary btn-block" type="submit" id="m-submit">Añadir</button>
      </form>`,
      onMount: (s) => {
        const f = s.querySelector('form');
        const sync = () => {
          const k = f.kind.value, cfg = MONEY_KINDS[k];
          s.querySelector('#m-amount').className = `big-amount ${cfg.tone}`;
          s.querySelector('#m-hint').textContent = cfg.hint;
          s.querySelector('#m-acc').textContent = cfg.acc;
          s.querySelector('#m-submit').textContent = cfg.btn;
          s.querySelector('#m-tag').style.display = k === 'doubt' ? 'none' : '';
          s.querySelector('#m-quick').style.display = k === 'income' && quick.length ? '' : 'none';
          s.querySelector('#m-rep').style.display = k === 'income' ? '' : 'none';
          const mg = s.querySelector('#m-goal');
          if (mg) mg.style.display = k === 'income' ? '' : 'none';
          f.title.placeholder = cfg.ph;
        };
        f.addEventListener('change', (e) => { if (e.target.name === 'kind') sync(); });
        s.querySelectorAll('[data-fill]').forEach((b) => b.addEventListener('click', () => {
          const x = quick[Number(b.dataset.fill)];
          f.amount.value = toInputNum(x.amount); f.title.value = x.title; f.account.value = x.account;
          fitAmount(f.amount);
        }));
        // si escribe «paga» y no hay ningún ingreso fijo, se propone como semanal
        f.title.addEventListener('input', () => { if (f.kind.value === 'income' && !state.recurringIncome.length && /^(mi )?paga\b/i.test(f.title.value.trim())) f.repeat.value = 'week'; });
        sync();
      }
    });
  }

  function editItemSheet(coll, id) {
    const it = findById(coll, id);
    if (!it) return;
    const isPending = coll === 'pendingIncome';
    openSheet({
      title: isPending ? 'Dinero pendiente' : 'Dinero en duda',
      body: `<form class="form" data-form="item" data-coll="${coll}" data-id="${esc(id)}" autocomplete="off">
        <div class="big-amount ${isPending ? 'lav' : 'warn'}"><input name="amount" type="text" inputmode="decimal" value="${esc(toInputNum(it.amount))}" aria-label="Importe"></div>
        <label class="field"><span>Concepto</span><input class="input" name="title" maxlength="80" value="${esc(it.title)}" required></label>
        <div class="field"><span>Llegará a</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], it.targetAccount)}</div>
        ${isPending ? `<div class="field"><span>Etiqueta</span>${segRadio('tag', [['personal', 'Personal'], ['project', 'Proyecto']], it.category, 'sm')}</div>`
          : `<label class="field"><span>Nota (opcional)</span><input class="input" name="note" maxlength="60" value="${esc(it.probabilityNote)}" placeholder="Ej. 50 % seguro"></label>`}
        <button class="btn btn-primary btn-block" type="submit">Guardar</button>
        <div class="row-btns" style="margin-top:0">
          <button type="button" class="btn btn-ghost btn-sm" data-action="move-item" data-coll="${coll}" data-id="${esc(id)}">${I.swap}${isPending ? 'Pasar a en duda' : 'Pasar a pendiente'}</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="drop" data-coll="${coll}" data-id="${esc(id)}">${I.trash}Quitar</button>
        </div>
      </form>`
    });
  }

  const COST_KINDS = {
    sub: { tab: 'Fijo', edit: 'Editar coste fijo', ph: 'Ej. Figma', hint: 'Algo que pagas siempre, cada semana o cada mes.' },
    probable: { tab: 'Probable', edit: 'Editar coste probable', ph: 'Ej. Salir', hint: 'Lo que sueles gastar, más o menos: salir, caprichos, transporte…' },
    planned: { tab: 'Planeado', edit: 'Coste planeado', ph: 'Ej. Figma', hint: 'Aún no lo tienes. El plan lo cuenta desde la fecha que pongas.' },
    oneoff: { tab: 'Puntual', edit: 'Editar gasto puntual', ph: 'Ej. Licencia de fuentes', hint: 'Un gasto de una sola vez.' },
    income: { edit: 'Editar ingreso fijo', ph: 'Ej. Paga', hint: 'Dinero que cobras siempre, cada semana o cada mes.' }
  };
  const costColl = (kind) => (kind === 'income' ? 'recurringIncome' : kind === 'oneoff' ? 'oneOffPlannedExpenses' : 'subscriptions');

  /** Alta y edición de cualquier coste o ingreso recurrente, y de los gastos puntuales. */
  function costSheet(kind = 'sub', id = null, keep = {}) {
    const cfg = COST_KINDS[kind], income = kind === 'income', planned = kind === 'planned', repeats = kind !== 'oneoff', dated = repeats && kind !== 'probable';
    const it = id ? findById(costColl(kind), id) : null;
    const v = { title: '', amount: '', freq: income ? 'week' : 'month', weekday: 0, billingDay: 20, startDate: isoAddDays(todayISO(), 30), isApprox: false, active: true, activeInSim: true, account: income ? 'cash' : 'card', endDate: '', ...(it || {}), ...keep };
    if (!v.startDate) v.startDate = isoAddDays(todayISO(), 30);
    if (planned && !it && !keep.billingDay) v.billingDay = parseISO(v.startDate).d;
    // fijo y probable se pueden intercambiar al editar; el resto, solo al crear
    const kinds = income ? [] : it ? (kind === 'sub' || kind === 'probable' ? ['sub', 'probable'] : []) : ['sub', 'probable', 'planned', 'oneoff'];
    openSheet({
      title: it ? cfg.edit : income ? 'Nuevo ingreso fijo' : 'Nuevo coste',
      body: `<form class="form" data-form="cost" data-kind="${kind}" data-id="${esc(id || '')}" autocomplete="off">
        ${kinds.length ? `<div class="seg sm">${kinds.map((k) => `<button type="button" class="${kind === k ? 'on' : ''}" data-switch-kind="${k}">${COST_KINDS[k].tab}</button>`).join('')}</div>` : ''}
        ${it ? '' : `<p class="hint">${cfg.hint}</p>`}
        <div class="big-amount ${income ? 'pos' : 'neg'}"><input name="amount" type="text" inputmode="decimal" placeholder="0" value="${esc(toInputNum(v.amount))}" aria-label="Importe" data-autofocus></div>
        ${repeats ? segRadio('freq', [['week', 'Cada semana'], ['month', 'Cada mes']], v.freq) : ''}
        <label class="field"><span>Nombre</span><input class="input" name="title" maxlength="80" required value="${esc(v.title)}" placeholder="${cfg.ph}"></label>
        ${planned ? `<label class="field"><span>Empezaría más o menos el</span><input class="input" type="date" name="startDate" value="${esc(v.startDate)}" required></label>` : ''}
        ${dated ? `<div class="field" id="c-month"><span>Día del mes</span><div class="stepper"><button type="button" class="icon-btn sm" data-day="-1" aria-label="Día anterior">${I.minus}</button><span class="val" id="c-day">${v.billingDay}</span><button type="button" class="icon-btn sm" data-day="1" aria-label="Día siguiente">${I.plus}</button></div><input type="hidden" name="billingDay" value="${v.billingDay}"></div>
          <div class="field" id="c-week"><span>Día de la semana (opcional)</span><div class="seg sm days">${['–', 'L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l, i) => `<label title="${i ? WEEKDAYS[i] : 'Sin día fijo'}"><input type="radio" name="weekday" value="${i}" aria-label="${i ? WEEKDAYS[i] : 'Sin día fijo'}" ${v.weekday === i ? 'checked' : ''}>${l}</label>`).join('')}</div></div>` : ''}
        ${dated ? `<label class="field"><span>Termina el (opcional)</span><input class="input" type="date" name="endDate" value="${esc(v.endDate)}"></label>` : ''}
        ${dated && !income ? `<div class="field"><span>Se paga con</span>${segRadio('account', [['card', 'Tarjeta'], ['cash', 'Efectivo']], v.account, 'sm')}</div>` : ''}
        ${income ? `<div class="field"><span>Entra en</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], v.account, 'sm')}</div>` : ''}
        ${repeats ? '<div class="preview"><p class="pace-note" id="c-out"></p></div>' : ''}
        ${income || kind === 'probable' ? '' : `<div class="opt-row"><span>Importe aproximado</span>${switchEl('name="isApprox" aria-label="Importe aproximado"', v.isApprox, 'lav')}</div>`}
        ${kind === 'oneoff' ? `<div class="opt-row"><span>Contar en el plan</span>${switchEl('name="activeInSim" aria-label="Contar en el plan"', v.activeInSim)}</div>` : ''}
        <button class="btn btn-primary btn-block" type="submit">${it ? 'Guardar' : 'Añadir'}</button>
        ${it ? `<div class="row-btns ${planned || !repeats ? '' : 'one'}" style="margin-top:0">
          ${planned ? `<button type="button" class="btn btn-green btn-sm" data-action="confirm-sub" data-id="${esc(id)}">${I.check}Ya lo tengo</button>` : ''}
          ${repeats ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-action="pay-oneoff" data-id="${esc(id)}">Pagar ahora</button>`}
          <button type="button" class="btn btn-danger btn-sm" data-action="delete-cost" data-kind="${kind}" data-id="${esc(id)}">${I.trash}Eliminar</button></div>` : ''}
      </form>`,
      onMount: (s) => {
        const f = s.querySelector('form'), $ = (q) => s.querySelector(q), cut = state.simulator.cutoffDate;
        const read = () => ({ title: f.title.value, amount: parseAmount(f.amount.value) || 0, ...(repeats ? { freq: f.freq.value } : {}), ...(dated ? { billingDay: Number(f.billingDay.value), weekday: Number(f.weekday.value) } : {}), ...(planned ? { startDate: f.startDate.value } : {}), ...(dated ? { endDate: f.endDate.value } : {}) });
        const sync = () => {
          if (!repeats) return;
          const x = { ...v, ...read(), probable: kind === 'probable', startDate: planned ? f.startDate.value : it ? it.startDate : '' };
          if (dated) { $('#c-month').hidden = x.freq === 'week'; $('#c-week').hidden = x.freq !== 'week'; }
          const ev = income ? incomeEvents(x, todayISO(), cut) : costEvents(x, todayISO(), cut);
          $('#c-out').innerHTML = `Hasta el ${fmtDate(cut, false)}: <b>${eur(sumBy(ev))}</b>${kind === 'probable' ? '' : ` en ${times(ev.length, income ? 'cobro' : 'pago')}`}${x.endDate ? `<br>El último, el ${ev.length ? fmtDate(ev.at(-1).date, false) : '—'}: el ${fmtDate(x.endDate, false)} ya no se paga` : ''}${x.freq === 'week' ? `<br>Son unos ${eur(perMonth(x))} al mes` : ''}`;
        };
        s.querySelectorAll('[data-switch-kind]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.switchKind !== kind) { const r = read(); costSheet(b.dataset.switchKind, id, { title: r.title, amount: r.amount || '', ...(r.freq ? { freq: r.freq } : {}) }); }
        }));
        s.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
          const d = ((Number(f.billingDay.value) - 1 + Number(b.dataset.day) + 31) % 31) + 1;
          f.billingDay.value = d; $('#c-day').textContent = d; sync();
        }));
        // en los planeados, el día de pago sigue a la fecha de inicio
        if (planned) f.startDate.addEventListener('change', () => { const p = parseISO(f.startDate.value); if (p) { f.billingDay.value = p.d; $('#c-day').textContent = p.d; sync(); } });
        f.addEventListener('input', sync);
        sync();
      }
    });
  }

  /* ---------------- Ficha de una meta ---------------- */
  function goalDetail(g) {
    const s = goalStatus(g), left = goalLeft(g);
    const max = Math.max(5, Math.ceil(s.missing)), def = clamp(Math.ceil((s.missing / s.days) * 7), 1, max);
    const pace = MarioPlan.pace(s.missing / s.days);
    const cell = (v, l) => `<div><b>${eur(v)}</b><small>${l}</small></div>`;
    const history = [...g.contribs].reverse();
    return `<div class="gd-head"><span class="item-ico lav">${goalIcon(g)}</span>
        <div><b>${left > 0 ? eur(s.saved) : 'Cubierta'}</b><small>${left > 0 ? 'aportados de' : 'Tienes los'} ${eur(g.amount)}${left > 0 ? '' : ' apartados'}</small></div>
        <button class="btn btn-ghost btn-sm" data-action="edit-goal" data-id="${esc(g.id)}">${I.edit}Editar</button></div>
      ${goalBar(g, s, 'big')}
      <div class="legend"><span><i class="saved"></i>Aportado<b>${eurShort(s.saved)}</b></span><span><i class="plan"></i>Cubre tu plan<b>${eurShort(s.plan)}</b></span><span><i></i>Falta<b>${eurShort(s.missing)}</b></span></div>
      ${s.missing > 0 ? `<div class="preview">
        <p class="pv-title">${g.mode === 'plan' ? 'Repartido hasta el fin del plan, el' : 'Para tenerlo el'} ${fmtDate(s.date, false)} · ${times(s.days, 'día')}</p>
        <div class="pace">${cell(pace.day, 'al día')}${cell(pace.week, 'a la semana')}${cell(pace.month, 'al mes')}</div>
        <label class="what-if"><span>Si aporto <b id="wi-val"></b> a la semana</span><input type="range" class="range" min="1" max="${max}" step="1" value="${def}" data-whatif="${esc(g.id)}" aria-label="Aportación semanal"></label>
        <p class="pace-note" id="wi-out"></p>
      </div>` : left > 0 ? '<div class="preview"><div class="pv-head pos">Te llega con tu plan</div><p class="pace-note">Puedes ir apartando el dinero para no gastarlo en otra cosa.</p></div>' : ''}
      ${left > 0 ? `<button class="btn btn-green btn-block" data-action="contribute" data-id="${esc(g.id)}">${I.plus}Aportar dinero</button>` : ''}
      <div class="row-btns ${s.saved > 0 ? '' : 'one'}">
        <button class="btn ${left > 0 ? 'btn-ghost' : 'btn-green'} btn-sm" data-action="goal-done" data-id="${esc(g.id)}">${I.check}${g.kind === 'save' ? 'Conseguido' : 'Comprado'}</button>
        ${s.saved > 0 ? `<button class="btn btn-ghost btn-sm" data-action="withdraw" data-id="${esc(g.id)}">${I.minus}Sacar dinero</button>` : ''}
      </div>
      ${history.length ? `<ul class="lines gd-hist"><li class="group">Aportaciones</li>${history.map((c) => `<li><span>${esc(c.label)}<small>${fmtDate(c.date, false)}</small></span><span class="${c.amount > 0 ? 'pos' : 'neg'}">${c.amount > 0 ? '+' : '−'}${eur(Math.abs(c.amount))}</span></li>`).join('')}</ul>` : ''}`;
  }
  function openGoal(id) {
    const g = findById('goals', id);
    if (!g) return;
    const s = openSheet({ title: g.title, body: goalDetail(g) });
    const r = s.querySelector('[data-whatif]');
    if (r) whatIf(r);
  }
  /** Deslizador: con X € a la semana, ¿cuándo estaría cubierta? */
  function whatIf(r) {
    const g = findById('goals', r.dataset.whatif);
    if (!g) return;
    const week = parseFloat(r.value), days = Math.ceil((goalStatus(g).missing / week) * 7 - 1e-9);
    const done = isoAddDays(todayISO(), days), diff = dayNum(goalDate(g)) - dayNum(done);
    document.getElementById('wi-val').textContent = eurShort(week);
    const out = document.getElementById('wi-out');
    const n = Math.abs(diff), d = `${n} día${n === 1 ? '' : 's'}`;
    out.innerHTML = `Lo cubres el <b>${fmtDate(done, dayNum(done) - dayNum(todayISO()) > 300)}</b>, ${diff > 0 ? `${d} antes` : diff < 0 ? `${d} tarde` : 'justo a tiempo'}.`;
    out.className = `pace-note ${diff >= 0 ? 'pos' : 'neg'}`;
  }

  function contributeSheet(id) {
    const g = findById('goals', id);
    if (!g || goalLeft(g) <= 0) return;
    const left = goalLeft(g), missing = goalStatus(g).missing, free = Math.max(0, available());
    const due = [...state.pendingIncome.map((x) => ({ ...x, coll: 'pendingIncome' })), ...state.uncertainIncome.map((x) => ({ ...x, coll: 'uncertainIncome' }))];
    openSheet({
      title: `Aportar a ${g.title}`,
      body: `<form class="form" data-form="contribute" data-id="${esc(id)}" autocomplete="off">
        ${segRadio('source', [['new', 'Dinero nuevo'], ['have', 'De mi saldo'], ...(due.length ? [['due', 'Un cobro']] : [])], 'new', 'sm')}
        <p class="hint" id="c-hint"></p>
        <div id="c-amount-box"><div class="big-amount pos"><input name="amount" type="text" inputmode="decimal" placeholder="0" aria-label="Importe" data-autofocus></div>
          <div class="quick">${[5, 10, 20].map((n) => `<button type="button" data-plus="${n}">+${n} €</button>`).join('')}<button type="button" data-set="${missing > 0 ? missing : left}">Lo que falta</button></div></div>
        <div class="choices col" id="c-due">${due.map((x, i) => `<label><input type="radio" name="due" value="${x.coll}:${esc(x.id)}" data-amount="${x.amount}" ${i ? '' : 'checked'}><span>${esc(x.title)}${x.coll === 'uncertainIncome' ? '<small>en duda</small>' : ''}</span><b>${eurShort(x.amount)}</b></label>`).join('')}</div>
        <div class="form" id="c-new"><label class="field"><span>De dónde sale (opcional)</span><input class="input" name="title" maxlength="80" placeholder="Ej. Vender ropa"></label>
          <div class="field"><span>Entra en</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], 'cash', 'sm')}</div></div>
        <div class="preview"><span class="bar big" id="c-bar"></span><p class="pace-note" id="c-out"></p></div>
        <button class="btn btn-green btn-block" type="submit" id="c-submit">Aportar</button>
      </form>`,
      onMount: (s) => {
        const f = s.querySelector('form'), $ = (q) => s.querySelector(q);
        const hints = { new: 'Dinero que acabas de ganar: suma a tu saldo y queda apartado.', have: `Lo apartas de tus ${eur(free)} disponibles. Tu saldo no cambia.`, due: 'Lo marcas como cobrado y queda apartado para esta meta.' };
        const sync = () => {
          const src = f.source.value;
          $('#c-hint').textContent = hints[src];
          $('#c-amount-box').hidden = src === 'due';
          $('#c-due').hidden = src !== 'due';
          $('#c-new').hidden = src !== 'new';
          const amount = src === 'due' ? parseFloat(s.querySelector('[name=due]:checked').dataset.amount) : parseAmount(f.amount.value) || 0;
          const part = Math.max(0, Math.min(amount, left)), after = round2(left - part), extra = round2(amount - part);
          const now = goalSaved(g);
          $('#c-bar').innerHTML = `<i class="saved" style="width:${(now / g.amount) * 100}%"></i><i class="add" style="width:${(part / g.amount) * 100}%"></i>`;
          $('#c-out').textContent = src === 'have' && amount > free ? `Solo tienes ${eur(free)} disponibles.`
            : after > 0 ? `Llevarías ${eur(now + part)} de ${eur(g.amount)}.` : `¡Cubierta del todo!${extra > 0 ? (src === 'have' ? ` Solo se apartan ${eur(part)}.` : ` Los ${eur(extra)} que sobran quedan disponibles.`) : ''}`;
          $('#c-submit').textContent = amount > 0 ? `Aportar ${eurShort(src === 'have' ? part : amount)}` : 'Aportar';
        };
        const put = (n) => { f.amount.value = toInputNum(n); fitAmount(f.amount); sync(); };
        s.querySelectorAll('[data-plus]').forEach((b) => b.addEventListener('click', () => put((parseAmount(f.amount.value) || 0) + Number(b.dataset.plus))));
        $('[data-set]').addEventListener('click', (e) => put(Number(e.currentTarget.dataset.set)));
        f.addEventListener('input', sync);
        sync();
      }
    });
  }

  function withdrawSheet(id) {
    const g = findById('goals', id);
    if (!g) return;
    openSheet({
      title: `Sacar de ${g.title}`,
      body: `<form class="form" data-form="withdraw" data-id="${esc(id)}" autocomplete="off">
        <p class="hint">Tienes ${eur(goalSaved(g))} apartados. Lo que saques vuelve a estar disponible; tu saldo no cambia.</p>
        <div class="big-amount"><input name="amount" type="text" inputmode="decimal" value="${esc(toInputNum(goalSaved(g)))}" aria-label="Importe" data-autofocus></div>
        <button class="btn btn-primary btn-block" type="submit">Sacar</button>
      </form>`
    });
  }

  /** Ver, corregir o anular cualquier movimiento, no solo el último. */
  function txSheet(id) {
    const t = findById('transactions', id);
    if (!t) return;
    const locked = !!(t.restore || t.link), del = `<button type="button" class="btn btn-danger btn-sm" data-action="delete-tx" data-id="${esc(id)}">${I.trash}${locked ? 'Anular movimiento' : 'Eliminar'}</button>`;
    openSheet({
      title: locked ? t.title : 'Editar movimiento',
      body: locked ? `<div class="form"><div class="preview"><div class="pv-head ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${eur(t.amount)}</div><p class="pace-note">${fmtDate(t.date)} · ${ACCOUNTS[t.account]}</p></div>
          <p class="hint">Si lo anulas, ${t.link?.fixed ? (t.sourceAction === 'auto' ? 'se te devuelve y ese pago no se volverá a cobrar' : 'ese cobro vuelve a contar como pendiente') : t.link && t.restore ? 'sale de la meta y el cobro vuelve a su lista' : t.link ? 'sale de tu saldo y de la meta' : 'todo vuelve a como estaba antes'}.</p>${del}</div>`
        : `<form class="form" data-form="tx" data-id="${esc(id)}" autocomplete="off">
          ${segRadio('type', [['expense', 'Gasto'], ['income', 'Ingreso']], t.type, 'sm')}
          <div class="big-amount"><input name="amount" type="text" inputmode="decimal" value="${esc(toInputNum(t.amount))}" aria-label="Importe"></div>
          <label class="field"><span>Concepto</span><input class="input" name="title" maxlength="80" required value="${esc(t.title)}"></label>
          <div class="field"><span>Cuenta</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], t.account)}</div>
          <div class="field"><span>Etiqueta</span>${segRadio('tag', [['personal', 'Personal'], ['project', 'Proyecto']], t.tag, 'sm')}</div>
          <button class="btn btn-primary btn-block" type="submit">Guardar</button>${del}</form>`
    });
  }

  /** Lo que supondría una meta, calculado mientras se escribe. */
  function goalPreview(amount, date, mode, g) {
    if (!(amount > 0) || !isValidISO(date)) return '<p class="pace-note">Pon el precio para ver si te llega.</p>';
    const s = goalStatus({ id: g?.id || 'nueva', title: '', amount, date, mode, contribs: g?.contribs || [] });
    if (!s.missing) return `<div class="pv-head pos">Te llega con tu plan</div>`;
    const p = MarioPlan.pace(s.missing / s.days), cell = (v, l) => `<div><b>${eur(v)}</b><small>${l}</small></div>`;
    return `<div class="pv-head neg">Te faltan ${eur(s.missing)}</div><div class="pace">${cell(p.day, 'al día')}${cell(p.week, 'a la semana')}${cell(p.month, 'al mes')}</div>
      <p class="pace-note">Repartido en ${times(s.days, 'día')}${s.plan > 0 ? `. Tu plan ya cubre ${eur(s.plan)}` : ''}.</p>`;
  }

  function goalSheet(id = null) {
    const g = id ? findById('goals', id) : null, t = todayISO(), cut = state.simulator.cutoffDate;
    const mode = g ? g.mode : 'days';
    const days = g && g.mode === 'days' ? Math.max(1, dayNum(g.date) - dayNum(t)) : 30;
    const toCut = Math.max(1, dayNum(cut) - dayNum(t));
    openSheet({
      title: g ? 'Editar meta' : 'Nueva meta',
      body: `<form class="form" data-form="goal" data-id="${esc(id || '')}" autocomplete="off">
        <div class="icon-pick" role="radiogroup" aria-label="Tipo de meta">${Object.entries(GOAL_ICONS).map(([k, l]) => `<label title="${l}"><input type="radio" name="icon" value="${k}" aria-label="${l}" ${k === (g ? (GOAL_ICONS[g.icon] ? g.icon : g.kind === 'save' ? 'piggy' : 'bag') : 'bag') ? 'checked' : ''}>${I[k]}</label>`).join('')}</div>
        <div class="big-amount"><input name="amount" type="text" inputmode="decimal" placeholder="0" value="${esc(toInputNum(g ? g.amount : ''))}" aria-label="Importe" data-autofocus></div>
        <label class="field"><span id="g-name">Qué es</span><input class="input" name="title" maxlength="80" required value="${esc(g?.title || '')}"></label>
        <div class="field"><span>¿Para cuándo?</span>${segRadio('mode', [['days', 'En unos días'], ['plan', `Fin del plan (${fmtDate(cut, false)})`]], mode, 'sm')}</div>
        <div class="field" id="g-days"><span>En cuántos días</span>
          <div class="stepper"><button type="button" class="icon-btn sm" data-days="-1" aria-label="Un día menos">${I.minus}</button><input class="val days-in" name="days" type="text" inputmode="numeric" value="${days}" aria-label="Días"><button type="button" class="icon-btn sm" data-days="1" aria-label="Un día más">${I.plus}</button></div>
          <div class="quick">${[7, 15, 30, 60].map((n) => `<button type="button" data-setdays="${n}">${n} días</button>`).join('')}</div>
          <p class="hint" id="g-when"></p></div>
        <p class="hint" id="g-plan">Se reparte entre los ${toCut} días que quedan hasta el ${fmtDate(cut, false)}.</p>
        <div class="preview" id="g-preview" aria-live="polite"></div>
        ${g ? `<div class="opt-row"><span>Contar en el plan</span>${switchEl('name="active"', g.active)}</div>` : ''}
        <button class="btn btn-primary btn-block" type="submit">${g ? 'Guardar' : 'Añadir meta'}</button>
        ${g ? `<button type="button" class="btn btn-danger btn-sm" data-action="delete-goal" data-id="${esc(id)}">${I.trash}Eliminar meta</button>` : ''}
      </form>`,
      onMount: (s) => {
        const f = s.querySelector('form'), $ = (q) => s.querySelector(q);
        const sync = () => {
          const icon = f.icon.value, m = f.mode.value, n = clamp(parseInt(f.days.value, 10) || 1, 1, 3650);
          const date = m === 'plan' ? cut : isoAddDays(t, n);
          f.title.placeholder = 'Ej. ' + (icon === 'bag' ? 'Auriculares' : icon === 'piggy' ? 'Colchón' : GOAL_ICONS[icon]);
          $('#g-name').textContent = icon === 'piggy' ? 'Para qué ahorras' : 'Qué es';
          $('#g-days').hidden = m !== 'days'; $('#g-plan').hidden = m !== 'plan';
          $('#g-when').textContent = `El ${fmtDate(date)}${dayNum(date) > dayNum(cut) ? ': después de tu fecha de corte, que se ampliará' : ''}.`;
          $('#g-preview').innerHTML = goalPreview(parseAmount(f.amount.value), date, m, g);
        };
        const put = (n) => { f.days.value = clamp(n, 1, 3650); sync(); };
        s.querySelectorAll('[data-days]').forEach((b) => b.addEventListener('click', () => put((parseInt(f.days.value, 10) || 0) + Number(b.dataset.days))));
        s.querySelectorAll('[data-setdays]').forEach((b) => b.addEventListener('click', () => put(Number(b.dataset.setdays))));
        f.addEventListener('input', sync); f.addEventListener('change', sync);
        sync();
      }
    });
  }

  function tweaksResult() {
    const r = goalsResult();
    if (!r) return '<p class="pace-note">Elige una fecha de corte futura.</p>';
    if (!r.all.missing) return `<div class="pv-head pos">Llegas al ${fmtDate(r.end, false)}</div><p class="pace-note">Y te quedan ${eur(r.all.margin)} de margen.</p>`;
    return `<div class="pv-head neg">Te faltan ${eur(r.all.missing)}</div>${paceHTML(r.all.stages)}`;
  }
  function tweaksSheet() {
    const opts = tweakOptions(state.simulator.cutoffDate);
    openSheet({
      title: 'Probar cambios',
      body: `<div class="preview" id="tw-result">${tweaksResult()}</div>
        <p class="hint" style="margin:12px 0 4px">Es una prueba: no cambia tus costes ni tu dinero.</p>
        <ul class="list flat">${opts.map((o) => `<li class="item"><div class="item-main"><b>${esc(o.label)}</b><small>${esc(o.sub)}</small></div><span class="item-amt pos">+${eur(o.gain)}</span>${switchEl(`data-action="tweak" data-key="${esc(o.key)}" aria-label="${esc(o.label)}"`, ui.tweaks.has(o.key), 'lav')}</li>`).join('') || '<li class="empty">No hay nada que cambiar en este plazo.</li>'}</ul>
        <button class="btn btn-primary btn-block" data-sheet-close style="margin-top:12px">Listo</button>`
    });
  }

  function goalStepsSheet() {
    const r = goalsResult();
    if (!r) { toast('Elige una fecha de corte futura', 'info'); return; }
    openSheet({
      title: `Paso a paso hasta el ${fmtDate(r.end, false)}`,
      body: `<p>Cómo iría tu dinero sin ganar nada de más. El pendiente se cuenta desde hoy y los gastos puntuales, al final.</p>
        <ul class="lines"><li><span>Con lo que cuentas<small>${fmtDay(r.input.start)}${reserved() > 0 ? ' · sin lo apartado para metas' : ''}</small></span><span>${eur(r.input.opening)}</span></li>
        ${r.all.rows.map((x) => `<li><span>${esc(x.label)}<small>${fmtDay(x.day)} · ${x.amount > 0 ? '+' : '−'}${eur(Math.abs(x.amount))}</small></span><span class="${x.balance < 0 ? 'neg' : ''}">${x.balance < 0 ? '−' : ''}${eur(Math.abs(x.balance))}</span></li>`).join('')}</ul>`
    });
  }

  function goalSourcesSheet() {
    const sim = state.simulator, got = activeIncome().flatMap((x) => incomeEvents(x, simStart(), sim.cutoffDate));
    const row = (label, val, attrs, on) => `<div class="opt-row"><span>${label}<small>${val}</small></span>${switchEl(`${attrs} aria-label="${label}"`, on)}</div>`;
    openSheet({
      title: 'Con qué dinero cuentas',
      body: `${row('Dinero disponible', reserved() > 0 ? `${eurShort(available())} · sin los ${eurShort(reserved())} apartados` : eurShort(available()), 'data-action="sim-toggle" data-k="includeLiquidity"', sim.includeLiquidity)}
        ${row('Pendiente', eurShort(sumBy(state.pendingIncome)), 'data-action="sim-toggle" data-k="includePending"', sim.includePending)}
        ${row('Ingresos fijos', `${times(got.length)} · ${eurShort(sumBy(got))}`, 'data-action="sim-toggle" data-k="includeAllowance"', sim.includeAllowance)}
        ${state.uncertainIncome.map((u) => { const c = uncertainSim(u); return row(esc(u.title), `${eurShort(c.amount)} en duda`, `data-action="sim-unc" data-id="${esc(u.id)}"`, c.on); }).join('')}
        <p class="sheet-foot">Es lo mismo que «Tu plan» en el Simulador.</p>
        <button class="btn btn-primary btn-block" data-sheet-close style="margin-top:12px">Listo</button>`
    });
  }

  function payOneOffSheet(id, coll = 'oneOffPlannedExpenses') {
    const o = findById(coll, id);
    if (!o) return;
    openSheet({
      title: 'Pagar ' + o.title,
      body: `<form class="form" data-form="pay" data-id="${esc(id)}" data-coll="${coll}" autocomplete="off">
        <div class="big-amount neg"><input name="amount" type="text" inputmode="decimal" value="${esc(toInputNum(o.amount))}" aria-label="Importe pagado" data-autofocus></div>
        <p class="hint">Se descuenta ahora y sale de ${coll === 'goals' ? 'tus metas' : 'tus gastos planificados'}.</p>
        <div class="field"><span>Pagado con</span>${segRadio('account', [['cash', 'Efectivo'], ['card', 'Tarjeta']], 'card')}</div>
        <button class="btn btn-primary btn-block" type="submit">Registrar pago</button>
      </form>`
    });
  }

  function balancesSheet() {
    openSheet({
      title: 'Cuadrar saldos',
      body: `<form class="form" data-form="balances" autocomplete="off">
        <p>Pon lo que tienes de verdad. La diferencia queda como «Ajuste» y se puede deshacer.</p>
        <div class="form-row">
          <label class="field"><span>Efectivo (€)</span><input class="input num" name="cash" type="text" inputmode="decimal" value="${esc(toInputNum(state.balances.cash))}" data-autofocus></label>
          <label class="field"><span>Tarjeta (€)</span><input class="input num" name="card" type="text" inputmode="decimal" value="${esc(toInputNum(state.balances.card))}"></label>
        </div>
        <button class="btn btn-primary btn-block" type="submit">Guardar saldos</button>
      </form>`
    });
  }

  function movesSheet() {
    openSheet({
      title: 'Todos los movimientos',
      body: `<div class="panel" style="margin-top:0"><ul class="list">${state.transactions.slice(0, 200).map(txItem).join('') || '<li class="empty">Sin movimientos.</li>'}</ul></div>
        <div class="row-btns" style="grid-template-columns:1fr"><button class="btn btn-ghost btn-sm" data-action="undo" ${state.transactions.length ? '' : 'disabled'}>${I.undo}Deshacer el último</button></div>`
    });
  }

  function noteSheet(id = null) {
    const n = id ? findById('notes', id) : null;
    openSheet({
      title: n ? 'Nota' : 'Nueva nota',
      body: `<form class="form" data-form="note" data-id="${esc(id || '')}" autocomplete="off">
        <input class="input" name="title" maxlength="100" required placeholder="Título" value="${esc(n?.title || '')}" data-autofocus>
        <textarea class="textarea" name="content" maxlength="5000" placeholder="Acuerdos, fechas, condiciones, hitos…">${esc(n?.content || '')}</textarea>
        <button class="btn btn-primary btn-block" type="submit">${n ? 'Guardar' : 'Crear nota'}</button>
        ${n ? `<button type="button" class="btn btn-danger btn-sm" data-action="delete-note" data-id="${esc(id)}">${I.trash}Eliminar nota</button>` : ''}
      </form>`
    });
  }

  function simBreakdownSheet() {
    const r = simulate(state.simulator.view);
    const names = { conservative: 'Conservador', current: 'Tu plan', optimistic: 'Optimista' };
    const li = (l, sign) => `<li><span>${esc(l.label)}${l.sub ? `<small>${esc(l.sub)}</small>` : ''}</span><span class="${sign === '+' ? (l.warn ? 'warn' : 'pos') : 'neg'}">${sign === '+' ? '+' : '−'}${eur(l.amount)}</span></li>`;
    openSheet({
      title: `Desglose · ${names[r.mode]}`,
      body: `<p>${fmtDate(r.startISO)} → ${fmtDate(r.endISO)} · ${r.weeks.days} días${countsExpected() ? '' : ' · solo con lo que tienes'}</p>
        <ul class="lines">
          <li class="group">Entra</li>${r.inLines.map((l) => li(l, '+')).join('') || '<li><span class="muted">Nada</span><span></span></li>'}
          <li class="group">Sale</li>${r.outLines.map((l) => li(l, '-')).join('') || '<li><span class="muted">Nada</span><span></span></li>'}
          <li class="total"><span>Saldo final</span><span class="${amtClass(r.balance)}">${eurSigned(r.balance)}</span></li>
          <li><span>Día más justo<small>${fmtDay(r.lowDay)}</small></span><span class="${amtClass(r.margin)}">${eurSigned(r.margin)}</span></li>
        </ul>`
    });
  }

  function simAdjustSheet() {
    const sim = state.simulator;
    openSheet({
      title: 'Ajustar importes',
      body: `<p>Prueba variantes sin tocar tus datos reales.</p>
        ${state.oneOffPlannedExpenses.map((o) => {
          const v = oneOffSimAmount(o);
          const max = Math.max(100, Math.ceil((Math.max(o.amount, v) * 2) / 10) * 10);
          return `<div class="adj"><div class="adj-head"><span>${esc(o.title)}</span><b class="neg" data-adj-label="${esc(o.id)}">−${eur(v)}</b></div>
            <input type="range" class="range" min="0" max="${max}" step="1" value="${v}" data-sim-oneoff="${esc(o.id)}" aria-label="Importe ${esc(o.title)}"></div>`;
        }).join('')}
        ${state.uncertainIncome.map((u) => `<div class="adj"><div class="adj-head"><span>${esc(u.title)} <small class="muted">en duda</small></span>
            <input class="input num" type="text" inputmode="decimal" value="${esc(toInputNum(uncertainSim(u).amount))}" data-sim-unc-amt="${esc(u.id)}" aria-label="Importe ${esc(u.title)}"></div></div>`).join('')}
        <div class="adj"><div class="adj-head"><span>Ingresos extra de la app</span><b class="pos" data-adj-label="extra">${eur(sim.extraIncome)}</b></div>
          <input type="range" class="range" min="0" max="500" step="5" value="${clamp(sim.extraIncome, 0, 500)}" data-sim-extra aria-label="Ingresos extra"></div>
        <button class="btn btn-primary btn-block" data-sheet-close style="margin-top:10px">Listo</button>`
    });
  }

  function simOptionsSheet() {
    const sim = state.simulator;
    openSheet({
      title: 'Opciones del simulador',
      body: `<div class="form">
        <label class="field"><span>Empezar a contar desde ${sim.startDate ? '' : '(hoy)'}</span><input class="input" type="date" data-sim="startDate" value="${esc(simStart())}"></label>
        <div class="opt-row"><span>No contar lo que cae justo el día de corte</span>${switchEl('data-sim="excludeCutoffDay"', sim.excludeCutoffDay, 'lav')}</div>
        <button class="btn btn-ghost btn-sm" data-action="go-income">Ver mis ingresos fijos</button>
        <button class="btn btn-danger btn-sm" data-action="reset-sim">${I.reset}Restablecer simulación</button>
      </div>`
    });
  }

  function settingsSheet() {
    const s = state.settings;
    openSheet({
      title: 'Ajustes',
      body: `<label class="field"><span>Fecha de corte habitual</span><input class="input" type="date" data-cutoff value="${esc(s.nextCutoffDate)}"></label>
      <div class="menu-list" style="margin-top:14px">
        <button class="btn btn-ghost" data-action="export">${I.download}Exportar copia (JSON)</button>
        <button class="btn btn-ghost" data-action="import">${I.upload}Importar copia (JSON)</button>
        ${isStandalone() ? '' : `<button class="btn btn-ghost" data-action="install-guide">${I.phone}Instalar en iPhone / móvil</button>`}
        <button class="btn btn-danger" data-action="restore-defaults">${I.reset}Borrar todo y empezar de cero</button>
      </div>
      ${storageOK ? '' : '<div class="note-chip neg">Este visor no guarda datos: exporta un JSON.</div>'}
      <p class="sheet-foot">MarioCash · versión ${APP_VERSION}<br>Tus datos se guardan solo en este dispositivo.</p>`
    });
  }

  function installSheet() {
    const ios = isIOS();
    const iosSteps = `<ol class="steps">
      <li><span class="n">1</span><div><b>En Safari, pulsa Compartir ${I.share}</b><span class="d">Está en la barra de abajo.</span></div></li>
      <li><span class="n">2</span><div><b>«Añadir a pantalla de inicio» ${I.plusSq}</b><span class="d">Confirma y se abrirá a pantalla completa, como una app.</span></div></li></ol>`;
    const andSteps = `<ol class="steps">
      <li><span class="n">1</span><div><b>Abre el menú ⋮ de Chrome</b><span class="d">Arriba a la derecha.</span></div></li>
      <li><span class="n">2</span><div><b>«Instalar aplicación»</b><span class="d">O «Añadir a pantalla de inicio».</span></div></li></ol>`;
    openSheet({
      title: 'Instalar en el móvil',
      body: `<div class="seg sm" style="margin-bottom:12px"><button type="button" class="${ios ? 'on' : ''}" data-guide="ios">iPhone</button><button type="button" class="${ios ? '' : 'on'}" data-guide="and">Android / PC</button></div>
        <div data-guide-body>${ios ? iosSteps : andSteps}</div>
        ${deferredInstallPrompt ? `<button class="btn btn-primary btn-block" data-action="native-install">${I.download}Instalar ahora</button>` : ''}
        <p class="muted" style="font-size:12px;margin:10px 0 0">Para instalarla debe estar publicada en HTTPS (GitHub Pages, Netlify, Vercel…).</p>`,
      onMount: (s) => s.querySelectorAll('[data-guide]').forEach((b) => b.addEventListener('click', () => {
        s.querySelectorAll('[data-guide]').forEach((x) => x.classList.toggle('on', x === b));
        s.querySelector('[data-guide-body]').innerHTML = b.dataset.guide === 'ios' ? iosSteps : andSteps;
      }))
    });
  }

  /* ---------------- Exportar / importar ---------------- */
  function exportJSON() {
    const name = `mariocash-backup-${todayISO()}.json`;
    try {
      const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString(), app: 'MarioCash' }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: name, rel: 'noopener' });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast(`Copia exportada`, 'pos');
    } catch (e) { toast('No se pudo exportar aquí', 'neg'); }
  }
  function importJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); } catch (e) { toast('El archivo no es un JSON válido', 'neg'); return; }
      if (!parsed || typeof parsed !== 'object' || !parsed.balances) { toast('No parece una copia de MarioCash', 'neg'); return; }
      if (!await confirmSheet({ title: 'Importar copia', message: 'Se reemplazarán todos tus datos actuales por los del archivo.', okLabel: 'Importar', danger: true })) return;
      state = normalize(parsed); save(); render();
      toast('Datos importados', 'pos');
    };
    reader.onerror = () => toast('No se pudo leer el archivo', 'neg');
    reader.readAsText(file);
  }

  /* ---------------- PWA ---------------- */
  function setupPWA() {
    if ((location.protocol === 'https:' || location.protocol === 'http:') && !document.querySelector('link[rel="manifest"]')) {
      document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.webmanifest' }));
    }
    const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    if (secure && 'serviceWorker' in navigator) {
      try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) { /* visor sin SW */ }
    }
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; });
    window.addEventListener('appinstalled', () => { deferredInstallPrompt = null; toast('MarioCash instalada', 'pos'); render(); });
  }

  /* ---------------- Acciones ---------------- */
  const busy = new Set();
  function animateOut(id, btn, cb) {
    const row = document.querySelector(`[data-row="${CSS.escape(id)}"]`);
    if (btn) btn.classList.add('done');
    if (!row) { cb(); return; }
    setTimeout(() => row.classList.add('leaving'), 160);
    setTimeout(cb, 470);
  }

  async function handleAction(action, el, e) {
    const id = el.dataset.id;
    const coll = el.dataset.coll;
    switch (action) {
      case 'fab':
        if (ui.view === 'costes') costSheet(ui.fixTab === 'in' ? 'income' : { subs: 'sub', probable: 'probable', future: 'planned' }[ui.costTab]);
        else if (ui.view === 'plan' && ui.planTab === 'goals') goalSheet();
        else if (ui.view === 'notas' && ui.toolsTab === 'notes') noteSheet();
        else addMoneySheet('expense');
        break;
      case 'add': addMoneySheet(el.dataset.kind); break;
      case 'home-tab': ui.homeTab = el.dataset.v; render(); break;
      case 'toggle-hide':
        ui.hide = !ui.hide;
        try { localStorage.setItem(STORAGE_KEY + '_hide', ui.hide ? '1' : '0'); } catch (err) { /* noop */ }
        render();
        break;
      case 'fix-tab': ui.fixTab = el.dataset.v; render(); break;
      case 'go-income': closeSheet(); ui.fixTab = 'in'; setView('costes'); break;
      case 'collect-income': collectSheet(id); break;
      case 'income-mode': state.simulator.incomeMode = el.dataset.v; save(); render(); break;
      case 'cost-tab': ui.costTab = el.dataset.v; render(); break;
      case 'plan-tab': ui.planTab = el.dataset.v; render(); break;
      case 'edit-goal': goalSheet(id || null); break;
      case 'goal-toggle': { const g = findById('goals', id); if (g) { g.active = !g.active; save(); render(); } break; }
      case 'open-goal': openGoal(id); break;
      case 'contribute': contributeSheet(id); break;
      case 'withdraw': withdrawSheet(id); break;
      case 'edit-tx': txSheet(id); break;
      case 'delete-tx': {
        const t = findById('transactions', id);
        if (!t) return;
        if (!await confirmSheet({ title: 'Anular movimiento', message: `«${esc(t.title)}» (${t.type === 'income' ? '+' : '−'}${eur(t.amount)}) se borrará y tu saldo se corregirá.`, okLabel: 'Anular', danger: true })) return;
        revertTx(t); render(); toast('Movimiento anulado', 'info');
        break;
      }
      case 'goal-steps': goalStepsSheet(); break;
      case 'goal-sources': goalSourcesSheet(); break;
      case 'goal-done': {
        const g = findById('goals', id);
        if (!g) return;
        if (g.kind === 'buy') { payOneOffSheet(id, 'goals'); return; }
        if (!await confirmSheet({ title: 'Meta conseguida', message: `«${esc(g.title)}» saldrá de tus metas${goalSaved(g) > 0 ? ` y sus ${eur(goalSaved(g))} volverán a estar disponibles` : ''}. Tu saldo no cambia.`, okLabel: 'Conseguido' })) return;
        takeFrom('goals', id); save(); render(); toast('Meta conseguida', 'pos');
        break;
      }
      case 'delete-goal': {
        const g = findById('goals', id);
        if (!g) return;
        if (!await confirmSheet({ title: 'Eliminar meta', message: `¿Eliminar «${esc(g.title)}»?${goalSaved(g) > 0 ? ` Los ${eur(goalSaved(g))} apartados vuelven a estar disponibles.` : ''}`, okLabel: 'Eliminar', danger: true })) return;
        takeFrom('goals', id); save(); render();
        break;
      }
      case 'tweaks': tweaksSheet(); break;
      case 'tweaks-clear': ui.tweaks.clear(); render(); break;
      case 'tweak': {
        if (el.checked) ui.tweaks.add(el.dataset.key); else ui.tweaks.delete(el.dataset.key);
        document.getElementById('tw-result').innerHTML = tweaksResult();
        render();
        break;
      }
      case 'tools-tab': ui.toolsTab = el.dataset.v; render(); break;
      case 'edit-balances': balancesSheet(); break;
      case 'edit-item': editItemSheet(coll, id); break;
      case 'all-moves': movesSheet(); break;
      case 'undo': closeSheet(); undoLast(); break;

      case 'collect': {
        if (busy.has(id)) return;
        const it = findById(coll, id);
        if (!it) return;
        busy.add(id);
        animateOut(id, el, () => {
          busy.delete(id);
          const restore = takeFrom(coll, id);
          if (!restore) return;
          if (coll === 'uncertainIncome') delete state.simulator.uncertain[id];
          applyTx({ title: it.title, amount: it.amount, type: 'income', account: it.targetAccount, tag: it.category || 'personal', sourceAction: coll === 'pendingIncome' ? 'pending' : 'uncertain', restore });
          render();
          toast(`Cobrado <b>+${eur(it.amount)}</b> · ${esc(it.title)}`, 'pos', { undo: true });
        });
        break;
      }
      case 'drop': {
        const it = findById(coll, id);
        if (!it) return;
        const pend = coll === 'pendingIncome';
        const ok = await confirmSheet({ title: pend ? 'Quitar pendiente' : 'No llegará', message: `¿Quitar «${esc(it.title)}» (${eur(it.amount)}) sin cobrarlo?`, okLabel: 'Quitar', danger: true });
        if (!ok) return;
        animateOut(id, null, () => { takeFrom(coll, id); delete state.simulator.uncertain[id]; save(); render(); toast('Quitado', 'info'); });
        break;
      }
      case 'move-item': {
        const r = takeFrom(coll, id);
        if (!r) return;
        const it = r.item;
        if (coll === 'pendingIncome') {
          state.uncertainIncome.push({ id: it.id, title: it.title, amount: it.amount, probabilityNote: '', targetAccount: it.targetAccount });
          ui.homeTab = 'doubt';
        } else {
          delete state.simulator.uncertain[id];
          state.pendingIncome.push({ id: it.id, title: it.title, amount: it.amount, targetAccount: it.targetAccount, category: 'personal' });
          ui.homeTab = 'pending';
        }
        save(); closeSheet(); render();
        toast(`Movido a ${coll === 'pendingIncome' ? 'en duda' : 'pendiente'}`, 'info');
        break;
      }

      case 'toggle-fixed': {
        const s = findById(costColl(el.dataset.kind), id);
        if (!s) return;
        s.active = el.checked;
        // al reactivar, no se cobra ni se da por pendiente lo que pasó mientras estaba en pausa
        if (s.active && s.lastPaid && dayNum(s.lastPaid) < dayNum(todayISO())) s.lastPaid = todayISO();
        save(); render();
        break;
      }
      case 'add-cost': costSheet(el.dataset.kind); break;
      case 'edit-cost': costSheet(el.dataset.kind, id); break;
      case 'confirm-sub': {
        const s = findById('subscriptions', id);
        if (!s) return;
        s.planned = false; s.active = true;
        ui.fixTab = 'out';
        // Si la fecha ya pasó, deja de importar; si es futura, se cobra a partir de ella
        if (s.startDate && dayNum(s.startDate) <= dayNum(todayISO())) s.startDate = '';
        s.lastPaid = todayISO();
        ui.costTab = 'subs';
        save(); closeSheet(); render();
        toast(`<b>${esc(s.title)}</b> ya cuenta en tus costes fijos`, 'pos');
        break;
      }
      case 'delete-cost': {
        const c = costColl(el.dataset.kind);
        const it = findById(c, id);
        if (!it) return;
        if (!await confirmSheet({ title: 'Eliminar', message: `¿Eliminar «${esc(it.title)}»?${c === 'oneOffPlannedExpenses' ? '' : ' Para pausarlo basta con el interruptor.'}`, okLabel: 'Eliminar', danger: true })) return;
        takeFrom(c, id); delete state.simulator.oneOffAmounts[id]; save(); render();
        break;
      }
      case 'pay-oneoff': payOneOffSheet(id); break;

      case 'sim-view': state.simulator.view = el.dataset.v; save(); render(); break;
      case 'sim-cutoff': state.simulator.cutoffDate = el.dataset.v; save(); render(); break;
      case 'sim-toggle': { const k = el.dataset.k; state.simulator[k] = !state.simulator[k]; state.simulator.view = 'current'; save(); render(); break; }
      case 'sim-unc': {
        const u = findById('uncertainIncome', id);
        if (!u) return;
        const c = state.simulator.uncertain[id] || {};
        state.simulator.uncertain[id] = { ...c, on: !c.on };
        state.simulator.view = 'current'; save(); render();
        break;
      }
      case 'sim-planned': { const s = findById('subscriptions', id); if (s) { s.active = !s.active; save(); render(); } break; }
      case 'sim-oneoff': { const o = findById('oneOffPlannedExpenses', id); if (o) { o.activeInSim = !o.activeInSim; save(); render(); } break; }
      case 'extra-step': {
        const s = state.simulator;
        s.extraIncome = clamp(round2((s.extraIncome || 0) + parseFloat(el.dataset.d)), 0, 100000);
        if (s.extraIncome > 0) s.view = s.view === 'conservative' ? 'current' : s.view;
        save(); render();
        break;
      }
      case 'sim-breakdown': simBreakdownSheet(); break;
      case 'sim-adjust': simAdjustSheet(); break;
      case 'sim-options': simOptionsSheet(); break;
      case 'reset-sim':
        closeSheet();
        state.simulator = defaultSim(state.settings.nextCutoffDate);
        state.oneOffPlannedExpenses.forEach((o) => { o.activeInSim = true; });
        save(); render(); toast('Simulación restablecida', 'info');
        break;

      case 'edit-note': noteSheet(id || null); break;
      case 'delete-note': {
        const n = findById('notes', id);
        if (!n) return;
        if (!await confirmSheet({ title: 'Eliminar nota', message: `¿Eliminar «${esc(n.title)}»? No se puede deshacer.`, okLabel: 'Eliminar', danger: true })) return;
        takeFrom('notes', id); save(); render();
        break;
      }
      case 'calc-step': {
        ui.calc.splitPeople = clamp((parseInt(ui.calc.splitPeople, 10) || 1) + parseInt(el.dataset.d, 10), 1, 99);
        render();
        break;
      }

      case 'export': exportJSON(); break;
      case 'import': document.getElementById('import-file').click(); break;
      case 'settings': settingsSheet(); break;
      case 'install-guide': installSheet(); break;
      case 'native-install':
        if (deferredInstallPrompt) { deferredInstallPrompt.prompt(); try { await deferredInstallPrompt.userChoice; } catch (err) { /* noop */ } deferredInstallPrompt = null; closeSheet(); }
        break;
      case 'restore-defaults': {
        const ok = await confirmSheet({
          title: 'Empezar de cero',
          message: 'Se <b>borrarán todos tus datos</b> de este dispositivo (saldos, pendientes, costes, notas e historial). Exporta antes una copia si la quieres conservar.',
          okLabel: 'Borrar todo', danger: true
        });
        if (!ok) return;
        state = defaultState(); save(); render();
        toast('Todo borrado. Empiezas de cero', 'info');
        break;
      }
      default: break;
    }
  }

  /* ---------------- Formularios ---------------- */
  function handleForm(kind, form) {
    const fd = new FormData(form);
    const get = (k) => (fd.get(k) ?? '').toString().trim();
    const bad = (name, msg) => {
      const i = form.querySelector(`[name="${name}"]`);
      if (i) { i.focus(); i.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); }
      toast(msg, 'neg');
    };
    switch (kind) {
      case 'money': {
        const k = get('kind'), amount = parseAmount(get('amount')), title = get('title');
        if (!(amount > 0)) return bad('amount', 'Pon un importe');
        if (!title) return bad('title', 'Escribe un concepto');
        const account = acc(get('account')), tag = get('tag') === 'project' ? 'project' : 'personal';
        closeSheet();
        if (k === 'pending') {
          state.pendingIncome.push({ id: uid(), title, amount, targetAccount: account, category: tag });
          ui.homeTab = 'pending'; save(); render(); toast(`Pendiente: <b>+${eur(amount)}</b>`, 'info');
        } else if (k === 'doubt') {
          state.uncertainIncome.push({ id: uid(), title, amount, probabilityNote: '', targetAccount: account });
          ui.homeTab = 'doubt'; save(); render(); toast(`En duda: <b>${eur(amount)}</b>`, 'info');
        } else {
          const type = k === 'income' ? 'income' : 'expense';
          const goal = type === 'income' && get('goal') ? findById('goals', get('goal')) : null;
          const sourceAction = 'manual';
          if (type === 'income' && get('repeat')) {
            const t = todayISO(), fixed = { title, amount, account, freq: get('repeat'), weekday: weekdayOf(dayNum(t)), billingDay: parseISO(t).d, active: true };
            const same = state.recurringIncome.find((x) => x.title.toLowerCase() === title.toLowerCase());
            if (same) Object.assign(same, fixed); else state.recurringIncome.push({ id: uid(), startDate: '', endDate: '', ...fixed });
            (same || state.recurringIncome.at(-1)).lastPaid = t;   // el de hoy ya está cobrado
            state.simulator.includeAllowance = true;
          }
          if (goal) incomeToGoal(goal, { title, amount, account, tag, sourceAction });
          else applyTx({ title, amount, type, account, tag, sourceAction });
          ui.homeTab = 'moves';
          if (ui.view !== 'inicio') setView('inicio'); else render();
          if (goal) { goalToast(goal, amount, true); break; }
          toast(`${type === 'income' ? 'Ingreso' : 'Gasto'} <b>${type === 'income' ? '+' : '−'}${eur(amount)}</b> · ${ACCOUNTS[account]}`, type === 'income' ? 'pos' : 'neg', { undo: true });
        }
        break;
      }
      case 'item': {
        const coll = form.dataset.coll, it = findById(coll, form.dataset.id);
        if (!it) return closeSheet();
        const amount = parseAmount(get('amount')), title = get('title');
        if (!(amount > 0)) return bad('amount', 'Importe no válido');
        if (!title) return bad('title', 'Escribe un concepto');
        Object.assign(it, { title, amount, targetAccount: acc(get('account')) });
        if (coll === 'pendingIncome') it.category = get('tag') === 'project' ? 'project' : 'personal';
        else it.probabilityNote = get('note');
        save(); closeSheet(); render(); toast('Guardado', 'pos');
        break;
      }
      case 'cost': {
        const kind = form.dataset.kind, coll = costColl(kind), income = kind === 'income';
        const amount = parseAmount(get('amount')), title = get('title');
        if (!(amount > 0)) return bad('amount', 'Pon un importe');
        if (!title) return bad('title', 'Escribe un nombre');
        if (kind === 'planned' && !isValidISO(get('startDate'))) return bad('startDate', 'Pon la fecha aproximada');
        const data = { title, amount };
        if (kind === 'oneoff') Object.assign(data, { isApprox: fd.get('isApprox') === 'on', activeInSim: fd.get('activeInSim') === 'on' });
        else {
          data.freq = get('freq') === 'week' ? 'week' : 'month';
          if (kind !== 'probable') Object.assign(data, { billingDay: clamp(parseInt(get('billingDay'), 10) || 20, 1, 31), weekday: clamp(parseInt(get('weekday'), 10) || 0, 0, 7) });
          if (income) data.account = acc(get('account'));
          else Object.assign(data, { probable: kind === 'probable', planned: kind === 'planned', isApprox: kind === 'probable' || fd.get('isApprox') === 'on' });
          if (kind === 'planned') data.startDate = get('startDate');
          if (kind !== 'probable') data.endDate = isValidISO(get('endDate')) ? get('endDate') : '';
          if (!income) data.account = acc(get('account'));
        }
        const existing = form.dataset.id ? findById(coll, form.dataset.id) : null;
        if (existing) { Object.assign(existing, data); delete state.simulator.oneOffAmounts[existing.id]; }
        else state[coll].push({ id: uid(), ...(kind === 'oneoff' ? {} : { active: true, startDate: '', billingDay: 20, weekday: 0, lastPaid: todayISO() }), ...data });
        if (income) { ui.fixTab = 'in'; state.simulator.includeAllowance = true; }
        else { ui.fixTab = 'out'; ui.costTab = kind === 'planned' || kind === 'oneoff' ? 'future' : kind === 'probable' ? 'probable' : 'subs'; }
        save(); closeSheet(); render();
        toast(existing ? 'Guardado' : `<b>${esc(title)}</b> añadido`, 'pos');
        break;
      }
      case 'collect': {
        const x = findById('recurringIncome', form.dataset.id), date = x && nextDate(x);
        if (!date) return closeSheet();
        const amount = parseAmount(get('amount'));
        if (!(amount > 0)) return bad('amount', 'Pon lo que te ha llegado');
        applyTx({ title: x.title, amount, type: 'income', account: get('account'), tag: 'personal', sourceAction: 'income-got', link: { fixed: x.id, prev: lastOf(x) } });
        x.lastPaid = date;
        save(); closeSheet(); render();
        toast(`<b>+${eur(amount)}</b> cobrado${amount !== x.amount ? ` (previsto ${eur(x.amount)})` : ''}`, 'pos', { undo: true });
        break;
      }
      case 'contribute': {
        const g = findById('goals', form.dataset.id), src = get('source');
        if (!g) return closeSheet();
        let amount = parseAmount(get('amount')), undo = true;
        if (src === 'due') {
          const [coll, ...rest] = get('due').split(':');
          const it = findById(coll, rest.join(':'));
          if (!it) return;
          amount = it.amount;
          const restore = takeFrom(coll, it.id);
          delete state.simulator.uncertain[it.id];
          incomeToGoal(g, { amount, title: it.title, account: it.targetAccount, tag: it.category, restore });
        } else {
          if (!(amount > 0)) return bad('amount', 'Pon un importe');
          if (src === 'have') {
            amount = Math.min(amount, goalLeft(g));
            if (amount > available()) return bad('amount', `Solo tienes ${eur(Math.max(0, available()))} disponibles`);
            g.contribs.push({ id: uid(), date: todayISO(), amount, label: 'De mi saldo' });
            undo = false;
          } else incomeToGoal(g, { amount, title: get('title') || `Para ${g.title}`, account: get('account'), tag: 'personal' });
        }
        save(); render(); openGoal(g.id); goalToast(g, amount, undo);
        break;
      }
      case 'withdraw': {
        const g = findById('goals', form.dataset.id), amount = parseAmount(get('amount'));
        if (!g) return closeSheet();
        if (!(amount > 0)) return bad('amount', 'Pon un importe');
        if (amount > goalSaved(g)) return bad('amount', `Solo hay ${eur(goalSaved(g))}`);
        g.contribs.push({ id: uid(), date: todayISO(), amount: -amount, label: 'Dinero sacado' });
        save(); render(); openGoal(g.id); toast(`${eur(amount)} vuelven a estar disponibles`, 'info');
        break;
      }
      case 'tx': {
        const t = findById('transactions', form.dataset.id), amount = parseAmount(get('amount')), title = get('title');
        if (!t) return closeSheet();
        if (!(amount > 0)) return bad('amount', 'Importe no válido');
        if (!title) return bad('title', 'Escribe un concepto');
        const effect = (sign) => { state.balances[t.account] = round2(state.balances[t.account] + sign * (t.type === 'income' ? 1 : -1) * t.amount); };
        effect(-1);
        Object.assign(t, { title, amount, type: get('type') === 'income' ? 'income' : 'expense', account: acc(get('account')), tag: get('tag') === 'project' ? 'project' : 'personal' });
        effect(1);
        save(); closeSheet(); render(); toast('Movimiento corregido', 'pos');
        break;
      }
      case 'goal': {
        const amount = parseAmount(get('amount')), title = get('title'), mode = get('mode') === 'plan' ? 'plan' : 'days';
        const date = mode === 'plan' ? state.simulator.cutoffDate : isoAddDays(todayISO(), clamp(parseInt(get('days'), 10) || 1, 1, 3650));
        if (!(amount > 0)) return bad('amount', 'Pon un importe');
        if (!title) return bad('title', 'Escribe qué es');
        const g = form.dataset.id ? findById('goals', form.dataset.id) : null;
        const data = { title, amount, date, mode, icon: get('icon'), kind: get('icon') === 'piggy' ? 'save' : 'buy' };
        if (g) Object.assign(g, data, { active: fd.get('active') === 'on' }); else state.goals.push({ id: uid(), active: true, contribs: [], ...data });
        // si la fecha cae después del corte, se amplía el plazo para que la meta cuente
        const end = goalHorizon(date), moved = end !== state.simulator.cutoffDate;
        state.simulator.cutoffDate = end;
        ui.view = 'plan'; ui.planTab = 'goals';
        save(); closeSheet(); render();
        toast(moved ? `Guardada. Plazo ampliado al <b>${fmtDate(end, false)}</b>` : g ? 'Meta guardada' : 'Meta añadida', 'pos');
        break;
      }
      case 'pay': {
        const coll = form.dataset.coll === 'goals' ? 'goals' : 'oneOffPlannedExpenses';
        const id = form.dataset.id, o = findById(coll, id);
        if (!o) return closeSheet();
        const amount = parseAmount(get('amount'));
        if (!(amount > 0)) return bad('amount', 'Importe no válido');
        const restore = takeFrom(coll, id);
        const tx = applyTx({ title: o.title, amount, type: 'expense', account: get('account'), tag: coll === 'goals' ? 'personal' : 'project', sourceAction: coll === 'goals' ? 'goal' : 'oneoff', restore });
        closeSheet(); render();
        toast(`Pagado <b>−${eur(tx.amount)}</b> · ${ACCOUNTS[tx.account]}`, 'neg', { undo: true });
        break;
      }
      case 'balances': {
        const cash = parseAmount(get('cash')), card = parseAmount(get('card'));
        if (!isFinite(cash)) return bad('cash', 'Efectivo no válido');
        if (!isFinite(card)) return bad('card', 'Tarjeta no válida');
        let n = 0;
        [['cash', cash], ['card', card]].forEach(([k, v]) => {
          const delta = round2(v - state.balances[k]);
          if (delta !== 0) { applyTx({ title: `Ajuste ${ACCOUNTS[k].toLowerCase()}`, amount: Math.abs(delta), type: delta > 0 ? 'income' : 'expense', account: k, tag: 'personal', sourceAction: 'adjust' }); n++; }
        });
        closeSheet(); render();
        toast(n ? 'Saldos cuadrados' : 'Sin cambios', n ? 'pos' : 'info', n === 1 ? { undo: true } : {});
        break;
      }
      case 'note': {
        const title = get('title');
        if (!title) return bad('title', 'Pon un título');
        const content = (fd.get('content') || '').toString();
        const n = form.dataset.id ? findById('notes', form.dataset.id) : null;
        const now = new Date().toISOString();
        if (n) Object.assign(n, { title, content, updatedAt: now });
        else state.notes.push({ id: uid(), title, content, updatedAt: now });
        ui.view = 'notas'; ui.toolsTab = 'notes';
        save(); closeSheet(); render(); toast(n ? 'Nota guardada' : 'Nota creada', 'pos');
        break;
      }
      default: break;
    }
  }

  /* ---------------- Entradas en vivo ---------------- */
  let saveTimer = null;
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 250); };
  function refreshSimView() { if (ui.view === 'plan') render(); }

  function handleInput(e) {
    const t = e.target, sim = state.simulator;
    if (t.matches('input.range')) paintRange(t);
    if (t.dataset.whatif) { whatIf(t); return; }
    if (t.matches('.big-amount input')) { fitAmount(t); return; }
    if (t.dataset.simOneoff) {
      const v = round2(parseFloat(t.value) || 0);
      sim.oneOffAmounts[t.dataset.simOneoff] = v;
      const l = document.querySelector(`[data-adj-label="${CSS.escape(t.dataset.simOneoff)}"]`);
      if (l) l.textContent = '−' + eur(v);
      saveSoon(); refreshSimView(); return;
    }
    if (t.hasAttribute('data-sim-extra')) {
      sim.extraIncome = round2(parseFloat(t.value) || 0);
      const l = document.querySelector('[data-adj-label="extra"]');
      if (l) l.textContent = eur(sim.extraIncome);
      saveSoon(); refreshSimView(); return;
    }
    if (t.dataset.simUncAmt) {
      const v = parseAmount(t.value);
      sim.uncertain[t.dataset.simUncAmt] = { ...(sim.uncertain[t.dataset.simUncAmt] || {}), amount: isFinite(v) ? v : 0 };
      saveSoon(); refreshSimView(); return;
    }
    if (t.dataset.calc) {
      const k = t.dataset.calc;
      ui.calc[k] = t.value;
      if (k === 'splitTotal') document.getElementById('calc-split').innerHTML = calcSplitResults();
      else document.getElementById('calc-subs').innerHTML = calcSubsResults();
    }
  }
  function handleChange(e) {
    const t = e.target, sim = state.simulator;
    if (t.dataset.sim) {
      const k = t.dataset.sim;
      if (t.type === 'checkbox') sim[k] = t.checked;
      else if (k === 'cutoffDate') { if (isValidISO(t.value)) sim.cutoffDate = t.value; }
      else if (k === 'startDate') sim.startDate = isValidISO(t.value) && t.value !== todayISO() ? t.value : '';
      save(); render(); return;
    }
    if (t.hasAttribute('data-cutoff') && isValidISO(t.value)) { state.settings.nextCutoffDate = sim.cutoffDate = t.value; save(); render(); return; }
    if (t.id === 'import-file') { importJSON(t.files && t.files[0]); t.value = ''; }
  }

  /* ---------------- Arranque ---------------- */
  function bind() {
    document.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-nav]');
      if (nav) { e.preventDefault(); closeSheet(); setView(nav.dataset.nav); return; }
      // Selector de fecha "Otra": abrir el calendario nativo
      const dp = e.target.closest('.date-other input[type="date"]');
      if (dp && typeof dp.showPicker === 'function') { try { dp.showPicker(); } catch (err) { /* noop */ } }
      const a = e.target.closest('[data-action]');
      if (!a || a.tagName === 'INPUT') return;
      handleAction(a.dataset.action, a, e);
    });
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.tagName === 'INPUT' && t.type === 'checkbox' && t.dataset.action) { handleAction(t.dataset.action, t, e); return; }
      handleChange(e);
    });
    document.addEventListener('input', handleInput);
    document.addEventListener('submit', (e) => {
      const f = e.target.closest('form[data-form]');
      if (!f) return;
      e.preventDefault();
      handleForm(f.dataset.form, f);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sheetState) { closeSheet(); return; }
      const tag = (e.target.tagName || '').toLowerCase();
      if (sheetState || ['input', 'textarea', 'select'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= VIEWS.length) setView(VIEWS[n - 1].id);
    });
    window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && id !== ui.view) { closeSheet(true); setView(id); } });
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY && e.newValue) { try { state = normalize(JSON.parse(e.newValue)); render(); } catch (err) { /* noop */ } }
    });
    let lastDay = todayISO();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      const charged = processDue();
      if (charged.length || todayISO() !== lastDay) { lastDay = todayISO(); render(); }
      chargedToast(charged);
    });
  }

  /** En algunos iPhone, con la app instalada, el margen de la barra de estado llega a 0:
   *  se mide y, si hace falta, se aplica uno seguro para que la cabecera no quede debajo de la hora. */
  function fixSafeArea() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;top:0;left:0;height:env(safe-area-inset-top,0px);width:1px;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    const h = probe.getBoundingClientRect().height;
    probe.remove();
    if (isStandalone() && isIOS() && h < 20) document.documentElement.style.setProperty('--sat', '50px');
  }

  function init() {
    fixSafeArea();
    const id = location.hash.slice(1);
    ui.view = resolveView(id);
    bind();
    setupPWA();
    const charged = processDue();
    render(true);
    chargedToast(charged);
  }
  function chargedToast(list) {
    if (!list.length) return;
    const names = [...new Set(list.map((t) => t.title))];
    toast(`Pagos automáticos: <b>−${eur(sumBy(list))}</b> · ${esc(names.slice(0, 2).join(', '))}${names.length > 2 ? '…' : ''}`, 'neg', { duration: 6000 });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
