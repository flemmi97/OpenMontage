// Schnelle Staging-Prüfung: renderFrames (Seite bleibt geladen) mit everyNthFrame, sammelt "DBG QA"-Zeilen.
// Aufruf (aus remotion-composer/): node qa_probe2.mjs <entry> <CompId> <out.jsonl> <everyNth> [von-bis]
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path"; import os from "os";
const [entry, id, out, nth, range] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: "/home/user/OpenMontage/projects/phone/public" });
const chromiumOptions = { gl: "swangle" }, inputProps = { qa: true };
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const composition = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable, inputProps });
const fd = fs.openSync(out, "w"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qap2_"));
await renderFrames({ serveUrl, composition, inputProps, chromiumOptions, browserExecutable, outputDir: dir, imageFormat: "jpeg", jpegQuality: 20, scale: 0.1, concurrency: 3,
  everyNthFrame: Number(nth || 1), frameRange: range ? range.split("-").map(Number) : null,
  onBrowserLog: (l) => { if (l.text.startsWith("DBG QA ")) fs.writeSync(fd, l.text.slice(7) + "\n"); }, onStart: () => {}, onFrameUpdate: () => {} });
fs.closeSync(fd); fs.rmSync(dir, { recursive: true, force: true }); console.log("PROBEDONE");
