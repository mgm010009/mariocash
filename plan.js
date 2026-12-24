/* =========================================================
   MarioCash — plan.js
   Motor del plan: funciones puras, sin estado ni DOM.
   Los días son números enteros (ver dayNum en app.js).
   ========================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MarioPlan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100 || 0;
  /** Redondea hacia arriba al céntimo: con el ritmo mostrado siempre se llega. */
  const ceilCents = (n) => Math.ceil(n * 100 - 1e-6) / 100;

  /** Recorre los movimientos por orden de día. En un mismo día, primero lo que entra.
   *  events: [{ day, amount (+ entra / − sale), label }] */
  function timeline({ start, end, opening, events }) {
    const rows = events
      .filter((e) => e.day <= end && e.amount)
      .map((e) => ({ ...e, day: Math.max(start, e.day) }))
      .sort((a, b) => a.day - b.day || b.amount - a.amount);
    let balance = r2(opening);
    const byDay = new Map([[start, balance]]);
    rows.forEach((e) => {
      balance = r2(balance + e.amount);
      e.balance = balance;
      byDay.set(e.day, balance);
    });
    return { rows, balance, checkpoints: [...byDay].map(([day, bal]) => ({ day, balance: bal })) };
  }

  function analyze(input) {
    const t = timeline(input);
    const low = t.checkpoints.reduce((a, c) => (c.balance < a.balance ? c : a));
    return {
      rows: t.rows,
      balance: t.balance,              // lo que queda al final
      margin: low.balance,             // punto más bajo del camino
      lowDay: low.day
    };
  }

  /** Cuánto hay que ganar al día para reunir una cantidad. */
  const perDay = (amount, days) => ceilCents(amount / Math.max(1, days));

  /** Reparte una cantidad en cuotas iguales, una por día de la lista. La última ajusta los céntimos,
   *  así la suma es siempre exacta. */
  function instalments(amount, days) {
    const each = ceilCents(amount / days.length), out = [];
    let left = r2(amount);
    days.forEach((day) => { const v = Math.min(each, left); if (v > 0) out.push({ day, amount: r2(v) }); left = r2(left - v); });
    return out;
  }

  return { analyze, perDay, instalments };
});
