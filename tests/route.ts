import { createGame, shoot, settle, advance, COURSES } from "../src/game.ts";
import type { Game, Point } from "../src/game.ts";
export const ROUTES: Point[][] = [
  [{ x: 750, y: 280 }],
  [
    { x: 260, y: 120 },
    { x: 760, y: 130 },
  ],
  [
    { x: 290, y: 430 },
    { x: 760, y: 430 },
  ],
  [{ x: 760, y: 280 }],
  [
    { x: 230, y: 120 },
    { x: 470, y: 120 },
    { x: 470, y: 410 },
    { x: 760, y: 410 },
    { x: 760, y: 130 },
  ],
  [
    { x: 280, y: 130 },
    { x: 460, y: 280 },
    { x: 660, y: 280 },
    { x: 760, y: 280 },
  ],
];
export function plan(g: Game, target: Point) {
  const angle =
    Math.round(
      (((Math.atan2(target.y - g.ball.y, target.x - g.ball.x) * 180) / Math.PI +
        360) %
        360) *
        10,
    ) / 10;
  let best = { angle, power: 1, distance: Infinity, state: g };
  for (let tenth = 10; tenth <= 1000; tenth++) {
    const power = tenth / 10,
      state = settle(shoot(g, angle, power)),
      distance = Math.hypot(state.ball.x - target.x, state.ball.y - target.y);
    if (distance < best.distance) best = { angle, power, distance, state };
  }
  return best;
}
if (process.argv[1]?.endsWith("route.ts")) {
  let g = createGame();
  for (let i = 0; i < 6; i++) {
    const shots = [];
    for (const target of ROUTES[i]) {
      const shot = plan(g, target);
      g = shot.state;
      shots.push({
        angle: shot.angle,
        power: shot.power,
        x: +g.ball.x.toFixed(2),
        y: +g.ball.y.toFixed(2),
        phase: g.phase,
      });
      if (["holed", "won"].includes(g.phase)) break;
    }
    console.log(
      JSON.stringify({
        course: i + 1,
        name: COURSES[i].name,
        shots,
        phase: g.phase,
      }),
    );
    g = advance(g);
  }
}
