// Automatische Staging-Prüfung: rendert Frames mit inputProps {qa:true} und sammelt die "DBG QA"-Zeilen.
// Aufruf (aus remotion-composer/): node qa_probe.mjs <entry> <CompId> <out.jsonl> "<FRAME,FRAME,…>"   (oder "a-b/step")
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path"; import os from "os";
const [entry, id, out, list] = process.argv.slice(2);
const frames = list.includes("-") ? (() => { const [r, st] = list.split("/"); const [a, b] = r.split("-").map(Number); const o = []; for (let x = a; x <= b; x += Number(st || 1)) o.push(x); return o; })() : list.split(",").map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: "/home/user/OpenMontage/projects/phone/public" });
const chromiumOptions = { gl: "swangle" }, inputProps = { qa: true };
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const comp = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable, inputProps });
const fd = fs.openSync(out, "w"); const tmp = path.join(os.tmpdir(), "qa_probe_" + process.pid + ".jpg");
for (const fr of frames) {
  await renderStill({ serveUrl, composition: comp, frame: fr, output: tmp, imageFormat: "jpeg", jpegQuality: 30, scale: 0.1, inputProps, chromiumOptions, browserExecutable,
    onBrowserLog: (l) => { if (l.text.startsWith("DBG QA ")) fs.writeSync(fd, l.text.slice(7) + "\n"); } });
}
fs.closeSync(fd); try { fs.unlinkSync(tmp); } catch {}
console.log("PROBEDONE", frames.length);
