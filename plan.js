/* =========================================================
   MarioCash — plan.js
   Motor de metas: funciones puras, sin estado ni DOM.
   Los días son números enteros (ver dayNum en app.js).
   ========================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MarioPlan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const EPS = 0.004;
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

  /** Ritmo constante mínimo para no bajar nunca de 0. Si un pago cercano aprieta más
   *  que el resto, salen varios tramos: primero el exigente y después el más suave. */
  function stagesFor(checkpoints, start) {
    const stages = [];
    let earned = 0, from = start, last = -Infinity;
    for (;;) {
      let best = null;
      checkpoints.forEach((c) => {
        const need = -c.balance - earned;
        if (c.day <= last || need <= EPS) return;
        const days = Math.max(1, c.day - from);
        const perDay = need / days;
        if (!best || perDay > best.perDay + 1e-9 || (Math.abs(perDay - best.perDay) <= 1e-9 && c.day > best.to)) {
          best = { from, to: c.day, days, amount: r2(need), perDay };
        }
      });
      if (!best) return stages;
      stages.push(best);
      earned = r2(earned + best.amount);
      from = last = best.to;
    }
  }

  function analyze(input) {
    const t = timeline(input);
    const low = t.checkpoints.reduce((a, c) => (c.balance < a.balance ? c : a));
    return {
      rows: t.rows,
      balance: t.balance,              // saldo al final del plazo
      margin: low.balance,             // punto más bajo: lo que se puede gastar sin pasar de 0
      lowDay: low.day,
      missing: Math.max(0, r2(-low.balance)),
      stages: stagesFor(t.checkpoints, input.start)
    };
  }

  const pace = (perDay) => ({ day: ceilCents(perDay), week: ceilCents(perDay * 7), month: ceilCents(perDay * 30) });

  /** Reparte lo que falta entre las metas, por orden de fecha. goals: [{ id, day, amount, label }] */
  function splitByGoal(input, goals) {
    let events = input.events;
    let prev = analyze(input).missing;
    return [...goals].sort((a, b) => a.day - b.day).map((g) => {
      events = [...events, { day: g.day, amount: -g.amount, label: g.label }];
      const now = analyze({ ...input, events }).missing;
      const missing = Math.min(g.amount, r2(now - prev));
      prev = now;
      return { id: g.id, missing, covered: r2(g.amount - missing) };
    });
  }

  return { analyze, pace, splitByGoal };
});
