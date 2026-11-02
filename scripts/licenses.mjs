import fs from "node:fs";
const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
let out = "Third-party software notices\n\n";
for (const [directory, meta] of Object.entries(lock.packages)) {
  if (!directory || meta.dev || !fs.existsSync(directory)) continue;
  const info = JSON.parse(fs.readFileSync(`${directory}/package.json`, "utf8"));
  const license = fs
    .readdirSync(directory)
    .find((file) => /^licen[sc]e(\.md|\.txt)?$/i.test(file));
  const source = license
    ? `${directory}/${license}`
    : info.name === "@pixi/colord"
      ? "docs/licenses/colord.txt"
      : null;
  if (!source) throw new Error(`Missing license: ${info.name}`);
  out += `${info.name} ${info.version}\n${fs.readFileSync(source, "utf8").replaceAll("\r\n", "\n").trimEnd()}\n\n`;
  console.log(info.name, info.version, info.license);
}
fs.writeFileSync("public/third-party.txt", out.trimEnd() + "\n");
