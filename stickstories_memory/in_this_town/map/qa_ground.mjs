// QA-Standbilder schnell: 1x bundeln, dann N Seiten parallel. node qa_multi.mjs <entry> <Comp> <outdir> <scale> "<Frames>" [parallel=4]
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [entry, id, out, scale, list, par = "4"] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: "/home/user/OpenMontage/projects/phone/public" });
const chromiumOptions = { gl: "swangle" }, browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const F = list.split(",").map(Number), ch = +par; let bad = 0;
await Promise.all(Array.from({ length: ch }, async (_, w) => { const b = await openBrowser("chrome", { chromiumOptions, browserExecutable }); const comp = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable, puppeteerInstance: b });
  while (F.length) { const fr = F.shift(); try { await renderStill({ serveUrl, composition: comp, frame: fr, output: path.join(out, `f${String(fr).padStart(5, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), chromiumOptions, puppeteerInstance: b, timeoutInMilliseconds: 180000, onBrowserLog: (l) => { if (l.text.startsWith("GROUND")) { const m = l.text.split(" FLOAT "); if (m[1] && m[1].trim() !== "[]") console.log(l.text); } } }); } catch (e) { bad++; console.log("FEHLER", fr, String(e.message).slice(0, 200)); } } await b.close({ silent: true }); }));
console.log("QADONE", bad ? `${bad} Fehler` : "ok"); process.exit(0);
