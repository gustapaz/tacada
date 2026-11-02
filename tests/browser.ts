// Local browser harness; not a production entry point. No game-state injection.
localStorage.setItem("tacada.save.v1", "invalid-test-save");
await import("../src/main.ts");
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const checks: string[] = [];
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
function assert(ok: boolean, name: string) {
  if (!ok) throw new Error(name);
  checks.push(name);
}
async function waitFor(fn: () => boolean) {
  const start = performance.now();
  while (!fn()) {
    if (performance.now() - start > 6000)
      throw new Error("Browser wait timed out");
    await delay(20);
  }
}
function input(id: string, value: string) {
  const el = $<HTMLInputElement>(id);
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
try {
  await waitFor(() => !$<HTMLButtonElement>("#shoot").disabled);
  assert(
    $("#best").textContent === "RECORDE LOCAL —",
    "corrupt save recovers and WebGL initializes",
  );
  $("#motion").click();
  input("#power", "54.4");
  $("#shoot").click();
  assert(
    $("#result-title").textContent === "Dentro!",
    "reduced motion uses real physics and reaches cup",
  );
  $("#shoot").dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert($("#total").textContent === "01", "ended shot cannot count twice");
  $("#next").click();
  $("#rescue").click();
  assert($("#shots").textContent === "01/12", "rescue consumes one stroke");
  for (let i = 0; i < 11; i++) $("#rescue").click();
  assert(
    $("#result-tag").textContent === "LIMITE DE TACADAS",
    "stroke limit ends the circuit",
  );
  $("#next").click();
  assert(
    $("#total").textContent === "00" && $("#shots").textContent === "00/12",
    "new circuit resets all strokes",
  );
  assert(
    $("#card").textContent?.includes("MELHOR 1") === true,
    "hole record survives restart",
  );
  $("#motion").click();
  input("#power", "20");
  $("#shoot").click();
  await delay(150);
  window.dispatchEvent(new Event("blur"));
  assert($<HTMLDialogElement>("dialog").open, "blur pauses a moving ball");
  await delay(500);
  assert(
    $("#status").textContent === "Circuito pausado.",
    "paused motion stays paused",
  );
  $("#close").click();
  $("#restart").click();
  await delay(1800);
  assert(
    $("#total").textContent === "00" &&
      $("#status").textContent?.startsWith("Bola parada.") === true,
    "restart cancels prior animation loop",
  );
  $("#checks").textContent = `PASS ${checks.length}: ${checks.join(" / ")}`;
} catch (error) {
  $("#checks").textContent = `FAIL: ${(error as Error).message}`;
}
