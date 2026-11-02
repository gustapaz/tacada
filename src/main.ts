import {
  COURSES,
  DT,
  MAX_SHOTS,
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
  WIDTH,
  HEIGHT,
} from "./game.ts";
import type { Game, Save } from "./game.ts";
import { Scene } from "./scene.ts";
import "./style.css";
const root = document.querySelector<HTMLDivElement>("#app")!;
root.innerHTML = `<header><a class="brand" href="./" aria-label="Tacada início">tacada<span>↗</span></a><span class="header-note">CLUBE DE PEQUENOS DESVIOS<br>MINIGOLFE / CIRCUITO DE SEIS PISTAS</span><nav><button id="help">Como jogar <span>?</span></button><button id="sound" aria-pressed="false">Som desligado</button><button id="motion" aria-pressed="false">Menos movimento</button></nav></header>
<main><div class="course-heading"><div><p class="eyebrow">SEM PRESSA. ENCONTRE SUA LINHA.</p><h1 id="name">Linha de partida</h1></div><div class="par"><span>PAR</span><strong id="par">02</strong></div></div><section class="court"><div class="vertical-label">PRECISÃO É UM JEITO DE OLHAR.</div><div class="hole-badge"><span>PISTA</span><strong id="hole">01</strong><small>/ 06</small></div><div id="field" tabindex="0" role="group" aria-label="Campo de minigolfe. Setas ajustam a mira e a força; Espaço dispara; P pausa."><div id="canvas-host" aria-hidden="true"></div><div id="load">Preparando a quadra…</div><div id="result" hidden><p class="eyebrow" id="result-tag"></p><h2 id="result-title"></h2><p id="result-body"></p><button id="next" class="primary">Próxima pista ↗</button></div></div><div class="field-foot"><span id="hint"></span><span id="coordinate"></span></div></section>
<section class="shot-console" aria-label="Controles da tacada"><div class="shot-count"><span>TACADAS NESTA PISTA</span><strong id="shots">00<small>/12</small></strong></div><label class="angle-control">DIREÇÃO <div><input id="angle" aria-label="Direção em graus" type="number" min="0" max="359.9" step="0.1" value="0"><span>°</span></div></label><label class="power-control">FORÇA <div><input id="power" aria-label="Força da tacada" type="number" min="1" max="100" step="0.1" value="50"><span>%</span></div></label><input id="strength" type="range" aria-label="Ajustar força" min="1" max="100" step="0.1" value="50"><button class="primary" id="shoot" disabled>Tacar <span>↗</span></button><button id="pause" disabled>Pausar <kbd>P</kbd></button></section>
<div class="status-line"><p id="status" role="status" aria-live="polite">Preparando a quadra.</p><div><button id="rescue">Reposicionar +1</button><button id="restart">Reiniciar circuito ↺</button></div></div><section class="scorecard" aria-label="Cartão do circuito"><div class="score-intro"><h2>SEU CARTÃO</h2><p>Menos é mais.</p></div><div id="card"></div><div class="total"><span>TOTAL</span><strong id="total">00</strong><small id="best">RECORDE LOCAL —</small></div></section></main><footer><span>PUXE A PARTIR DA BOLA E SOLTE · OU AJUSTE DIREÇÃO E FORÇA</span><span>Sem conta. Recordes só neste dispositivo.</span></footer>
<dialog aria-labelledby="dialog-title"><p class="eyebrow" id="dialog-tag"></p><h2 id="dialog-title"></h2><div id="dialog-body"></div><button id="close" class="primary">Voltar à quadra ↗</button></dialog>`;
const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  root.querySelector<T>(selector)!;
const dialog = $<HTMLDialogElement>("dialog"),
  field = $("#field");
const KEY = "tacada.save.v1";
let save: Save;
try {
  save = readSave(localStorage.getItem(KEY));
} catch {
  save = readSave(null);
}
let game = createGame(),
  angle = 0,
  power = 50,
  frame = 0,
  lastTime = 0,
  accumulator = 0,
  ready = false,
  dragging: number | null = null,
  audio: AudioContext | undefined;
const voices = new Set<OscillatorNode>();
const scene = new Scene();
const reduced = () =>
  save.reduced || matchMedia("(prefers-reduced-motion: reduce)").matches;
const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* Playing does not depend on storage. */
  }
};
function silence() {
  for (const v of voices) {
    try {
      v.stop();
    } catch {
      /* Already stopped. */
    }
  }
  voices.clear();
}
function beep(kind: "shot" | "cup" | "bounce") {
  if (!save.sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const o = audio.createOscillator(),
      v = audio.createGain();
    o.frequency.value = { shot: 180, cup: 660, bounce: 260 }[kind];
    v.gain.setValueAtTime(0.06, audio.currentTime);
    v.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.14);
    o.connect(v);
    v.connect(audio.destination);
    voices.add(o);
    o.onended = () => {
      voices.delete(o);
      o.disconnect();
      v.disconnect();
    };
    o.start();
    o.stop(audio.currentTime + 0.15);
  } catch {
    /* Sound optional. */
  }
}
function preferences() {
  $("#sound").textContent = save.sound ? "Som ligado" : "Som desligado";
  $("#sound").setAttribute("aria-pressed", String(save.sound));
  $("#motion").setAttribute("aria-pressed", String(save.reduced));
  root.classList.toggle("reduced", save.reduced);
}
function updateControls(source = "") {
  angle = (((Number.isFinite(angle) ? angle : 0) % 360) + 360) % 360;
  power = Math.max(1, Math.min(100, Number.isFinite(power) ? power : 50));
  if (source !== "#angle")
    $<HTMLInputElement>("#angle").value = String(Math.round(angle * 10) / 10);
  if (source !== "#power")
    $<HTMLInputElement>("#power").value = String(Math.round(power * 10) / 10);
  $<HTMLInputElement>("#strength").value = String(power);
  if (ready) scene.draw(game, angle, power, reduced());
}
function update() {
  const c = COURSES[game.course];
  $("#name").textContent = c.name;
  $("#par").textContent = String(c.par).padStart(2, "0");
  $("#hole").textContent = String(game.course + 1).padStart(2, "0");
  $("#hint").textContent = c.hint;
  $("#coordinate").textContent =
    `BOLA ${Math.round(game.ball.x)},${Math.round(game.ball.y)} · COPO ${c.cup.x},${c.cup.y}`;
  $("#shots").innerHTML =
    `${String(game.shots).padStart(2, "0")}<small>/12</small>`;
  $("#total").textContent = String(total(game)).padStart(2, "0");
  $("#best").textContent = `RECORDE LOCAL ${save.best ?? "—"}`;
  const aiming = ready && game.phase === "aiming";
  for (const id of ["#shoot", "#angle", "#power", "#strength", "#rescue"])
    $<HTMLButtonElement>(id).disabled = !aiming;
  $<HTMLButtonElement>("#pause").disabled =
    !ready || !["aiming", "moving"].includes(game.phase);
  const result = ["holed", "won", "lost"].includes(game.phase);
  $("#result").hidden = !result;
  if (result) {
    $("#result-tag").textContent =
      game.phase === "lost"
        ? "LIMITE DE TACADAS"
        : game.phase === "won"
          ? "CIRCUITO CONCLUÍDO"
          : "BOLA NO COPO";
    $("#result-title").textContent =
      game.phase === "lost"
        ? "Outra linha, outra chance."
        : game.phase === "won"
          ? "Que belo passeio."
          : "Dentro!";
    $("#result-body").textContent =
      game.phase === "lost"
        ? `A bola parou fora do copo após ${MAX_SHOTS} tacadas nesta pista.`
        : game.phase === "won"
          ? `Seis pistas em ${total(game)} tacadas. Par do circuito: 17.`
          : `${c.name}: ${game.shots} tacada${game.shots > 1 ? "s" : ""}. Par ${c.par}.`;
    $("#next").textContent =
      game.phase === "holed" ? "Próxima pista ↗" : "Novo circuito ↗";
  }
  $("#card").innerHTML = COURSES.map(
    (course, i) =>
      `<div class="score-cell ${i === game.course ? "current" : ""}"><span>0${i + 1}</span><strong>${game.cards[i] ?? "—"}</strong><small>PAR ${course.par}</small><small>MELHOR ${save.holes[i] ?? "—"}</small></div>`,
  ).join("");
  $("#status").textContent =
    game.phase === "moving"
      ? "Bola em movimento. Aguarde a parada."
      : game.phase === "aiming"
        ? "Bola parada. Ajuste a direção e a força ou puxe a partir da bola."
        : game.phase === "paused"
          ? "Circuito pausado."
          : "Tacada encerrada.";
  if (ready) scene.draw(game, angle, power, reduced());
}
function commit(next: Game) {
  const before = game;
  game = next;
  if (
    ["holed", "won"].includes(next.phase) &&
    !["holed", "won"].includes(before.phase)
  ) {
    save = record(save, next);
    persist();
    beep("cup");
  }
  update();
  if (
    ["holed", "won", "lost"].includes(next.phase) &&
    next.phase !== before.phase
  )
    $("#next").focus({ preventScroll: true });
}
function stopLoop() {
  cancelAnimationFrame(frame);
  frame = 0;
  lastTime = 0;
  accumulator = 0;
}
function animate(time: number) {
  if (game.phase !== "moving") {
    frame = 0;
    return;
  }
  if (!lastTime) lastTime = time;
  accumulator += Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  let next = game;
  const before = next.collisions;
  let steps = 0;
  while (accumulator >= DT && next.phase === "moving" && steps < 12) {
    next = physics(next);
    accumulator -= DT;
    steps++;
  }
  if (next.collisions > before) beep("bounce");
  if (next.phase !== "moving") {
    stopLoop();
    commit(next);
    return;
  }
  game = next;
  scene.draw(game, angle, power, reduced());
  frame = requestAnimationFrame(animate);
}
function runShot() {
  if (!ready || dialog.open || game.phase !== "aiming") return;
  cancelDrag();
  updateControls();
  const next = shoot(game, angle, power);
  if (next === game) return;
  beep("shot");
  commit(next);
  if (reduced()) commit(settle(game));
  else {
    stopLoop();
    frame = requestAnimationFrame(animate);
  }
}
function reset() {
  stopLoop();
  cancelDrag();
  silence();
  game = createGame();
  angle = 0;
  power = 50;
  updateControls();
  update();
}
function pauseGame(help = false) {
  if (!ready || dialog.open) return;
  game = pause(game);
  stopLoop();
  cancelDrag();
  silence();
  update();
  $("#dialog-tag").textContent = help
    ? "CADERNO DE CAMPO"
    : "UM PEQUENO INTERVALO";
  $("#dialog-title").textContent = help
    ? "Encontre sua linha."
    : "A quadra pode esperar.";
  $("#dialog-body").innerHTML = help
    ? "<ol><li>Complete seis pistas, com até 12 tacadas em cada. A bola precisa entrar devagar no copo.</li><li>Puxe a partir da bola na direção contrária à tacada e solte. A linha pontilhada mostra só a direção inicial, não prevê rebotes.</li><li>Ou ajuste direção (0° direita, 90° baixo, 180° esquerda, 270° cima), força e clique em Tacar.</li><li>Setas no campo focado ajustam direção/força; Espaço dispara. P pausa e Escape retoma.</li><li>Muros e pilares rebatem. Areia freia mais. Reposicionar volta ao início da pista e custa uma tacada. Reiniciar circuito volta à pista 1.</li><li>Menos movimento resolve a mesma física sem animação. Recordes ficam só no dispositivo; a tentativa não persiste ao recarregar.</li></ol>"
    : "<p>Nenhuma tacada avança enquanto você está aqui. Ao retomar, a bola continua de onde parou.</p>";
  dialog.showModal();
  $("#close").focus();
}
function closeDialog() {
  dialog.close();
  game = resume(game);
  update();
  if (game.phase === "moving") {
    if (reduced()) commit(settle(game));
    else {
      stopLoop();
      frame = requestAnimationFrame(animate);
    }
  }
  field.focus({ preventScroll: true });
}
function cancelDrag() {
  if (dragging !== null) {
    try {
      const canvas = $<HTMLCanvasElement>("canvas");
      if (canvas.hasPointerCapture(dragging))
        canvas.releasePointerCapture(dragging);
    } catch {
      /* Capture may already be gone. */
    }
  }
  dragging = null;
}
function point(e: PointerEvent) {
  const r = $("canvas").getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * WIDTH,
    y: ((e.clientY - r.top) / r.height) * HEIGHT,
  };
}
function dragAim(e: PointerEvent) {
  const p = point(e),
    dx = game.ball.x - p.x,
    dy = game.ball.y - p.y;
  angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  power = Math.min(100, Math.max(1, Math.hypot(dx, dy) / 1.5));
  updateControls();
}
$("#shoot").addEventListener("click", runShot);
$("#restart").addEventListener("click", reset);
$("#rescue").addEventListener("click", () => commit(rescue(game)));
$("#next").addEventListener("click", () => {
  if (game.phase === "holed") {
    angle = 0;
    power = 50;
    commit(advance(game));
    updateControls();
  } else reset();
  field.focus({ preventScroll: true });
});
$("#pause").addEventListener("click", () => pauseGame());
$("#help").addEventListener("click", () => pauseGame(true));
$("#close").addEventListener("click", closeDialog);
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeDialog();
});
$("#sound").addEventListener("click", () => {
  save.sound = !save.sound;
  persist();
  preferences();
  if (!save.sound) silence();
  else beep("shot");
});
$("#motion").addEventListener("click", () => {
  save.reduced = !save.reduced;
  persist();
  preferences();
  if (reduced() && game.phase === "moving") {
    stopLoop();
    commit(settle(game));
  } else update();
});
for (const id of ["#angle", "#power", "#strength"])
  $(id).addEventListener("input", () => {
    const value = Number($<HTMLInputElement>(id).value);
    if (id === "#angle") angle = value;
    else power = value;
    updateControls(id);
  });
for (const id of ["#angle", "#power"])
  $(id).addEventListener("blur", () => updateControls());
field.addEventListener("keydown", (e) => {
  if (dialog.open || e.repeat) return;
  if (e.key === "p" || e.key === "P") {
    e.preventDefault();
    pauseGame();
    return;
  }
  if (game.phase !== "aiming") return;
  if (
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)
  ) {
    e.preventDefault();
    if (e.key === "ArrowLeft") angle -= 2;
    if (e.key === "ArrowRight") angle += 2;
    if (e.key === "ArrowUp") power += 2;
    if (e.key === "ArrowDown") power -= 2;
    if (e.key === " ") runShot();
    else updateControls();
  }
});
window.addEventListener("blur", () => {
  if (["moving", "aiming"].includes(game.phase)) pauseGame();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ["moving", "aiming"].includes(game.phase)) pauseGame();
});
window.addEventListener(
  "pagehide",
  () => {
    stopLoop();
    cancelDrag();
    silence();
    void audio?.close().catch(() => {});
    scene.destroy();
  },
  { once: true },
);
preferences();
update();
scene
  .init($("#canvas-host"))
  .then(() => {
    ready = true;
    $("#load").hidden = true;
    const canvas = $<HTMLCanvasElement>("canvas");
    canvas.addEventListener("pointerdown", (e) => {
      if (game.phase !== "aiming" || dialog.open) return;
      const p = point(e);
      if (Math.hypot(p.x - game.ball.x, p.y - game.ball.y) > 65) return;
      e.preventDefault();
      dragging = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      field.focus({ preventScroll: true });
    });
    canvas.addEventListener("pointermove", (e) => {
      if (dragging === e.pointerId) dragAim(e);
    });
    canvas.addEventListener("pointerup", (e) => {
      if (dragging !== e.pointerId) return;
      const p = point(e);
      if (Math.hypot(p.x - game.ball.x, p.y - game.ball.y) > 6) {
        dragAim(e);
        runShot();
      } else cancelDrag();
    });
    canvas.addEventListener("pointercancel", cancelDrag);
    canvas.addEventListener("lostpointercapture", () => {
      dragging = null;
    });
    update();
  })
  .catch(() => {
    $("#load").innerHTML =
      '<strong>Não foi possível abrir a quadra.</strong><p>Este jogo precisa de WebGL. Tente um navegador compatível.</p><button id="retry-load">Tentar novamente</button>';
    $("#retry-load").addEventListener("click", () => location.reload());
  });
