/* Every number the pages may quote, from the page's own engine. node materials/dac-canon.js > node.json */
const D = require("../assets/dac-live.js"), O = D.opt, out = { plans: {}, exact: {}, picks: {}, spread: {}, common: {}, study: {}, draw: {}, keep: {} };
const S = { base: {}, busy: { busyOn: true }, everyone2: { everyone: 2 }, everyone3: { everyone: 3 }, trainers3: { trainers: 3 }, trainers4: { trainers: 4 }, trainers1: { trainers: 1 }, time1: { weekly: 1 }, time3: { weekly: 3 }, time4: { weekly: 4 }, both: { trainers: 3, weekly: 3 }, small: { group: 8 }, everyone3busy: { everyone: 3, busyOn: true } };
for (const s in S) for (const r of ["greedy", "biggest", "smallest", "waiting", "managers"]) {
  const o = O(S[s]), ord = D.orderBy(r, D.ROLES, o), p = D.plan(D.ROLES, ord, o);
  out.plans[s + "|" + r] = { order: ord, ready: p.ready, weeks: p.weeks, wait: p.wait, learner: p.learner, trainer: p.trainer, hours: p.load.map(x => x.hours), byTrainer: p.load.map(x => x.trainer), dates: p.ready.map(w => D.dateOf(o.start, w)), used: p.used.reduce((a, b) => a + b, 0) };
}
for (const s of ["base", "busy", "trainers3", "time3", "both"]) out.exact[s] = D.exact(D.ROLES, O(S[s]));
for (const r of ["votes", "lost", "pay", "best"]) for (let b = 500; b <= 6000; b += 250) out.picks[r + "|" + b] = D.pick(r, b);
for (const k in D.SPREADS) for (let n = 1; n <= 4; n++) out.spread[k + "|" + n] = D.spread(D.SPREADS[k], n, D.BASE.stepHours);
for (let t = 1; t <= 4; t++) out.common[t] = D.common(t, D.BASE.stepHours);
for (const e of [0, 1, 3, 6]) { out.study[e] = D.many(e, 1, 1000); for (const s of [1, 2, 3, 7]) out.draw[e + "|" + s] = D.draw(e, s); }
for (const a of [0, 1]) for (const b of [0, 1]) out.keep["" + a + b] = D.keep(D.YEAR, a, b);
out.shared = {};
D.SKILLS.forEach((k, i) => { for (let l = 0; l < 4; l++) out.shared[k.id + l] = D.ROLES.filter(r => r.now[i] <= l && r.need[i] > l).reduce((a, r) => a + r.people, 0); });
const base = out.plans["base|greedy"];
out.cost = { learners: base.learner * 30, trainers: 2 * 55000 * base.weeks / 52 };
const loss = out.plans["busy|greedy"];
out.ratio = { busyWait: loss.wait / base.wait, everyone: out.plans["everyone3|greedy"].learner / base.learner, gapToBest: base.wait / out.exact.base.best.wait };
console.log(JSON.stringify(out));
