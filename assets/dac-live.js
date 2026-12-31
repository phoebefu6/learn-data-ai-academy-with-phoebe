/* Estuary Water academy planner. Plain JS, offline. Company, people, hours and rates are constructed.
   Works in the browser (window.DAC) and in Node (require). */
(function (root) {
  "use strict";
  var SKILLS = [
    { id: "record", name: "Record data well" },
    { id: "read", name: "Read and question a chart" },
    { id: "decide", name: "Decide with uncertain numbers" },
    { id: "ai", name: "Use AI tools safely" },
    { id: "query", name: "Find and join data" },
    { id: "model", name: "Build and check models" }
  ];
  /* now and need: levels 0 to 4, in the order of SKILLS. tasks: pieces of work a week that wait for this role. */
  var ROLES = [
    { id: "field", name: "Field crews", people: 420, tasks: 90, busy: true, now: [1, 0, 0, 0, 0, 0], need: [3, 1, 0, 1, 0, 0] },
    { id: "control", name: "Control room", people: 48, tasks: 40, busy: true, now: [2, 1, 1, 0, 0, 0], need: [3, 3, 2, 1, 0, 0] },
    { id: "service", name: "Customer service", people: 130, tasks: 55, busy: true, now: [2, 1, 0, 1, 0, 0], need: [3, 2, 0, 3, 0, 0] },
    { id: "planners", name: "Asset planners", people: 60, tasks: 35, busy: false, now: [2, 2, 1, 1, 1, 0], need: [2, 3, 3, 2, 2, 1] },
    { id: "engineers", name: "Engineers", people: 90, tasks: 20, busy: false, now: [2, 2, 2, 1, 0, 0], need: [2, 3, 3, 2, 1, 0] },
    { id: "analysts", name: "Analysts", people: 24, tasks: 18, busy: false, now: [3, 3, 2, 2, 3, 1], need: [3, 3, 3, 3, 4, 3] },
    { id: "managers", name: "Managers", people: 78, tasks: 30, busy: false, now: [1, 1, 1, 0, 0, 0], need: [1, 3, 3, 2, 0, 0] }
  ];
  var BASE = {
    stepHours: [2, 6, 16, 30], weekly: 2, trainers: 2, trainerWeek: 18, group: 12, taught: 0.4, prep: 1.5,
    start: "2027-01-04", busyOn: false, busyFrom: 22, busyTo: 35, everyone: 0, maxWeeks: 520
  };

  function climb(from, to, step) { var h = 0; for (var l = from; l < to; l++) h += step[l]; return h; }
  function needOf(r, k, everyone) { return everyone ? Math.max(everyone, r.need[k]) : r.need[k]; }
  function perPerson(r, o) {
    var h = 0;
    for (var k = 0; k < SKILLS.length; k++) h += climb(r.now[k], needOf(r, k, o.everyone), o.stepHours);
    return h;
  }
  function groups(r, o) { return Math.ceil(r.people / o.group); }
  function load(roles, o) {
    return roles.map(function (r) {
      var h = perPerson(r, o), g = groups(r, o);
      return { id: r.id, name: r.name, people: r.people, tasks: r.tasks, hours: h, learner: h * r.people, groups: g, trainer: g * h * o.taught * o.prep };
    });
  }
  /* Week by week. Trainers serve the first role in the order as fast as its people have time, then the next. */
  function plan(roles, order, o) {
    var L = load(roles, o), left = L.map(function (x) { return x.hours; }), ready = L.map(function (x) { return x.hours > 0 ? 0 : -1; });
    var open = ready.filter(function (x) { return x === 0; }).length, cap = o.trainers * o.trainerWeek, used = [], grid = [], w = 0;
    ready = ready.map(function (x) { return x === -1 ? 0 : null; });
    while (open && w < o.maxWeeks) {
      w++;
      var free = cap, row = L.map(function () { return 0; });
      for (var q = 0; q < order.length; q++) {
        var i = order[q];
        if (left[i] <= 0) continue;
        var time = o.busyOn && roles[i].busy && w >= o.busyFrom && w <= o.busyTo ? 0 : o.weekly;
        var rate = L[i].groups * o.taught * o.prep, dx = Math.min(time, left[i], free / rate);
        if (dx <= 1e-9) continue;
        left[i] -= dx; free -= dx * rate; row[i] = dx;
        if (left[i] <= 1e-9) { left[i] = 0; ready[i] = w; open--; }
      }
      grid.push(row); used.push(cap - free);
    }
    var wait = 0;
    for (var j = 0; j < L.length; j++) wait += L[j].tasks * (ready[j] === null ? o.maxWeeks : ready[j]);
    var sum = function (k) { return L.reduce(function (a, x) { return a + x[k]; }, 0); };
    return { load: L, ready: ready, weeks: w, done: open === 0, wait: wait, learner: sum("learner"), trainer: sum("trainer"), grid: grid, used: used, cap: cap };
  }
  function byKey(roles, o, f) {
    var L = load(roles, o);
    return L.map(function (_, i) { return i; }).sort(function (a, b) { return f(L[b]) - f(L[a]) || a - b; });
  }
  var ORDERS = {
    greedy: { name: "Most waiting work per trainer hour", f: function (x) { return x.trainer ? x.tasks / x.trainer : 1e9; } },
    biggest: { name: "Biggest role first", f: function (x) { return x.people; } },
    smallest: { name: "Smallest role first", f: function (x) { return -x.people; } },
    waiting: { name: "Most waiting work first", f: function (x) { return x.tasks; } }
  };
  function orderBy(name, roles, o) {
    if (name === "managers") { var g = orderBy("greedy", roles, o), m = roles.length - 1; return [m].concat(g.filter(function (i) { return i !== m; })); }
    return byKey(roles, o, ORDERS[name].f);
  }
  /* Tries every order of the roles. 7 roles: 5,040 orders. */
  function exact(roles, o) {
    var best = null, worst = null, n = 0, within = 0, waits = [];
    (function go(a, rest) {
      if (!rest.length) {
        var p = plan(roles, a, o); n++; waits.push(p.wait);
        if (!best || p.wait < best.wait) best = { wait: p.wait, order: a.slice(), ready: p.ready, weeks: p.weeks };
        if (!worst || p.wait > worst.wait) worst = { wait: p.wait, order: a.slice(), weeks: p.weeks };
        return;
      }
      for (var i = 0; i < rest.length; i++) go(a.concat(rest[i]), rest.slice(0, i).concat(rest.slice(i + 1)));
    })([], roles.map(function (_, i) { return i; }));
    waits.sort(function (a, b) { return a - b; });
    return { n: n, best: best, worst: worst, median: (waits[n / 2 - 1] + waits[n / 2]) / 2 };
  }
  function dateOf(start, week) { /* the Friday of that week; start is a Monday */
    var p = start.split("-"), d = new Date(Date.UTC(+p[0], p[1] - 1, +p[2]));
    d.setUTCDate(d.getUTCDate() + (week - 1) * 7 + 4);
    return d.toISOString().slice(0, 10);
  }

  /* session 1: jobs that lose hours */
  var JOBS = [
    { id: "pipe", name: "Repairs closed with the wrong pipe code", lost: 380, share: 0.5, hours: 1700, votes: 4 },
    { id: "alarm", name: "The same alarm checked twice", lost: 120, share: 0.3, hours: 300, votes: 9 },
    { id: "letters", name: "Customer letters rewritten by hand", lost: 260, share: 0.6, hours: 780, votes: 88 },
    { id: "meter", name: "Meter readings typed twice", lost: 340, share: 0, hours: 400, votes: 35 },
    { id: "pumps", name: "The pump replacement list, argued over monthly", lost: 150, share: 0.5, hours: 620, votes: 12 },
    { id: "leaks", name: "A leak report that nobody trusts", lost: 210, share: 0.4, hours: 540, votes: 21 },
    { id: "charts", name: "Simple charts, requested from analysts", lost: 180, share: 0.7, hours: 900, votes: 47 },
    { id: "ml", name: "A machine learning course for everyone", lost: 20, share: 0.5, hours: 2000, votes: 140 }
  ];
  function pick(rule, budget) {
    var take = [], spent = 0, i, m;
    if (rule === "best") {
      var top = -1;
      for (m = 0; m < 1 << JOBS.length; m++) {
        var h = 0, g = 0;
        for (i = 0; i < JOBS.length; i++) if (m >> i & 1) { h += JOBS[i].hours; g += JOBS[i].lost * JOBS[i].share; }
        if (h <= budget && (g > top + 1e-9 || (Math.abs(g - top) < 1e-9 && h < spent))) { top = g; spent = h; take = JOBS.map(function (_, q) { return m >> q & 1; }); }
      }
    } else {
      var f = { votes: function (x) { return x.votes; }, lost: function (x) { return x.lost; }, pay: function (x) { return x.lost * x.share / x.hours; } }[rule];
      take = JOBS.map(function () { return 0; });
      JOBS.map(function (_, q) { return q; }).sort(function (a, b) { return f(JOBS[b]) - f(JOBS[a]) || a - b; }).forEach(function (q) {
        if (f(JOBS[q]) > 0 && spent + JOBS[q].hours <= budget) { take[q] = 1; spent += JOBS[q].hours; }
      });
    }
    var back = 0; JOBS.forEach(function (x, q) { if (take[q]) back += x.lost * x.share; });
    return { take: take, spent: spent, back: back };
  }

  /* session 2: a spread of people over levels 0 to 4 */
  var SPREADS = { said: [0, 4, 8, 10, 2], shown: [3, 10, 7, 4, 0] };
  function spread(counts, need, step) {
    var n = 0, s = 0, h = 0, short = 0;
    counts.forEach(function (c, l) { n += c; s += c * l; h += c * climb(l, need, step); if (l < need) short += c; });
    var avg = n ? s / n : 0;
    return { n: n, avg: avg, hours: h, short: short, flat: n * climb(Math.floor(avg), need, step) };
  }

  /* session 3: one course for everyone, from level 0 to a target in all six skills */
  function common(target, step) {
    var full = SKILLS.length * climb(0, target, step);
    var rows = ROLES.map(function (r) {
      var useful = 0, need = 0;
      for (var k = 0; k < SKILLS.length; k++) { useful += climb(r.now[k], Math.min(target, r.need[k]), step); need += climb(r.now[k], r.need[k], step); }
      return { name: r.name, people: r.people, sat: full, useful: useful, need: need, missing: need - useful };
    });
    var t = function (k) { return rows.reduce(function (a, x) { return a + x.people * x[k]; }, 0); };
    return { full: full, rows: rows, sat: t("sat"), useful: t("useful"), need: t("need"), missing: t("missing") };
  }

  /* session 5: seeded draws */
  function rng(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var STUDY = { teams: 60, trained: 30, base: 62, skill: 5, drive: 2, noise: 3, trend: 4 };
  function draw(effect, seed) {
    var u = rng(seed), g = function () { var s = -6; for (var i = 0; i < 12; i++) s += u(); return s; }, T = [];
    for (var i = 0; i < STUDY.teams; i++) {
      var s = g(), z = g(), e0 = g(), e1 = g(), r = u(), like = g();
      T.push({ i: i, keen: s + z, pre: STUDY.base + STUDY.skill * s + STUDY.noise * e0, post0: STUDY.base + STUDY.skill * s + STUDY.trend + STUDY.drive * z + STUDY.noise * e1, r: r, like: 4.3 + 0.25 * like });
    }
    var half = function (k) { var on = {}; T.slice().sort(function (a, b) { return b[k] - a[k] || a.i - b.i; }).slice(0, STUDY.trained).forEach(function (t) { on[t.i] = 1; }); return on; };
    var est = function (on, f, two) {
      var A = [], B = [];
      T.forEach(function (t) { var v = f(t, on[t.i] ? effect : 0); (on[t.i] ? A : B).push(v); });
      var ms = function (x) { var m = x.reduce(function (a, b) { return a + b; }, 0) / x.length; return [m, x.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (x.length - 1) / x.length]; };
      var a = ms(A), b = two ? ms(B) : [0, 0], half95 = 2 * Math.sqrt(a[1] + b[1]);
      return { est: a[0] - b[0], lo: a[0] - b[0] - half95, hi: a[0] - b[0] + half95 };
    };
    var V = half("keen"), R = half("r"), gain = function (t, e) { return t.post0 + e - t.pre; }, after = function (t, e) { return t.post0 + e; };
    var likes = T.filter(function (t) { return V[t.i]; }).reduce(function (a, t) { return a + t.like; }, 0) / STUDY.trained;
    return { before: est(V, gain, false), after: est(V, after, true), keen: est(V, gain, true), random: est(R, gain, true), likes: likes };
  }
  function many(effect, seed, n) {
    var out = { likes: 0 }, keys = ["before", "after", "keen", "random"];
    keys.forEach(function (k) { out[k] = { mean: 0, cover: 0, clear: 0 }; });
    for (var i = 0; i < n; i++) {
      var d = draw(effect, seed + i);
      out.likes += d.likes / n;
      keys.forEach(function (k) { out[k].mean += d[k].est / n; if (d[k].lo <= effect && effect <= d[k].hi) out[k].cover++; if (d[k].lo > 0) out[k].clear++; });
    }
    return out;
  }

  /* session 6: how long the result lasts */
  var YEAR = { start: 90, leave: 12, fade: 1.5, refreshed: 0.5, join: 80, lag: 3, months: 24 };
  function keep(p, onboard, refresh) {
    var out = [p.start], m = 1 - Math.pow(1 - p.leave / 100, 1 / 12), f = (refresh ? p.refreshed : p.fade) / 100;
    for (var t = 1; t <= p.months; t++) out.push(out[t - 1] * (1 - m) * (1 - f) + (onboard && t > p.lag ? 100 * m * p.join / 100 : 0));
    return out;
  }

  var DAC = { SKILLS: SKILLS, ROLES: ROLES, BASE: BASE, ORDERS: ORDERS, JOBS: JOBS, SPREADS: SPREADS, STUDY: STUDY, YEAR: YEAR, climb: climb, load: load, plan: plan, orderBy: orderBy, exact: exact, dateOf: dateOf, pick: pick, spread: spread, common: common, draw: draw, many: many, keep: keep, rng: rng,
    opt: function (x) { var o = {}, k; for (k in BASE) o[k] = BASE[k]; for (k in x || {}) o[k] = x[k]; return o; } };
  if (typeof module !== "undefined" && module.exports) module.exports = DAC; else root.DAC = DAC;
})(this);
