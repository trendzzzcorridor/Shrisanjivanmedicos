const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  crypto = require("node:crypto");
const read = (f) => fs.readFileSync(f, "utf8");
const products = JSON.parse(read("data/products.json")),
  cats = JSON.parse(read("data/categories.json"));
const evidence = JSON.parse(read("docs/sources.json"));
const csv = read("docs/product-image-mapping.csv")
  .trim()
  .split(/\r?\n/)
  .slice(1);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const unique = (arr) =>
  assert.equal(new Set(arr).size, arr.length, arr.join(" "));
assert(
  cats.length > 0 &&
    cats.length <= 14 &&
    products.length > 0 &&
    products.length <= 210,
);
unique(cats.map((c) => norm(c.name)));
for (const field of ["name", "id", "image"])
  unique(products.map((p) => norm(p[field])));
const pages = fs.globSync(["*.html", "categories/*.html", "products/*.html"]);
assert.equal(pages.length, 8 + products.length + cats.length);
assert.equal(csv.length, products.length);
let empty = 0;
for (const c of cats) {
  const items = products.filter((p) => p.category === c.name);
  assert(items.length <= 15);
  if (!items.length) empty++;
  const page = read("categories/" + slug(c.name) + ".html");
  assert(page.includes("<h1>" + c.name + "</h1>"));
  assert.equal((page.match(/<article /g) || []).length, items.length);
  for (const p of items) assert(page.includes('data-id="' + p.id + '"'));
}
let pending = 0;
for (const p of products) {
  assert(cats.some((c) => c.name === p.category));
  assert(/^MED-\d{3}$/.test(p.id));
  assert(/^Med[1-9]\d*\.jpeg$/.test(p.image));
  const number = Number(p.id.slice(4));
  assert.equal(p.image, "Med" + number + ".jpeg");
  const u = "products/" + (p.slug || slug(p.name)) + ".html";
  assert(read(u).includes('data-file="' + p.image + '"'));
  const row = [
    number,
    p.id,
    p.category,
    p.name,
    p.specs.Composition,
    p.specs.Strength,
    p.image,
    "images/products/" + p.image,
  ]
    .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
    .join(",");
  assert(csv.includes(row));
  const source = evidence[p.id];
  assert(source?.reference);
  assert.equal(
    source.digest,
    crypto.createHash("sha256").update(JSON.stringify(p)).digest("hex"),
    "Check record against source before refreshing digest for " + p.id,
  );
  if (!source.confirmed) pending++;
}
const titles = [],
  descs = [];
for (const f of [
  ...pages,
  ...fs.globSync([
    "js/*.js",
    "css/*.css",
    "data/*.json",
    "images/**/*.svg",
    "sitemap.xml",
    "robots.txt",
    "docs/product-image-mapping.csv",
  ]),
]) {
  const s = read(f);
  assert(
    !/indiamart|imimg\.|trust\s*seal|shrisanjivanmedicos\.com|sildenafil|tadalafil|vardenafil|avanafil|erectile|viagra|cialis|kamagra|levitra|cenforce|vidalista|tadacip|\bED medicine|price|\bMRP\b|\bINR\b|₹|\$\d|buy now|order now|checkout|add to cart|get quote|send enquiry|request callback|AggregateOffer|["']Offer["']/i.test(
      s,
    ),
    f,
  );
  assert(!/(?:src=("|')|url\(["']?|fetch\(["'])(?:https?:)?\/\//i.test(s), f);
  if (!f.endsWith(".html")) continue;
  titles.push(s.match(/<title>(.*?)<\/title>/)[1]);
  descs.push(s.match(/name="description" content="([^"]+)"/)[1]);
  for (const [, u] of s.matchAll(/(?:href="|src="|action="|url\()([^")]+)/g)) {
    if (/^(https:|mailto:|tel:)/.test(u)) continue;
    const [file, anchor] = u.split("#");
    const dest = path.join(path.dirname(f), file);
    assert(fs.existsSync(dest), f + " -> " + dest);
    if (anchor) assert(read(dest).includes('id="' + anchor + '"'));
  }
}
unique(titles);
unique(descs);
const pics = fs.readdirSync("images/products").filter((x) => x !== ".gitkeep");
for (const x of pics) assert(products.some((p) => p.image === x));
if (process.argv.includes("--initial")) assert.equal(pics.length, 0);
console.log(
  "Structural checks passed.",
  pages.length,
  "pages,",
  cats.length,
  "categories,",
  products.length,
  "records,",
  pics.length,
  "photos.",
);
console.log(
  "Pending source confirmation:",
  pending,
  "Empty categories:",
  empty,
);
if (process.argv.includes("--release")) {
  assert(
    !pending && !empty,
    "Resolve source review and empty categories before release",
  );
  assert(
    JSON.parse(read("data/company.json")).baseURL,
    "Set the deployment URL",
  );
}
