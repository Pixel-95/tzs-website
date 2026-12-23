const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const source = read("assets/js/analytics.js");

function load(code) {
  class Element {
    constructor(placement) { this.dataset = { tzsErstgespraech: placement }; }
    closest() { return this; }
  }
  const window = { location: new URL("https://tzsolutions.de/?utm_source=linkedin&utm_medium=organic_social&mail=private%40example.org#fragment") };
  const appended = [];
  const handlers = {};
  const document = {
    referrer: "https://www.linkedin.com/example?private=1",
    addEventListener(name, fn) { handlers[name] = fn; },
    createElement() { return {}; },
    head: { append(node) { appended.push(node); } },
  };
  vm.runInNewContext(code, { window, document, URL, Element });
  return { window, appended, click: (placement) => handlers.click({
    target: new Element(placement),
    preventDefault() { assert.fail("mailto navigation must not be prevented"); },
  }) };
}

const invalid = load(source.replace(/const measurementId = "[^"]*";/, 'const measurementId = "";'));
invalid.window.tzsAnalytics.setConsent(true);
invalid.click("bottom");
assert.equal(invalid.appended.length, 0);
assert.equal(invalid.window.dataLayer, undefined);

const configured = load(source);
const [disableKey] = Object.keys(configured.window).filter((key) => key.startsWith("ga-disable-G-"));
assert.equal(configured.window[disableKey], true);
configured.click("hero");
assert.equal(configured.window.dataLayer, undefined);
configured.window.tzsAnalytics.setConsent("true");
assert.equal(configured.appended.length, 0);
configured.window.tzsAnalytics.setConsent(true);
configured.window.tzsAnalytics.setConsent(true);
assert.equal(configured.appended.length, 1);
const [init, config] = configured.window.dataLayer;
assert.equal(init[0], "js");
assert.equal("ga-disable-" + config[1], disableKey);
assert.equal(config[2].page_location, "https://tzsolutions.de/?utm_source=linkedin&utm_medium=organic_social");
assert.equal(config[2].page_referrer, "https://www.linkedin.com");
configured.click(undefined);
configured.click("unknown");
assert.equal(configured.window.dataLayer.length, 2);
for (const placement of ["navigation", "hero", "bottom"]) {
  configured.click(placement);
  const event = configured.window.dataLayer.at(-1);
  assert.equal(event[1], "erstgespraech_klick");
  assert.equal(event[2].cta_placement, placement);
}
assert.equal(configured.window.dataLayer.length, 5);
configured.window.tzsAnalytics.setConsent(false);
configured.click("bottom");
assert.equal(configured.window[disableKey], true);
assert.equal(configured.window.dataLayer.length, 5);
for (const [file, count] of [
  ["index.html", 3],
  ["leistungen/index.html", 3],
  ["kontakt/index.html", 1],
  ["impressum/index.html", 1],
  ["datenschutz/index.html", 1],
]) {
  const page = read(file);
  const ctas = [...page.matchAll(/data-tzs-erstgespraech="[^"]+" href="([^"]+)"/g)];
  assert.equal(ctas.length, count);
  assert(ctas.every((cta) => cta[1].startsWith("mailto:info@tzsolutions.de?subject=Erstgespr")));
}
console.log("PASS: invalid ID handling; consent gating and revocation; 9 mailto CTAs; protected URL fields; single tag load.");
