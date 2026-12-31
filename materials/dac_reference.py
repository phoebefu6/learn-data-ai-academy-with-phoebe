"""Second, separate calculation of every number in dac-canon.js. Standard library only.

    python3 materials/dac_reference.py > python.json

The plan is worked out with exact fractions, not decimals, and from the tables below, not from the page's file.
"""
import json
import math
from datetime import date, timedelta
from fractions import Fraction as F
from itertools import combinations, permutations

# role: people, tasks waiting a week, busy in the dry season, (now, need) for each of six skills
TABLE = """
field    420 90 1  1-3 0-1 0-0 0-1 0-0 0-0
control   48 40 1  2-3 1-3 1-2 0-1 0-0 0-0
service  130 55 1  2-3 1-2 0-0 1-3 0-0 0-0
planners  60 35 0  2-2 2-3 1-3 1-2 1-2 0-1
engineers 90 20 0  2-2 2-3 2-3 1-2 0-1 0-0
analysts  24 18 0  3-3 3-3 2-3 2-3 3-4 1-3
managers  78 30 0  1-1 1-3 1-3 0-2 0-0 0-0
"""
ROLES = []
for line in TABLE.strip().splitlines():
    n, people, tasks, busy, *gaps = line.split()
    ROLES.append((n, int(people), int(tasks), busy == "1", [tuple(map(int, g.split("-"))) for g in gaps]))
CUM = [0, 2, 8, 24, 54]  # hours from level 0 to each level: steps of 2, 6, 16, 30
START = date(2027, 1, 4)


def setup(trainers=2, weekly=2, group=12, everyone=0, busy=False):
    hours, rate = [], []
    for _, people, _, _, gaps in ROLES:
        hours.append(sum(max(0, CUM[max(need, everyone)] - CUM[now]) for now, need in gaps))
        rate.append(-(-people // group) * F(4, 10) * F(3, 2))
    return dict(h=hours, rate=rate, cap=F(trainers * 18), weekly=F(weekly), busy=busy)


def run(order, s):
    left = [F(x) for x in s["h"]]
    ready = [0] * 7
    week, used = 0, F(0)
    while any(left):
        week += 1
        free = s["cap"]
        for i in order:
            if s["busy"] and ROLES[i][3] and 22 <= week <= 35:
                continue
            step = min(s["weekly"], left[i], free / s["rate"][i])
            left[i] -= step
            free -= step * s["rate"][i]
            if step and not left[i]:
                ready[i] = week
        used += s["cap"] - free
    return ready, week, used


def waited(ready):
    return sum(r[2] * w for r, w in zip(ROLES, ready))


def order_by(rule, s):
    tr = [h * r for h, r in zip(s["h"], s["rate"])]
    key = {"greedy": lambda i: -F(ROLES[i][2]) / tr[i], "biggest": lambda i: -ROLES[i][1],
           "smallest": lambda i: ROLES[i][1], "waiting": lambda i: -ROLES[i][2]}
    if rule == "managers":
        return [6] + [i for i in order_by("greedy", s) if i != 6]
    return sorted(range(7), key=key[rule])


CASES = {"base": {}, "busy": dict(busy=True), "everyone2": dict(everyone=2), "everyone3": dict(everyone=3),
         "trainers3": dict(trainers=3), "trainers4": dict(trainers=4), "trainers1": dict(trainers=1),
         "time1": dict(weekly=1), "time3": dict(weekly=3), "time4": dict(weekly=4), "both": dict(trainers=3, weekly=3),
         "small": dict(group=8), "everyone3busy": dict(everyone=3, busy=True)}
out = {"plans": {}, "exact": {}, "picks": {}, "spread": {}, "common": {}, "study": {}, "draw": {}, "keep": {}}
for name, kw in CASES.items():
    s = setup(**kw)
    for rule in ("greedy", "biggest", "smallest", "waiting", "managers"):
        o = order_by(rule, s)
        ready, weeks, used = run(o, s)
        by = [float(h * r) for h, r in zip(s["h"], s["rate"])]
        out["plans"][f"{name}|{rule}"] = dict(
            order=o, ready=ready, weeks=weeks, wait=waited(ready), hours=s["h"], byTrainer=by, trainer=sum(by),
            learner=sum(h * r[1] for h, r in zip(s["h"], ROLES)), used=float(used),
            dates=[(START + timedelta(days=7 * w - 3)).isoformat() for w in ready])
for name in ("base", "busy", "trainers3", "time3", "both"):
    s, res = setup(**CASES[name]), []
    # plain decimals here for speed; the best order is worked out again in exact fractions below
    for o in permutations(range(7)):
        left, ready, week = [float(x) for x in s["h"]], [0] * 7, 0
        rate, cap, weekly = [float(x) for x in s["rate"]], float(s["cap"]), float(s["weekly"])
        while max(left) > 0:
            week += 1
            free = cap
            for i in o:
                if left[i] and not (s["busy"] and ROLES[i][3] and 22 <= week <= 35):
                    step = min(weekly, left[i], free / rate[i])
                    left[i] -= step
                    free -= step * rate[i]
                    if left[i] < 1e-9:
                        left[i], ready[i] = 0.0, week
        res.append((waited(ready), o, ready, week))
    waits = sorted(r[0] for r in res)
    lo, hi = min(res, key=lambda r: r[0]), max(res, key=lambda r: r[0])
    fr = run(lo[1], s)  # the best order again, in exact fractions
    assert (fr[0], fr[1]) == (lo[2], lo[3])
    out["exact"][name] = dict(n=len(res), best=dict(wait=lo[0], order=list(lo[1]), ready=lo[2], weeks=lo[3]),
                              worst=dict(wait=hi[0], order=list(hi[1]), weeks=hi[3]),
                              median=(waits[2519] + waits[2520]) / 2)

JOBS = [(380, 50, 1700, 4), (120, 30, 300, 9), (260, 60, 780, 88), (340, 0, 400, 35),
        (150, 50, 620, 12), (210, 40, 540, 21), (180, 70, 900, 47), (20, 50, 2000, 140)]
back = lambda js: sum(JOBS[j][0] * JOBS[j][1] for j in js) / 100
cost = lambda js: sum(JOBS[j][2] for j in js)
for b in range(500, 6001, 250):
    sets = [c for k in range(9) for c in combinations(range(8), k) if cost(c) <= b]
    top = max(sets, key=lambda c: (back(c), -cost(c)))
    pick = {"best": top}
    for rule, f in (("votes", lambda j: JOBS[j][3]), ("lost", lambda j: JOBS[j][0]), ("pay", lambda j: F(JOBS[j][0] * JOBS[j][1], JOBS[j][2]))):
        got = []
        for j in sorted(range(8), key=lambda j: -f(j)):
            if f(j) > 0 and cost(got + [j]) <= b:
                got.append(j)
        pick[rule] = got
    for rule, js in pick.items():
        out["picks"][f"{rule}|{b}"] = dict(take=[int(j in js) for j in range(8)], spent=cost(js), back=back(js))

for name, levels in (("said", [1] * 4 + [2] * 8 + [3] * 10 + [4] * 2), ("shown", [0] * 3 + [1] * 10 + [2] * 7 + [3] * 4)):
    for need in range(1, 5):
        avg = sum(levels) / len(levels)
        out["spread"][f"{name}|{need}"] = dict(
            n=len(levels), avg=avg, hours=sum(max(0, CUM[need] - CUM[x]) for x in levels),
            short=sum(x < need for x in levels), flat=len(levels) * max(0, CUM[need] - CUM[int(avg)]))

NAMES = ["Field crews", "Control room", "Customer service", "Asset planners", "Engineers", "Analysts", "Managers"]
for t in range(1, 5):
    rows = []
    for nm, (_, people, _, _, gaps) in zip(NAMES, ROLES):
        useful = sum(max(0, CUM[min(t, need)] - CUM[now]) for now, need in gaps)
        need = sum(CUM[need] - CUM[now] for now, need in gaps)
        rows.append(dict(name=nm, people=people, sat=6 * CUM[t], useful=useful, need=need, missing=need - useful))
    out["common"][str(t)] = dict(full=6 * CUM[t], rows=rows, **{k: sum(r[k] * r["people"] for r in rows) for k in ("sat", "useful", "need", "missing")})


def stream(a):  # mulberry32 with explicit 32-bit words
    M = 0xFFFFFFFF
    while True:
        a = (a + 0x6D2B79F5) & M
        t = ((a ^ (a >> 15)) * (a | 1)) & M
        t = ((t + (((t ^ (t >> 7)) * (t | 61)) & M)) & M) ^ t
        yield ((t ^ (t >> 14)) & M) / 4294967296


def study(effect, seed):
    u = stream(seed)
    bell = lambda: sum(next(u) for _ in range(12)) - 6
    pre, post, keen, lot, like = [], [], [], [], []
    for _ in range(60):
        s, z, e0, e1 = bell(), bell(), bell(), bell()
        lot.append(next(u))
        like.append(4.3 + 0.25 * bell())
        keen.append(s + z)
        pre.append(62 + 5 * s + 3 * e0)
        post.append(66 + 5 * s + 2 * z + 3 * e1)
    top = lambda k: set(sorted(range(60), key=lambda i: -k[i])[:30])
    V, R = top(keen), top(lot)

    def est(on, use_pre, two):
        val = [post[i] + (effect if i in on else 0) - (pre[i] if use_pre else 0) for i in range(60)]
        a, b = [val[i] for i in on], [val[i] for i in range(60) if i not in on]
        mean = lambda x: math.fsum(x) / 30
        se2 = lambda x: math.fsum((v - mean(x)) ** 2 for v in x) / 29 / 30
        e = mean(a) - (mean(b) if two else 0)
        h = 2 * math.sqrt(se2(a) + (se2(b) if two else 0))
        return dict(est=e, lo=e - h, hi=e + h)
    return dict(before=est(V, True, False), after=est(V, False, True), keen=est(V, True, True), random=est(R, True, True),
                likes=math.fsum(like[i] for i in V) / 30)


for e in (0, 1, 3, 6):
    ds = [study(e, 1 + i) for i in range(1000)]
    out["study"][str(e)] = {"likes": math.fsum(d["likes"] for d in ds) / 1000, **{
        k: dict(mean=math.fsum(d[k]["est"] for d in ds) / 1000, cover=sum(d[k]["lo"] <= e <= d[k]["hi"] for d in ds),
                clear=sum(d[k]["lo"] > 0 for d in ds)) for k in ("before", "after", "keen", "random")}}
    for s in (1, 2, 3, 7):
        out["draw"][f"{e}|{s}"] = study(e, s)

stay = 0.88 ** (1 / 12)
for a in (0, 1):
    for b in (0, 1):
        x = [90.0]
        for t in range(1, 25):
            x.append(x[-1] * stay * (0.995 if b else 0.985) + (80 * (1 - stay) if a and t >= 4 else 0))
        out["keep"][f"{a}{b}"] = x
ids = ["record", "read", "decide", "ai", "query", "model"]
out["shared"] = {f"{ids[k]}{l}": sum(r[1] for r in ROLES if r[4][k][0] <= l < r[4][k][1]) for k in range(6) for l in range(4)}
b = out["plans"]["base|greedy"]
out["cost"] = dict(learners=30 * b["learner"], trainers=float(F(2 * 55000 * b["weeks"], 52)))
out["ratio"] = dict(busyWait=out["plans"]["busy|greedy"]["wait"] / b["wait"], everyone=out["plans"]["everyone3|greedy"]["learner"] / b["learner"],
                    gapToBest=b["wait"] / out["exact"]["base"]["best"]["wait"])
print(json.dumps(out))
