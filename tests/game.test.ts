import test from "node:test";
import assert from "node:assert/strict";
import {
  COURSES,
  DT,
  createGame,
  shoot,
  physics,
  settle,
  advance,
  rescue,
  pause,
  resume,
  readSave,
  record,
  total,
} from "../src/game.ts";
import { ROUTES, plan } from "./route.ts";
test("all six authored courses can finish through real physics within shot budget", () => {
  let g = createGame();
  for (let id = 0; id < 6; id++) {
    assert.equal(g.course, id);
    for (const p of ROUTES[id]) {
      g = plan(g, p).state;
      if (g.phase === "holed" || g.phase === "won") break;
    }
    assert.equal(g.phase, id === 5 ? "won" : "holed");
    assert(g.shots <= 12);
    assert.equal(g.cards.length, id + 1);
    if (id < 5) g = advance(g);
  }
  assert.equal(total(g), 15);
});
test("shot accepts only valid finite input from stationary phase and counts once", () => {
  const g = createGame();
  for (const [angle, power] of [
    [NaN, 50],
    [0, 0],
    [0, 101],
    [Infinity, 50],
    [0, NaN],
  ])
    assert.strictEqual(shoot(g, angle, power), g);
  const n = shoot(g, 90, 50);
  assert.equal(n.shots, 1);
  assert.equal(n.phase, "moving");
  assert(Math.abs(n.vx) < 1e-8);
  assert.equal(n.vy, 300);
  assert.strictEqual(shoot(n, 0, 50), n);
  assert.equal(g.shots, 0);
});
test("fixed-step friction reduces speed without changing direction", () => {
  const n = physics(shoot(createGame(), 0, 50));
  assert(Math.abs(n.vx - (300 - 90 * DT)) < 1e-8);
  assert.equal(n.vy, 0);
  assert.equal(n.ball.y, 280);
});
test("sand has greater deceleration than turf", () => {
  const base = { ...shoot(createGame(), 0, 50), ball: { x: 500, y: 280 } };
  const turf = physics(base),
    sand = physics({ ...base, course: 3 });
  assert(sand.vx < turf.vx);
  assert(Math.abs(turf.vx - sand.vx - 160 * DT) < 1e-8);
});
test("outer boundary reflects and keeps the ball inside", () => {
  const g = { ...shoot(createGame(), 0, 100), ball: { x: 840, y: 100 } },
    n = physics(g);
  assert(n.vx < 0);
  assert(n.ball.x <= 841);
  assert.equal(n.collisions, 1);
});
test("wall face collision resolves overlap and reflects high-speed shot", () => {
  const g = {
      ...shoot(createGame(), 0, 100),
      course: 1,
      ball: { x: 380, y: 280 },
    },
    n = physics(g);
  assert(n.vx < 0);
  assert(n.ball.x <= 381);
  assert.equal(n.collisions, 1);
});
test("circle bumper collision reflects and resolves to its outer radius", () => {
  const g = {
      ...shoot(createGame(), 0, 100),
      course: 5,
      ball: { x: 309, y: 280 },
    },
    n = physics(g);
  assert(n.vx < 0);
  assert(Math.hypot(n.ball.x - 360, n.ball.y - 280) >= 51 - 0.0001);
});
test("corner contact resolves with a finite normal", () => {
  const g = {
      ...shoot(createGame(), 45, 100),
      course: 1,
      ball: { x: 383, y: 193 },
    },
    n = physics(g);
  assert(Number.isFinite(n.vx) && Number.isFinite(n.vy));
  assert(Math.hypot(n.ball.x - 390, n.ball.y - 200) >= 9 - 0.0001);
});
test("slow ball captures cup but fast crossing does not capture immediately", () => {
  const base = { ...createGame(), ball: { x: 732, y: 280 } };
  assert.equal(physics(shoot(base, 0, 10)).phase, "holed");
  assert.equal(physics(shoot(base, 0, 100)).phase, "moving");
});
test("cup result and card are recorded once; ended physics is inert", () => {
  const g = settle(shoot(createGame(), 0, 54.4));
  assert.equal(g.phase, "holed");
  assert.deepEqual(g.cards, [1]);
  assert.strictEqual(physics(g), g);
  assert.strictEqual(settle(g), g);
  assert.equal(total(g), 1);
});
test("twelfth shot loses only after stopping outside the cup and can still win", () => {
  const g = { ...createGame(), shots: 11 };
  const lost = settle(shoot(g, 180, 1));
  assert.equal(lost.phase, "lost");
  assert.equal(lost.shots, 12);
  const win = settle(shoot({ ...g, ball: { x: 732, y: 280 } }, 0, 10));
  assert.equal(win.phase, "holed");
  assert.equal(win.shots, 12);
});
test("all shots settle within a bounded number of steps", () => {
  for (const angle of [0, 45, 90, 135, 180, 270, 359]) {
    const g = settle(shoot(createGame(), angle, 100));
    assert.notEqual(g.phase, "moving");
    assert.equal(g.vx, 0);
    assert.equal(g.vy, 0);
    assert(g.elapsed <= 12.1);
  }
});
test("pause freezes motion and resume preserves ball and velocity", () => {
  const g = physics(shoot(createGame(), 30, 60)),
    p = pause(g);
  assert.equal(p.phase, "paused");
  assert.strictEqual(physics(p), p);
  assert.strictEqual(pause(p), p);
  const r = resume(p);
  assert.equal(r.phase, "moving");
  assert.deepEqual(r.ball, g.ball);
  assert.equal(r.vx, g.vx);
  assert.equal(r.shots, 1);
});
test("advance is gated by cup and resets only per-hole state", () => {
  const initial = createGame();
  assert.strictEqual(advance(initial), initial);
  const h = settle(shoot(initial, 0, 54.4)),
    n = advance(h);
  assert.equal(n.course, 1);
  assert.equal(n.shots, 0);
  assert.deepEqual(n.cards, [1]);
  assert.deepEqual(n.ball, COURSES[1].start);
  assert.equal(total(n), 1);
});
test("rescue charges a stroke, preserves card, and ends on limit", () => {
  const g = { ...createGame(), ball: { x: 500, y: 100 }, shots: 2 },
    n = rescue(g);
  assert.equal(n.shots, 3);
  assert.deepEqual(n.ball, COURSES[0].start);
  assert.equal(rescue({ ...g, shots: 11 }).phase, "lost");
  assert.strictEqual(rescue(shoot(g, 0, 50)).phase, "moving");
});
test("new circuit resets state without shared mutable positions", () => {
  const a = createGame(),
    b = createGame();
  a.ball.x = 600;
  assert.equal(b.ball.x, 140);
  assert.equal(b.shots, 0);
  assert.deepEqual(b.cards, []);
  assert.equal(b.phase, "aiming");
});
test("corrupt saves and invalid values recover safely", () => {
  for (const raw of [null, "bad", "null", "{}", '{"version":4}'])
    assert.equal(readSave(raw).best, null);
  const s = readSave(
    '{"version":1,"best":999,"wins":-1,"sound":"yes","holes":[0,2,99,"4",null,3]}',
  );
  assert.equal(s.best, null);
  assert.equal(s.sound, false);
  assert.equal(s.wins, 0);
  assert.deepEqual(s.holes, [null, 2, null, null, null, 3]);
});
test("local records keep minimum strokes and only complete circuits count as wins", () => {
  const base = readSave(null),
    h = settle(shoot(createGame(), 0, 54.4));
  assert.strictEqual(record(base, createGame()), base);
  const s = record(base, h);
  assert.equal(s.holes[0], 1);
  assert.equal(s.wins, 0);
  assert.equal(base.holes[0], null);
  const won = {
    ...h,
    course: 5,
    phase: "won" as const,
    cards: [1, 2, 2, 1, 5, 4],
    shots: 4,
  };
  const r = record(s, won);
  assert.equal(r.best, 15);
  assert.equal(r.wins, 1);
  assert.equal(
    record(r, { ...won, cards: [2, 3, 3, 2, 6, 5], shots: 5 }).best,
    15,
  );
});
