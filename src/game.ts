export interface Point {
  x: number;
  y: number;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Bumper extends Point {
  r: number;
}
export interface Course {
  name: string;
  hint: string;
  start: Point;
  cup: Point;
  par: number;
  walls: Rect[];
  sand: Rect[];
  bumpers: Bumper[];
}
export const COURSES: Course[] = [
  {
    name: "Linha de partida",
    hint: "Uma linha limpa. Acerte a força para a bola chegar devagar ao copo.",
    start: { x: 140, y: 280 },
    cup: { x: 750, y: 280 },
    par: 2,
    walls: [],
    sand: [],
    bumpers: [],
  },
  {
    name: "A volta por cima",
    hint: "O muro fecha a direita. O corredor de cima é um bom ponto de passagem.",
    start: { x: 140, y: 430 },
    cup: { x: 760, y: 130 },
    par: 2,
    walls: [{ x: 390, y: 200, w: 64, h: 310 }],
    sand: [{ x: 180, y: 300, w: 120, h: 70 }],
    bumpers: [],
  },
  {
    name: "Quase uma reta",
    hint: "Desça antes de cruzar o muro. O pilar coral devolve a bola.",
    start: { x: 140, y: 130 },
    cup: { x: 760, y: 430 },
    par: 2,
    walls: [{ x: 400, y: 50, w: 54, h: 300 }],
    sand: [],
    bumpers: [{ x: 600, y: 310, r: 34 }],
  },
  {
    name: "Passagem macia",
    hint: "A janela está aberta no centro. Areia freia mais: calcule a força extra.",
    start: { x: 140, y: 280 },
    cup: { x: 760, y: 280 },
    par: 3,
    walls: [
      { x: 350, y: 50, w: 40, h: 190 },
      { x: 350, y: 330, w: 40, h: 180 },
    ],
    sand: [{ x: 450, y: 245, w: 160, h: 70 }],
    bumpers: [],
  },
  {
    name: "Zigue-zague",
    hint: "Cruze por cima do primeiro muro e por baixo do segundo. Construa sua rota.",
    start: { x: 140, y: 430 },
    cup: { x: 760, y: 130 },
    par: 5,
    walls: [
      { x: 300, y: 190, w: 54, h: 320 },
      { x: 570, y: 50, w: 54, h: 280 },
    ],
    sand: [{ x: 680, y: 350, w: 130, h: 100 }],
    bumpers: [],
  },
  {
    name: "Jardim de desvios",
    hint: "Três pilares, muitas possibilidades. Use os espaços ou tente uma tabela.",
    start: { x: 140, y: 280 },
    cup: { x: 760, y: 280 },
    par: 3,
    walls: [],
    sand: [],
    bumpers: [
      { x: 360, y: 280, r: 42 },
      { x: 540, y: 170, r: 42 },
      { x: 540, y: 390, r: 42 },
    ],
  },
];
export const WIDTH = 900,
  HEIGHT = 560,
  RADIUS = 9,
  DT = 1 / 120,
  MAX_SHOTS = 12;
export type Phase = "aiming" | "moving" | "holed" | "won" | "lost" | "paused";
export interface Game {
  course: number;
  ball: Point;
  vx: number;
  vy: number;
  shots: number;
  cards: number[];
  phase: Phase;
  previous: "aiming" | "moving" | null;
  elapsed: number;
  collisions: number;
}
export function createGame(): Game {
  return {
    course: 0,
    ball: { ...COURSES[0].start },
    vx: 0,
    vy: 0,
    shots: 0,
    cards: [],
    phase: "aiming",
    previous: null,
    elapsed: 0,
    collisions: 0,
  };
}
export function shoot(g: Game, angle: number, power: number): Game {
  if (
    g.phase !== "aiming" ||
    !Number.isFinite(angle) ||
    !Number.isFinite(power) ||
    power < 1 ||
    power > 100
  )
    return g;
  const a = (angle * Math.PI) / 180,
    speed = power * 6;
  return {
    ...g,
    vx: Math.cos(a) * speed,
    vy: Math.sin(a) * speed,
    shots: g.shots + 1,
    phase: "moving",
    elapsed: 0,
    collisions: 0,
  };
}
const inside = (p: Point, r: Rect) =>
  p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
export function physics(g: Game): Game {
  if (g.phase !== "moving") return g;
  const course = COURSES[g.course];
  let { vx, vy } = g;
  const ball = { x: g.ball.x + vx * DT, y: g.ball.y + vy * DT };
  let collisions = g.collisions;
  const reflect = (nx: number, ny: number) => {
    const dot = vx * nx + vy * ny;
    if (dot < 0) {
      vx -= 1.78 * dot * nx;
      vy -= 1.78 * dot * ny;
      collisions++;
    }
  };
  if (ball.x < 50 + RADIUS) {
    ball.x = 50 + RADIUS;
    reflect(1, 0);
  }
  if (ball.x > 850 - RADIUS) {
    ball.x = 850 - RADIUS;
    reflect(-1, 0);
  }
  if (ball.y < 50 + RADIUS) {
    ball.y = 50 + RADIUS;
    reflect(0, 1);
  }
  if (ball.y > 510 - RADIUS) {
    ball.y = 510 - RADIUS;
    reflect(0, -1);
  }
  for (const wall of course.walls) {
    const closest = {
      x: Math.max(wall.x, Math.min(ball.x, wall.x + wall.w)),
      y: Math.max(wall.y, Math.min(ball.y, wall.y + wall.h)),
    };
    let dx = ball.x - closest.x,
      dy = ball.y - closest.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0 && distance < RADIUS) {
      dx /= distance;
      dy /= distance;
      ball.x = closest.x + dx * RADIUS;
      ball.y = closest.y + dy * RADIUS;
      reflect(dx, dy);
    } else if (distance === 0) {
      const sides = [
        {
          d: Math.abs(ball.x - wall.x),
          x: wall.x - RADIUS,
          y: ball.y,
          nx: -1,
          ny: 0,
        },
        {
          d: Math.abs(ball.x - wall.x - wall.w),
          x: wall.x + wall.w + RADIUS,
          y: ball.y,
          nx: 1,
          ny: 0,
        },
        {
          d: Math.abs(ball.y - wall.y),
          x: ball.x,
          y: wall.y - RADIUS,
          nx: 0,
          ny: -1,
        },
        {
          d: Math.abs(ball.y - wall.y - wall.h),
          x: ball.x,
          y: wall.y + wall.h + RADIUS,
          nx: 0,
          ny: 1,
        },
      ].sort((a, b) => a.d - b.d)[0];
      ball.x = sides.x;
      ball.y = sides.y;
      reflect(sides.nx, sides.ny);
    }
  }
  for (const bumper of course.bumpers) {
    let dx = ball.x - bumper.x,
      dy = ball.y - bumper.y;
    const dist = Math.hypot(dx, dy),
      r = bumper.r + RADIUS;
    if (dist < r) {
      if (dist < 0.0001) {
        dx = 1;
        dy = 0;
      } else {
        dx /= dist;
        dy /= dist;
      }
      ball.x = bumper.x + dx * r;
      ball.y = bumper.y + dy * r;
      reflect(dx, dy);
    }
  }
  const friction = course.sand.some((r) => inside(ball, r)) ? 250 : 90,
    speed = Math.hypot(vx, vy),
    after = Math.max(0, speed - friction * DT);
  if (speed > 0) {
    vx = (vx / speed) * after;
    vy = (vy / speed) * after;
  }
  const cupDistance = Math.hypot(ball.x - course.cup.x, ball.y - course.cup.y);
  if (cupDistance < 18 && after < 180) {
    const cards = [...g.cards, g.shots];
    return {
      ...g,
      ball: { ...course.cup },
      vx: 0,
      vy: 0,
      cards,
      collisions,
      phase: g.course === 5 ? "won" : "holed",
    };
  }
  const elapsed = g.elapsed + DT;
  if (after < 3 || elapsed > 12)
    return {
      ...g,
      ball,
      vx: 0,
      vy: 0,
      elapsed,
      collisions,
      phase: g.shots >= MAX_SHOTS ? "lost" : "aiming",
    };
  return { ...g, ball, vx, vy, elapsed, collisions };
}
export function settle(g: Game): Game {
  for (let i = 0; i < 1500 && g.phase === "moving"; i++) g = physics(g);
  return g;
}
export function advance(g: Game): Game {
  if (g.phase !== "holed") return g;
  const course = g.course + 1;
  return {
    ...g,
    course,
    ball: { ...COURSES[course].start },
    vx: 0,
    vy: 0,
    shots: 0,
    elapsed: 0,
    collisions: 0,
    phase: "aiming",
  };
}
export function rescue(g: Game): Game {
  if (g.phase !== "aiming") return g;
  const shots = g.shots + 1;
  return {
    ...g,
    ball: { ...COURSES[g.course].start },
    shots,
    phase: shots >= MAX_SHOTS ? "lost" : "aiming",
  };
}
export function pause(g: Game): Game {
  return g.phase === "moving" || g.phase === "aiming"
    ? { ...g, previous: g.phase, phase: "paused" }
    : g;
}
export function resume(g: Game): Game {
  return g.phase === "paused"
    ? { ...g, phase: g.previous ?? "aiming", previous: null }
    : g;
}
export const total = (g: Game) =>
  g.cards.reduce((a, b) => a + b, 0) +
  (g.phase === "holed" || g.phase === "won" ? 0 : g.shots);
export interface Save {
  version: 1;
  sound: boolean;
  reduced: boolean;
  best: number | null;
  holes: (number | null)[];
  wins: number;
}
export function readSave(raw: string | null): Save {
  const base: Save = {
    version: 1,
    sound: false,
    reduced: false,
    best: null,
    holes: Array(6).fill(null),
    wins: 0,
  };
  try {
    const v = JSON.parse(raw ?? "null");
    if (v?.version !== 1) return base;
    return {
      ...base,
      sound: v.sound === true,
      reduced: v.reduced === true,
      best:
        Number.isInteger(v.best) && v.best >= 6 && v.best <= 72 ? v.best : null,
      holes: base.holes.map((_, i) =>
        Number.isInteger(v.holes?.[i]) && v.holes[i] >= 1 && v.holes[i] <= 12
          ? v.holes[i]
          : null,
      ),
      wins:
        Number.isInteger(v.wins) && v.wins >= 0 && v.wins <= 999999
          ? v.wins
          : 0,
    };
  } catch {
    return base;
  }
}
export function record(save: Save, g: Game): Save {
  if (g.phase !== "holed" && g.phase !== "won") return save;
  const holes = [...save.holes];
  holes[g.course] = Math.min(holes[g.course] ?? Infinity, g.shots);
  return {
    ...save,
    holes,
    best:
      g.phase === "won" ? Math.min(save.best ?? Infinity, total(g)) : save.best,
    wins: g.phase === "won" ? Math.min(999999, save.wins + 1) : save.wins,
  };
}
