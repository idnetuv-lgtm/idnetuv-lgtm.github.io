"use strict";

// Dependency-free smoke tests for the static GitHub Pages application.
// Run with: node test.js
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const read = (file) => fs.readFileSync(path.join(__dirname, file), "utf8");
const compileInlineScripts = (html, label) => {
  const matches = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1])
    .filter((source) => source.trim());
  matches.forEach((source, index) => {
    new vm.Script(source, { filename: label + ":inline-script-" + (index + 1) });
  });
  return matches.length;
};

const script = read("script.js");
new vm.Script(script, { filename: "script.js" });

const csvHelperMatch = script.match(/function csvEscape\(value\) \{[\s\S]*?\n    \}/);
assert.ok(csvHelperMatch, "CSV escaping helper must exist");
const csvEscape = vm.runInNewContext(csvHelperMatch[0] + "; csvEscape");

assert.equal(csvEscape("plain text"), '"plain text"');
assert.equal(csvEscape('A "quoted" caption'), '"A ""quoted"" caption"');
const formulaPayload = '=HYPERLINK("https://example.test","open")';
const formulaExpected = '"' + "'" + ' =HYPERLINK(""https://example.test"",""open"")'.trimStart() + '"';
assert.equal(csvEscape(formulaPayload), formulaExpected);
assert.equal(csvEscape(42), '"42"');
assert.equal(csvEscape(-5), '"-5"');
assert.match(script, /"\\uFEFF" \+ rows\.map/);
assert.match(script, /URL\.revokeObjectURL/);
assert.match(script, /cancelAnimationFrame\(window\._glowRAF\)/);

const report = read("Laporan_Harian.html");
const reportInlineCount = compileInlineScripts(report, "Laporan_Harian.html");
assert.match(report, /\.maybeSingle\(\)/);
assert.match(report, /Data lokal tetap dipertahankan/);
assert.match(report, /Local JSON import failed/);

const launcher = read("index.html");
const launcherInlineCount = compileInlineScripts(launcher, "index.html");
for (const route of ["Laporan_Harian.html", "instagram.html", "tiktok.html", "linkedin.html"]) {
  assert.ok(fs.existsSync(path.join(__dirname, route)), "Route file must exist: " + route);
  assert.ok(launcher.includes('href="' + route + '"'), "Launcher must link to: " + route);
}

for (const page of ["instagram.html", "tiktok.html", "linkedin.html"]) {
  const html = read(page);
  compileInlineScripts(html, page);
  assert.ok(!html.includes("exportdc()"), "Obsolete export handler must be removed from " + page);
}

console.log("Smoke tests passed:");
console.log("- Shared dashboard JavaScript parses");
console.log("- CSV escaping preserves values and neutralizes formula payloads");
console.log("- CSV exports include UTF-8 BOM and revoke object URLs");
console.log("- Chart animation is cancelled on redraw");
console.log("- Daily work-log inline scripts parse and cloud-load guards are present");
console.log("- Launcher routes resolve to existing pages");
console.log("- Social dashboard inline scripts parse and obsolete export controls are absent");
console.log("Checked inline script blocks:", reportInlineCount + launcherInlineCount);
