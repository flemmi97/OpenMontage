// QA-Standbilder: bundelt einmal, rendert dann viele Einzelbilder.
// Aufruf (aus remotion-composer/): node qa_stills.mjs <entry> <CompId> <outdir> <scale> "<FRAME,FRAME,…>"
// ACHTUNG: nimmt FRAMES (nicht Sekunden).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const [entry, id, out, scale, list] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: "/home/user/OpenMontage/projects/phone/public" });
const chromiumOptions = { gl: "swangle" };
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const comp = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable });
for (const fr of list.split(",").map(Number)) {
  const o = path.join(out, `f${String(fr).padStart(5, "0")}.jpg`);
  await renderStill({ serveUrl, composition: comp, frame: fr, output: o, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), chromiumOptions, browserExecutable, onBrowserLog: (l) => { if (l.text.startsWith("DBG")) console.log(l.text); } });
  console.log("still", fr);
}
console.log("QADONE");
