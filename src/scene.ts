import "pixi.js/unsafe-eval";
import { Application, Graphics } from "pixi.js";
import { COURSES, WIDTH, HEIGHT } from "./game.ts";
import type { Game } from "./game.ts";
export class Scene {
  private app = new Application();
  private floor = new Graphics();
  private moving = new Graphics();
  private course = -1;
  private initialized = false;
  private disposed = false;
  async init(host: HTMLElement) {
    await this.app.init({
      width: WIDTH,
      height: HEIGHT,
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(devicePixelRatio || 1, 2),
      autoDensity: false,
      autoStart: false,
      sharedTicker: false,
      preference: "webgl",
      powerPreference: "low-power",
    });
    this.initialized = true;
    if (this.disposed) {
      this.app.destroy(true, { children: true });
      return;
    }
    this.app.stage.addChild(this.floor, this.moving);
    host.append(this.app.canvas);
  }
  draw(g: Game, angle: number, power: number, reduced: boolean) {
    if (this.course !== g.course) {
      this.course = g.course;
      this.build(g.course);
    }
    const b = g.ball,
      d = this.moving;
    d.clear();
    const c = COURSES[g.course];
    // A high flag remains visible behind the ball and marks the capture area.
    d.circle(c.cup.x, c.cup.y, 24).stroke({
      color: 0xf5f9dd,
      width: 1,
      alpha: 0.65,
    });
    d.circle(c.cup.x, c.cup.y, 17)
      .fill(0x164f46)
      .circle(c.cup.x, c.cup.y - 2, 11)
      .fill(0x0c352f);
    d.moveTo(c.cup.x + 1, c.cup.y - 4)
      .lineTo(c.cup.x + 1, c.cup.y - 82)
      .stroke({ color: 0xfff9e9, width: 3 });
    d.poly([
      c.cup.x + 3,
      c.cup.y - 82,
      c.cup.x + 48,
      c.cup.y - 67,
      c.cup.x + 3,
      c.cup.y - 50,
    ]).fill(0xe66e52);
    if (g.phase === "aiming") {
      const a = (angle * Math.PI) / 180,
        length = 40 + power * 1.3;
      for (let t = 18; t < length; t += 14)
        d.circle(b.x + Math.cos(a) * t, b.y + Math.sin(a) * t, 2).fill({
          color: 0xffffff,
          alpha: 0.8,
        });
      d.circle(b.x, b.y, 26).stroke({ color: 0xffffff, width: 1, alpha: 0.45 });
      d.moveTo(b.x - Math.cos(a) * 26, b.y - Math.sin(a) * 26)
        .lineTo(b.x - Math.cos(a) * 42, b.y - Math.sin(a) * 42)
        .stroke({ color: 0x164f46, width: 5 });
    }
    d.ellipse(b.x + 4, b.y + 7, 11, 6).fill({ color: 0x164f46, alpha: 0.25 });
    d.circle(b.x, b.y, 9).fill(0xfff9e9).stroke({ color: 0x376e5b, width: 1 });
    if (!reduced && g.phase === "moving")
      d.moveTo(b.x - 3, b.y - 6)
        .lineTo(b.x + 3, b.y + 6)
        .stroke({ color: 0xc6cbbb, width: 2 });
    d.circle(b.x - 3, b.y - 3, 2).fill(0xffffff);
    this.app.render();
  }
  private build(id: number) {
    const f = this.floor,
      c = COURSES[id];
    f.clear();
    f.roundRect(35, 51, 830, 490, 28).fill({ color: 0x2f6553, alpha: 0.25 });
    f.roundRect(35, 35, 830, 490, 28).fill(0xea8368);
    f.roundRect(42, 42, 816, 475, 23).fill(0xf0a188);
    f.roundRect(50, 50, 800, 460, 16).fill(0x70b69a);
    // Parallel mowing bands provide scale without textures or external assets.
    for (let x = 60; x < 850; x += 80)
      f.rect(x, 64, 40, 432).fill({ color: 0x8cc7af, alpha: 0.28 });
    f.roundRect(57, 57, 786, 446, 10).stroke({
      color: 0xbce4c6,
      width: 1,
      alpha: 0.65,
    });
    f.circle(c.start.x, c.start.y, 21).stroke({
      color: 0xe1f3c9,
      width: 1,
      alpha: 0.65,
    });
    for (const s of c.sand) {
      f.roundRect(s.x, s.y, s.w, s.h, 16).fill(0xe8cd89);
      for (let x = s.x + 9; x < s.x + s.w - 5; x += 15)
        for (let y = s.y + 10; y < s.y + s.h - 5; y += 14)
          f.circle(x + (y % 3), y, 1).fill({ color: 0xa27e3c, alpha: 0.4 });
    }
    for (const r of c.walls) {
      f.roundRect(r.x + 5, r.y + 11, r.w, r.h, 6).fill({
        color: 0x224d41,
        alpha: 0.25,
      });
      f.roundRect(r.x, r.y + 6, r.w, r.h, 6).fill(0xc76048);
      f.roundRect(r.x, r.y, r.w, r.h, 6).fill(0xf1a68b);
      f.moveTo(r.x + 4, r.y + 4)
        .lineTo(r.x + r.w - 4, r.y + 4)
        .stroke({ color: 0xffc6a8, width: 2 });
    }
    for (const b of c.bumpers) {
      f.ellipse(b.x + 5, b.y + 12, b.r, b.r * 0.85).fill({
        color: 0x224d41,
        alpha: 0.23,
      });
      f.circle(b.x, b.y + 6, b.r).fill(0xc76048);
      f.circle(b.x, b.y, b.r)
        .fill(0xf1a68b)
        .stroke({ color: 0xffc6a8, width: 3 });
      f.circle(b.x, b.y, b.r * 0.68).stroke({ color: 0xe27e63, width: 1 });
    }
  }
  destroy() {
    this.disposed = true;
    if (!this.initialized) return;
    this.app.destroy(true, {
      children: true,
      texture: true,
      textureSource: true,
    });
  }
}
