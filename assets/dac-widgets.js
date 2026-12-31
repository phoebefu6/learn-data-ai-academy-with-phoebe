/* learn-data-ai-academy-with-phoebe - the widgets. Every number comes from DAC in dac-live.js, computed on this page. */
(function () {
  "use strict";
  var A = window.DAC;
  if (!A) return;

  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function num(v, d) { var p = v.toFixed(d || 0).split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }
  function pct(a, b) { return b ? Math.round(100 * a / b) + "%" : "0%"; }
  function day(iso) { var p = iso.split("-"); return +p[2] + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][p[1] - 1] + " " + p[0]; }
  function head(box, title, rail) { add(box, el("h4", "dac-title", title), el("p", "dac-rail", rail)); }
  function label(t) { return el("p", "dac-label", t); }
  function small(t) { return el("p", "dac-small", t); }
  function row() { return add.apply(null, [el("div", "dac-row")].concat([].slice.call(arguments))); }
  function button(text, key, fn, cls) { var b = el("button", "dac-pill " + (cls || ""), text); b.type = "button"; b.dataset.key = key; b.addEventListener("click", fn); return b; }
  function pills(items, cur, onPick, name) {
    var r = el("div", "dac-pills"); r.setAttribute("role", "group"); r.setAttribute("aria-label", name);
    items.forEach(function (it) {
      var b = button(it.label, name + ":" + it.key, function () { onPick(it.key); }, (it.key === cur ? "is-on " : "") + (it.warn ? "is-warn" : ""));
      b.setAttribute("aria-pressed", it.key === cur ? "true" : "false"); r.appendChild(b);
    });
    return r;
  }
  function select(name, opts, cur, onPick) {
    var l = el("label", "dac-field"), s = el("select"); s.dataset.key = "sel:" + name; add(l, el("span", null, name), s);
    opts.forEach(function (o) { var x = el("option", null, o[1]); x.value = o[0]; if (String(o[0]) === String(cur)) x.selected = true; s.appendChild(x); });
    s.addEventListener("change", function () { onPick(s.value); });
    return l;
  }
  function field(name, val, min, max, step, onPick, bare) {
    var i = el("input"); i.type = "number"; i.min = min; i.max = max; i.step = step; i.value = val; i.dataset.key = "in:" + name;
    i.addEventListener("change", function () { var v = parseFloat(i.value); if (isNaN(v)) v = val; if (step === 1) v = Math.round(v); onPick(Math.min(max, Math.max(min, v))); });
    if (bare) { i.setAttribute("aria-label", name); return i; }
    return add(el("label", "dac-field"), el("span", null, name), i);
  }
  function slider(name, val, min, max, step, show, onPick) {
    var l = el("label", "dac-slide"), i = el("input"); i.type = "range"; i.min = min; i.max = max; i.step = step; i.value = val; i.dataset.key = "sl:" + name;
    i.addEventListener("input", function () { onPick(parseFloat(i.value)); });
    return add(l, el("span", null, name + ": " + show(val)), i);
  }
  function tick(name, on, onPick) { var l = el("label", "dac-tick"), i = el("input"); i.type = "checkbox"; i.checked = on; i.dataset.key = "ck:" + name; i.addEventListener("change", function () { onPick(i.checked); }); return add(l, i, el("span", null, name)); }
  function fold(title) { var d = el("details", "dac-fold"); add(d, el("summary", null, title)); for (var i = 1; i < arguments.length; i++) add(d, arguments[i]); return d; }
  function table(cols, rows, foot, cls) {
    var t = el("table", "dac-mini " + (cls || "")), h = el("tr");
    cols.forEach(function (c) { h.appendChild(el("th", null, c)); }); t.appendChild(h);
    rows.concat(foot ? [foot] : []).forEach(function (r, k) { var tr = el("tr", k === rows.length ? "dac-foot" : ""); r.forEach(function (v) { tr.appendChild(v && v.nodeType ? add(el("td"), v) : el("td", null, v)); }); t.appendChild(tr); });
    return add(el("div", "tablescroll dac-scroll"), t);
  }
  function result(bad, big, text) { var v = el("div", "dac-result" + (bad ? " is-bad" : "")); v.setAttribute("aria-live", "polite"); return add(v, el("p", "dac-big", big), text ? small(text) : null); }
  function mount(id, draw) {
    var box = document.getElementById(id); if (!box) return;
    box.classList.add("dac-box");
    var again = function () {
      var a = document.activeElement, f = a && box.contains(a) ? a.dataset.key : null, open = [].map.call(box.querySelectorAll("details.dac-fold"), function (d) { return d.open; });
      box.innerHTML = ""; draw(box, again);
      box.querySelectorAll("details.dac-fold").forEach(function (d, i) { if (open[i]) d.open = true; });
      if (f) [].forEach.call(box.querySelectorAll("[data-key]"), function (n) { if (n.dataset.key === f) n.focus({ preventScroll: true }); });
    };
    again();
  }
  var LV = ["not yet", "knows of it", "does it with help", "does it alone", "teaches others"];

  /* session 1 */
  (function () {
    var rule = "votes", budget = 3000;
    mount("dac-jobs", function (box, again) {
      var p = A.pick(rule, budget), b = A.pick("best", budget);
      head(box, "Eight requests, one training budget", "All eight requests and their numbers are constructed. The page only adds and compares. Hours back is the most that training could save in a month: hours lost, times the share that a skill can fix. The training hours are for a short course for the people who do that job, not for the full matrix of session 2.");
      add(box, label("Choose the courses by"), pills([{ key: "votes", label: "Most requested" }, { key: "lost", label: "Most hours lost" }, { key: "pay", label: "Most hours back per training hour" }, { key: "best", label: "Try all 256 choices" }], rule, function (k) { rule = k; again(); }, "rule"));
      add(box, slider("Training budget", budget, 500, 6000, 250, function (v) { return num(v) + " hours"; }, function (v) { budget = v; again(); }));
      add(box, result(p.back < b.back * 0.6, num(p.back) + " hours back each month, at most", "Uses " + num(p.spent) + " of " + num(budget) + " training hours. The best choice for this budget gives " + num(b.back) + " hours."));
      add(box, table(["Request", "Asked for by", "Hours lost a month", "A skill can fix", "Hours back", "Training hours", "Chosen"], A.JOBS.map(function (j, i) {
        return [j.name, num(j.votes), num(j.lost), Math.round(j.share * 100) + "%", num(j.lost * j.share), num(j.hours), el("span", "dac-tag" + (p.take[i] ? " is-yes" : ""), p.take[i] ? "yes" : "no")];
      }), null, "dac-first"));
    });
  })();

  /* session 2 */
  (function () {
    var at = [0, 0];
    mount("dac-matrix", function (box, again) {
      var r = A.ROLES[at[0]], k = at[1], s = A.BASE.stepHours, one = A.climb(r.now[k], r.need[k], s);
      head(box, "The Estuary Water matrix", "Constructed people and levels. Each cell shows the level most people in the role have now, then the level the job needs. A darker cell is a larger gap. Click a cell. Hours for each level are an assumption: 2, 6, 16 and 30.");
      var t = el("table", "dac-heat"), h = el("tr"); add(h, el("th", null, "Role (people)"));
      A.SKILLS.forEach(function (x) { h.appendChild(el("th", null, x.name)); }); t.appendChild(h);
      A.ROLES.forEach(function (x, i) {
        var tr = el("tr"); tr.appendChild(el("th", null, x.name + " (" + x.people + ")"));
        A.SKILLS.forEach(function (y, j) {
          var g = Math.max(0, x.need[j] - x.now[j]), b = button(x.need[j] ? x.now[j] + " to " + x.need[j] : "not needed", "c" + i + "-" + j, function () { at = [i, j]; again(); }, "dac-cell g" + g + (i === at[0] && j === k ? " is-cur" : ""));
          b.classList.remove("dac-pill"); b.setAttribute("aria-label", x.name + ", " + y.name + ", now " + x.now[j] + ", needed " + x.need[j]);
          tr.appendChild(add(el("td"), b));
        });
        t.appendChild(tr);
      });
      add(box, add(el("div", "tablescroll dac-scroll"), t));
      add(box, result(false, r.name + ": " + A.SKILLS[k].name.toLowerCase(), r.need[k] <= r.now[k] ? (r.need[k] ? "Now " + r.now[k] + " (" + LV[r.now[k]] + "). The job needs " + r.need[k] + ". No training." : "This job does not need it. No training.")
        : "Now " + r.now[k] + " (" + LV[r.now[k]] + "). The job needs " + r.need[k] + " (" + LV[r.need[k]] + "). That is " + one + " hours for each person and " + num(one * r.people) + " hours for " + r.people + " people."));
      var L = A.load(A.ROLES, A.BASE), sum = L.reduce(function (a, x) { return a + x.learner; }, 0);
      add(box, small("All gaps together: " + num(sum) + " learner hours for " + A.ROLES.reduce(function (a, x) { return a + x.people; }, 0) + " people."));
    });
  })();
  (function () {
    var c = A.SPREADS.said.slice(), need = 3, name = "said";
    mount("dac-spread", function (box, again) {
      var s = A.spread(c, need, A.BASE.stepHours);
      head(box, "The same 24 analysts, asked and tested", "Constructed. Skill: build and check models. Type how many people stand at each level, or load one of the two sets. The page adds the hours person by person.");
      add(box, pills([{ key: "said", label: "What they said" }, { key: "shown", label: "What a small task showed" }], name, function (k) { name = k; c = A.SPREADS[k].slice(); again(); }, "set"));
      var r = el("div", "dac-row");
      c.forEach(function (v, i) { add(r, field("Level " + i + ", " + LV[i], v, 0, 500, 1, function (x) { c[i] = x; name = ""; again(); })); });
      add(box, r, select("Level the job needs", [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], need, function (v) { need = +v; again(); }));
      add(box, result(false, num(s.hours) + " training hours", s.short + " of " + s.n + " people are below level " + need + ". The average level is " + s.avg.toFixed(2) + ". If you round the average down and treat everybody as that level, you plan " + num(s.flat) + " hours."));
    });
  })();

  /* session 3 */
  (function () {
    var t = 2;
    mount("dac-paths", function (box, again) {
      var c = A.common(t, A.BASE.stepHours);
      head(box, "One course for everybody, checked role by role", "Same constructed matrix. The course takes everyone from level 0 to one target in all six skills. Useful hours teach a step that this role needs and does not have yet.");
      add(box, pills([1, 2, 3].map(function (x) { return { key: x, label: "Everyone to level " + x }; }), t, function (k) { t = k; again(); }, "target"));
      add(box, result(true, num(c.useful) + " of " + num(c.sat) + " hours are useful (" + pct(c.useful, c.sat) + ")", "Every person sits " + c.full + " hours. After it, " + num(c.missing) + " of the " + num(c.need) + " hours that the jobs need are still missing."));
      add(box, table(["Role", "Hours in the course", "Useful", "Not useful", "Still missing after"], c.rows.map(function (r) { return [r.name, r.sat, r.useful, r.sat - r.useful, r.missing]; }), null, "dac-first"));
      add(box, small("Hours for each person. Paths by role would take " + num(c.need) + " hours for the whole company and leave nothing missing."));
    });
  })();

  /* session 4: the planner */
  (function () {
    var fresh = function () { return JSON.parse(JSON.stringify(A.ROLES)); };
    var roles = fresh(), o = A.opt(), rule = "greedy", mine = null, all = null, preset = "base";
    var ref = A.plan(A.ROLES, A.orderBy("greedy", A.ROLES, A.opt()), A.opt());
    var PRE = [
      { key: "base", label: "The plan", set: {} }, { key: "every", label: "Everyone on everything", warn: true, set: { everyone: 3 } },
      { key: "busy", label: "Dry season", warn: true, set: { busyOn: true } }, { key: "trainer", label: "One more trainer", set: { trainers: 3 } },
      { key: "time", label: "One more hour a week", set: { weekly: 3 } }, { key: "both", label: "Both", set: { trainers: 3, weekly: 3 } }];
    mount("dac-bench", function (box, again) {
      var ord = mine || A.orderBy(rule, roles, o), p = A.plan(roles, ord, o), change = function () { all = null; preset = ""; again(); };
      var set = function (k) { return function (v) { o[k] = v; change(); }; };
      head(box, "The academy planner", "Computed on this page, week by week. People, levels, hours and trainers are constructed, and you can change them. Three simplifications: everybody in a role starts at the same level, a role moves forward as one group, and hours in class always turn into the level. Real people are slower and less even.");
      add(box, pills(PRE, preset, function (k) { preset = k; roles = fresh(); mine = null; all = null; rule = "greedy"; o = A.opt(PRE.filter(function (x) { return x.key === k; })[0].set); again(); }, "preset"));
      add(box, row(
        select("Order of roles", Object.keys(A.ORDERS).map(function (k) { return [k, A.ORDERS[k].name]; }).concat([["managers", "Managers first, then as the first rule"]], mine ? [["mine", "My own order"]] : []), mine ? "mine" : rule, function (v) { if (v !== "mine") { rule = v; mine = null; } preset = ""; again(); }),
        select("Teach", [[0, "Only what each job needs"], [2, "Everyone to level 2 in all skills"], [3, "Everyone to level 3 in all skills"]], o.everyone, function (v) { set("everyone")(+v); }),
        field("Trainers", o.trainers, 1, 12, 1, set("trainers")), field("Learning hours a week", o.weekly, 0.5, 8, 0.5, set("weekly")), field("People in a group", o.group, 4, 40, 1, set("group"))));
      add(box, row(tick("Dry season: no learning time for the three operational roles in weeks " + o.busyFrom + " to " + o.busyTo, o.busyOn, set("busyOn"))));
      var last = Math.max.apply(null, p.ready.map(function (w) { return w === null ? o.maxWeeks : w; }));
      var bad = p.wait > ref.wait * 1.1;
      add(box, result(bad, p.done ? num(p.learner) + " learner hours, last role ready on " + day(A.dateOf(o.start, last)) + " (week " + last + ")" : "Not finished after ten years. Add trainers or time.",
        num(p.trainer) + " trainer hours, with " + num(p.cap) + " available each week. Work that waits: " + num(p.wait) + " tasks, against " + num(ref.wait) + " in the starting plan."));
      var span = Math.max(60, p.weeks), chart = el("div", "dac-gantt");
      ord.forEach(function (i, pos) {
        var L = p.load[i], full = o.weekly, line = el("div", "dac-g"), track = el("div", "dac-track"), run = null, nm = el("div", "dac-gname");
        add(nm, el("b", null, (pos + 1) + ". " + L.name), el("span", null, L.people + " people, " + num(L.hours, L.hours % 1 ? 1 : 0) + " h each"));
        if (pos) nm.appendChild(button("Move up", "up" + i, function () { var q = ord.slice(); q[pos] = ord[pos - 1]; q[pos - 1] = i; mine = q; preset = ""; again(); }, "dac-up"));
        if (o.busyOn && roles[i].busy) { var z = el("i", "is-shut"); z.style.left = 100 * (o.busyFrom - 1) / span + "%"; z.style.width = 100 * (o.busyTo - o.busyFrom + 1) / span + "%"; track.appendChild(z); }
        p.grid.forEach(function (g, w) {
          var k = g[i] > 0 ? (g[i] > full - 1e-6 ? "is-full" : "is-part") : null;
          if (run && k === run.k) run.n++;
          else { if (run && run.k) seg(run); run = { k: k, a: w, n: 1 }; }
        });
        if (run && run.k) seg(run);
        function seg(s) { var b = el("i", s.k); b.style.left = 100 * s.a / span + "%"; b.style.width = 100 * s.n / span + "%"; track.appendChild(b); }
        add(line, nm, track, el("div", "dac-gend", p.ready[i] === null ? "not ready" : p.ready[i] === 0 ? "no gap" : "week " + p.ready[i] + ", " + day(A.dateOf(o.start, p.ready[i])))); chart.appendChild(line);
      });
      add(box, label("Training order and ready dates"), chart, small("Dark: the role learns as fast as its hours allow. Light: it gets only part of a trainer. Empty: it waits. The scale is " + span + " weeks. Ready means that the role has finished its whole course list."));
      add(box, row(button("Try all orders of the seven roles", "all", function () { all = A.exact(roles, o); again(); }, "is-go")));
      if (all) add(box, result(false, "Best order: " + num(all.best.wait) + " tasks wait. Yours: " + num(p.wait) + ".", num(all.n) + " orders tried. The middle one gives " + num(all.median) + ", the worst " + num(all.worst.wait) + ". Best: " + all.best.order.map(function (i) { return roles[i].name.toLowerCase(); }).join(", ") + "."),
        row(button("Load the best order", "load", function () { mine = all.best.order.slice(); preset = ""; again(); })));
      var ed = roles.map(function (r, i) {
        var cells = [r.name, field(r.name + ", people", r.people, 1, 100000, 1, function (v) { r.people = v; change(); }, true), field(r.name + ", tasks that wait each week", r.tasks, 0, 100000, 1, function (v) { r.tasks = v; change(); }, true)];
        A.SKILLS.forEach(function (s, k) {
          var two = el("span", "dac-two");
          ["now", "need"].forEach(function (w) { add(two, field(r.name + ", " + s.name + ", level " + w, r[w][k], 0, 4, 1, function (v) { r[w][k] = v; change(); }, true)); }); cells.push(two);
        });
        return cells;
      });
      add(box, fold("Change the people, the levels and the hours", table(["Role", "People", "Tasks waiting a week"].concat(A.SKILLS.map(function (s) { return s.name + " (now, need)"; })), ed, null, "dac-edit"),
        row(field("Hours, level 0 to 1", o.stepHours[0], 0, 200, 1, step(0)), field("1 to 2", o.stepHours[1], 0, 200, 1, step(1)), field("2 to 3", o.stepHours[2], 0, 200, 1, step(2)), field("3 to 4", o.stepHours[3], 0, 200, 1, step(3)), field("Teaching hours a week, each trainer", o.trainerWeek, 1, 40, 1, set("trainerWeek")))));
      function step(i) { return function (v) { o.stepHours = o.stepHours.slice(); o.stepHours[i] = v; change(); }; }
      add(box, fold("How it is worked out", small("Trainer hours for a role = groups of " + o.group + " x hours for each person x 0.4 (the part with a trainer) x 1.5 (teaching and preparation). The other 60% is practice on real work. Each week the trainers serve the first role on the list as fast as its people have time, then the next. Work that waits = tasks that need this role each week x the week the role is ready, added up. Order rule 1 puts the most waiting tasks for each trainer hour first."),
        small("Not included: trainers' holidays, people who miss a class, different starting levels in a role, forgetting, and the cost of a wrong decision.")));
    });
  })();

  /* session 5 */
  (function () {
    var eff = 3, seed = 1, sum = {};
    var ROWS = [["before", "Trained volunteers, before and after", "No comparison"], ["after", "Volunteers against the others, after only", "Who was better already?"], ["keen", "Growth of volunteers against growth of the others", "Who was improving already?"], ["random", "Growth, when a random draw decides who goes first", "The fair test"]];
    mount("dac-study", function (box, again) {
      var d = A.draw(eff, seed), m = sum[eff] || (sum[eff] = A.many(eff, 1, 1000));
      head(box, "Four ways to measure the same course", "Constructed and computed here: 60 crews, 30 trained first. The measure is work orders completed right the first time, out of 100. You set the true effect of the course. Built in: a new form helps every crew by 4 points, and keen crews are better and improve faster by themselves. The course rating does not depend on the effect: we built it that way, because the research on ratings points there.");
      add(box, slider("True effect of the course", eff, 0, 8, 1, function (v) { return v + (v === 1 ? " point" : " points"); }, function (v) { eff = v; again(); }));
      add(box, pills([{ key: "0", label: "The course does nothing", warn: true }, { key: "3", label: "It adds 3 points" }], String(eff), function (k) { eff = +k; again(); }, "effect"));
      add(box, row(button("Run another year", "again", function () { seed++; again(); }, "is-go"), el("span", "dac-small", "Year " + seed + ". Same company, new chance.")));
      var X = function (v) { return Math.max(0, Math.min(100, 100 * (v + 4) / 24)); }, g = el("div", "dac-est");
      ROWS.forEach(function (r) {
        var e = d[r[0]], hit = e.lo <= eff && eff <= e.hi, ln = el("div", "dac-e"), tr = el("div", "dac-axis"), z = el("i", "is-zero"), t = el("i", "is-true"), b = el("i", "is-range" + (hit ? "" : " is-miss")), pt = el("i", "is-point" + (hit ? "" : " is-miss"));
        z.style.left = X(0) + "%"; t.style.left = X(eff) + "%"; b.style.left = X(e.lo) + "%"; b.style.width = X(e.hi) - X(e.lo) + "%"; pt.style.left = X(e.est) + "%";
        add(tr, z, t, b, pt);
        add(ln, add(el("div", "dac-ename"), el("b", null, r[1]), el("span", null, r[2])), tr, el("div", "dac-gend", e.est.toFixed(1) + " points (" + e.lo.toFixed(1) + " to " + e.hi.toFixed(1) + ")")); g.appendChild(ln);
      });
      add(box, g, small("Dashed line: no effect. Solid line: the true effect. Bar: the range the study would report (about 95%). The scale runs from -4 to 20 points. Red: the range misses the truth."));
      add(box, result(eff === 0, "Course rating: " + d.likes.toFixed(1) + " out of 5", "It stays about the same whatever effect you choose."));
      add(box, fold("The same test, a thousand times", table(["Method", "Average answer", "Range holds the truth", "Range is above zero"], ROWS.map(function (r) { var q = m[r[0]]; return [r[1], q.mean.toFixed(1), num(q.cover) + " of 1,000", num(q.clear) + " of 1,000"]; }), null, "dac-first")));
    });
  })();

  /* session 6 */
  (function () {
    var p = {}, k; for (k in A.YEAR) p[k] = A.YEAR[k];
    mount("dac-year", function (box, again) {
      var S = [[0, 0, "One big year, then stop"], [0, 1, "Practice every month"], [1, 0, "Starter path for new people"], [1, 1, "Both"]].map(function (x) { return { name: x[2], v: A.keep(p, x[0], x[1]) }; });
      var set = function (q) { return function (v) { p[q] = v; again(); }; };
      head(box, "How long does the result last?", "Constructed rates, computed here. Share of people at the level their job needs. It falls when trained people leave and when skills are not used. Every rate is an assumption. Use your own.");
      add(box, row(field("People who leave in a year, %", p.leave, 0, 60, 1, set("leave")), field("Skills lost each month without practice, %", p.fade, 0, 20, 0.5, set("fade")), field("Lost each month with practice, %", p.refreshed, 0, 20, 0.5, set("refreshed")), field("New people who finish the starter path, %", p.join, 0, 100, 5, set("join"))));
      var W = Math.max(280, Math.min(640, (box.clientWidth || 640) - 40)), H = 250, X = function (t) { return 44 + t * (W - 60) / p.months; }, Y = function (v) { return 14 + (100 - v) * 2; }, NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "0 0 " + W + " " + H); s.setAttribute("role", "img"); s.setAttribute("class", "dac-line");
      s.setAttribute("aria-label", "Share of people at the needed level after 24 months. " + S.map(function (x) { return x.name + ": " + x.v[p.months].toFixed(0) + "%"; }).join(". "));
      var put = function (tag, at, txt) { var n = document.createElementNS(NS, tag); for (var a in at) n.setAttribute(a, at[a]); if (txt != null) n.textContent = txt; s.appendChild(n); };
      [0, 25, 50, 75, 100].forEach(function (v) { put("line", { x1: 44, x2: W - 16, y1: Y(v), y2: Y(v), "class": "gr" }); put("text", { x: 38, y: Y(v) + 4, "text-anchor": "end" }, v + "%"); });
      [0, 6, 12, 18, 24].forEach(function (t) { put("text", { x: X(t), y: H - 14, "text-anchor": t === 24 ? "end" : "middle" }, t ? (W < 420 ? "m. " : "month ") + t : "start"); });
      S.forEach(function (x, i) { put("polyline", { points: x.v.map(function (v, t) { return X(t).toFixed(1) + "," + Y(v).toFixed(1); }).join(" "), "class": "l" + i }); });
      add(box, add(el("div", "dac-scroll"), s));
      add(box, table(["What you do after year one", "Month 12", "Month 24", "People at level, of 850"], S.map(function (x, i) { var n = el("span"); add(n, el("i", "dac-key l" + i), document.createTextNode(x.name)); return [n, x.v[12].toFixed(0) + "%", x.v[24].toFixed(0) + "%", num(x.v[24] * 8.5)]; }), null, "dac-first"));
      add(box, small("All four start with " + p.start + "% of people at level. New people arrive as fast as others leave, start without the skill, and need " + p.lag + " months for the starter path."));
    });
  })();
})();
