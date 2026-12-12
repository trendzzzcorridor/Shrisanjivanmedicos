const fs = require("node:fs");
const load = (k) => JSON.parse(fs.readFileSync("data/" + k + ".json"));
const c = load("company"),
  cats = load("categories"),
  products = load("products");
const base = c.baseURL.replace(/\/?$/, "/"),
  name = c.name;
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const category = (s) => "categories/" + slug(s) + ".html",
  detail = (p) => "products/" + (p.slug || slug(p.name)) + ".html";
const group = (n) => products.filter((p) => p.category === n);
const intro =
  "A pharmaceutical trader and retailer based in Nagpur, Maharashtra, since " +
  c.since +
  ".";
const disclaimer =
  "This information is for general reference only. It does not replace professional medical advice, diagnosis or treatment. Consult a qualified healthcare professional before using any medicine. Prescription medicines should be used only under appropriate medical supervision.";
const nav = ["Home", "About Us", "Medicines", "Contact Us"],
  mobile = ["Home", "Profile", "Our Range", "Contact Us"],
  urls = ["index.html", "about.html", "medicines.html", "contact.html"];
const legal = {
  "privacy-policy.html": [
    "Privacy Policy",
    "This catalogue has no accounts, enquiry forms or analytics. Search runs in your browser. If you submit a search, its terms can appear in your URL, browser history and hosting logs. Avoid entering personal health information. The hosting provider may process connection details such as IP addresses. External services such as Google Maps apply their own privacy policies.",
  ],
  "terms.html": [
    "Terms and Conditions",
    "Use this directory for general reference. Listings may change and do not establish availability or suitability. Check the current package label with a pharmacist. Product names and trademarks belong to their respective owners.",
  ],
  "disclaimer.html": [
    "Medical Disclaimer",
    disclaimer + " For animal care, consult a veterinarian.",
  ],
};
const sources = JSON.parse(fs.readFileSync("docs/sources.json"));
const review = (p) =>
  sources[p.id]?.confirmed
    ? ""
    : '<small class="review">Pending source confirmation</small>';
const paths = [];
let root = "";
const icon = (i) =>
  '<i aria-hidden="true" style="mask-image:url(' +
  root +
  "images/icons/" +
  i +
  '.svg)"></i>';
const a = (url, text, cl = "") =>
  '<a class="' + cl + '" href="' + root + url + '">' + text + "</a>";
const search = (id, placeholder) =>
  `<form action="${root}medicines.html" role="search" class="search" id="${id}">${icon("search")}<input type="search" aria-label="${placeholder}" name="q" placeholder="${placeholder}" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}-options"><button type="button" aria-label="Clear search" hidden>${icon("x")}</button><div role="listbox" id="${id}-options" hidden></div></form>`;
const logo = () =>
  a(
    "index.html",
    `<img src="${root}images/branding/logo.svg" width="48" height="48" alt=""><span>Shri Sanjivan <b>Medicos</b></span>`,
    "logo",
  );
const contact = () =>
  `<address>${c.address}</address><p>GSTIN &nbsp; ${c.gst}</p>` +
  [
    ["tel:", c.phone],
    ["mailto:", c.email],
    ["https://wa.me/", c.whatsapp],
  ]
    .filter((x) => x[1])
    .map(([u, v]) => `<p><a href="${u + v}">${v}</a></p>`)
    .join("");
const table = (obj) =>
  "<dl>" +
  Object.entries(obj)
    .filter((x) => x[1])
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
    .join("") +
  "</dl>";
const pic = (p) =>
  `<img hidden data-file="${p.image}" alt="${esc(p.name)} packaging">`;
const card = (p) =>
  `<article data-id="${p.id}"><h3>${a(detail(p), esc(p.name))}</h3>${review(p)}<div class="spec">${pic(p)}${table(p.specs)}</div>${a(detail(p), "View Details " + icon("arrow-right"), "link")}</article>`;
const categories = () =>
  '<div class="tiles">' +
  cats
    .map((k) =>
      a(
        category(k.name),
        icon(k.icon) +
          "<strong>" +
          k.name +
          "</strong>" +
          icon("chevron-right"),
      ),
    )
    .join("") +
  "</div>";
const section = (title, link, content) =>
  `<section class="wrap"><div class="row"><h2>${title}</h2>${link}</div>${content}</section>`;
const schema = (obj) =>
  '<script type="application/ld+json">' +
  JSON.stringify({ "@context": "https://schema.org", ...obj }).replaceAll(
    "<",
    "\\u003c",
  ) +
  "</script>";
function page(
  path,
  title,
  description,
  body,
  parents = [],
  active = urls.indexOf(path),
) {
  root = path.includes("/") ? "../" : "";
  paths.push(path);
  const crumbs = [["Home", "index.html"], ...parents, [title, path]];
  const menu = nav
    .map((v, i) => a(urls[i], v, i === active ? "active" : ""))
    .join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">${path === "404.html" ? `<script>const base=document.createElement("base");base.href=${JSON.stringify(c.baseURL ? base : "")}|| (location.pathname.startsWith('/Shrisanjivanmedicos/')?'/Shrisanjivanmedicos/':'/');document.head.append(base)</script>` : ""}${(path.startsWith("categories/") && !group(title).length) || (path.startsWith("products/") && products.some((p) => detail(p) === path && review(p))) ? '<meta name="robots" content="noindex">' : ""}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)} | ${name}</title><meta name="description" content="${esc(description + " | " + name)}">
${c.baseURL ? '<link rel="canonical" href="' + base + path + '">' : ""}
<link rel="icon" href="${root}images/branding/logo.svg"><link rel="stylesheet" href="${root}css/style.css"><script defer src="${root}js/main.js"></script>
${schema({ "@type": "Organization", name, address: c.address, foundingDate: c.since, taxID: c.gst })}
${active === 0 ? "" : schema({ "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: (c.baseURL ? base : root) + u })) })}
</head><body>
<header><div class="wrap bar">${logo()}<button id="toggle" aria-label="Navigation menu" aria-controls="menu" aria-expanded="false">${icon("menu")}</button><nav id="menu">${menu}</nav>${search("global", "Search medicines...")}</div></header>
<main>${active === 0 ? "" : `<div class="wrap"><nav aria-label="Breadcrumb" class="crumb">${crumbs.map(([n, u], i) => (u === path ? esc(n) : a(u, n) + icon("chevron-right"))).join("")}</nav><h1>${esc(title)}</h1></div>`}${body()}</main>
<footer><div class="wrap"><div class="columns"><div>${logo()}<p>${intro}</p></div><div><h3>Quick Links</h3>${menu}</div><div><h3>Product Categories</h3>${cats
    .slice(0, 4)
    .map((k) => a(category(k.name), k.name))
    .join(
      "",
    )}${a("index.html#categories", "View all categories")}</div><div><h3>Company Information</h3>${contact()}</div></div>
<p class="notice">${disclaimer}</p><div class="bottom"><span>© <span id="year">${new Date().getFullYear()}</span> ${name}. All Rights Reserved.</span>${Object.keys(
    legal,
  )
    .map((u) => a(u, legal[u][0]))
    .join("")}</div></div></footer>
<nav class="mobile" aria-label="Mobile navigation">${mobile.map((n, i) => a(urls[i], icon(["house", "building-2", "layout-grid", "mail"][i]) + n, i === active ? "active" : "")).join("")}</nav></body></html>`;
  fs.writeFileSync(path, html);
}
page(
  "index.html",
  "Home",
  intro,
  () => `
<div class="identity wrap">${logo()}<small>Nagpur, Maharashtra · GSTIN ${c.gst}</small></div>
<div class="hero"><div class="wrap"><div><div class="eyebrow">Established ${c.since}</div><h1>Shri Sanjivan <span>Medicos</span></h1><p>Pharmaceutical trader and retailer serving Nagpur, Maharashtra, since ${c.since}.</p>${a("medicines.html", "Explore Medicines " + icon("arrow-right"), "btn")}</div><img src="images/branding/nagpur.svg" alt="Illustration of a neighbourhood pharmacy"></div></div>
<div id="categories">${section("Browse Medicine Categories", a("medicines.html", "View All Medicines " + icon("arrow-right"), "link"), categories())}</div>
<div class="pale">${section("Selected Medicines", "", '<div class="grid">' + products.slice(0, 3).map(card).join("") + "</div>")}</div>
${section("About " + name, "", `<p>Our partnership has its registered office in Mahal, Nagpur. Browse our medicine range by name or composition, or consult our company profile for business and registration details.</p><p>Contact person · ${c.owner}</p>${a("about.html", "Company Profile " + icon("arrow-right"), "link")}`)}`,
);
page(
  "about.html",
  "About Us",
  "History, registered office and business profile in Nagpur.",
  () =>
    section(
      "Our History",
      "",
      `<p>Established in ${c.since}, ${name} is a pharmaceutical trading and retail partnership in Nagpur, Maharashtra. Its GST registration dates to ${c.registered}.</p><div class="panel"><h2>Company Profile</h2>${table({ "Business name": name, "Business activity": "Pharmaceutical trader and retailer", "Legal status": c.status, Owner: c.owner, CEO: c.ceo, GSTIN: c.gst, "GST registration": c.registered, "Registered address": c.address })}</div><h2>Infrastructure and markets served</h2><p>Our registered business premises are in Mahal, Nagpur, Maharashtra, India. The catalogue groups our range by product category and lists available formulation and packaging information.</p>${a("medicines.html", "Explore Medicines " + icon("arrow-right"), "btn")}`,
    ),
);
page(
  "contact.html",
  "Contact Us",
  "Registered address, contact person and directions to Mahal, Nagpur.",
  () =>
    section(
      name,
      "",
      `<div class="panel"><h3>Registered business address</h3>${contact()}<p>Contact person · ${c.owner} (Owner)</p><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(c.address)}">${icon("map-pin")} Get Directions</a></div>`,
    ),
);
for (const [path, [t, v]] of Object.entries({
  ...legal,
  "404.html": [
    "Page not found",
    "This address does not match a page in our directory.",
  ],
}))
  page(
    path,
    t,
    v.slice(0, 120),
    () =>
      `<section class="wrap"><p>${v}</p>${a("index.html", "Back to Home", "link")}</section>`,
  );
function list(n = "") {
  const items = n ? group(n) : products;
  if (!items.length)
    return `<section class="wrap"><div class="panel"><h2>0 medicines listed</h2><p>There are no confirmed product records in this category. Search the full catalogue by medicine name or composition.</p>${a("medicines.html", "View All Medicines " + icon("arrow-right"), "btn")}</div>${a("index.html#categories", icon("arrow-left") + " Back to Categories", "link")}</section>`;
  return `<section class="wrap listing"><aside><h3>Medicine Categories</h3>${a("medicines.html", "All Medicines", n ? "" : "active")}${cats.map((k) => a(category(k.name), k.name + icon("chevron-right"), k.name === n ? "active" : "")).join("")}</aside><div>${n ? "" : "<details><summary>Browse Medicine Categories</summary>" + categories() + "</details>"}
${search("filter", n ? "Search this category..." : "Search by name, composition or manufacturer...")}
<div class="row"><strong id="count" aria-live="polite">${items.length} medicines</strong><select aria-label="Sort medicines"><option value="1">Name A–Z</option><option value="-1">Name Z–A</option></select></div>
${/veterinary/i.test(n) ? "<p>For veterinary use only.</p>" : ""}<div class="grid">${items.map(card).join("")}</div><p hidden id="empty">No medicines match your search. Try another name or strength.</p>${n ? a("index.html#categories", "Back to Categories", "link") : ""}</div></section>`;
}
page(
  "medicines.html",
  "Medicine Catalogue",
  "Search our medicines by name, composition, category or strength.",
  () => list(),
);
for (const { name: n } of cats)
  page(
    category(n),
    n,
    "Browse " + n + " by name, strength and packaging.",
    () => list(n),
    [["Medicines", "medicines.html"]],
    2,
  );
for (const p of products)
  page(
    detail(p),
    p.name,
    p.name +
      " · " +
      p.category +
      " · Product specifications and packaging information.",
    () => `
<section class="wrap">${a(category(p.category), icon("arrow-left") + " Back to " + p.category, "link")}<div class="panel"><h2>Product overview</h2>${review(p)}<p>${/veterinary/i.test(p.category) ? "For veterinary use only. " : ""}${esc(p.name)} is listed under ${p.category}.${p.specs.Composition ? " The listed composition is " + esc(p.specs.Composition) + "." : ""}</p><div class="spec">${pic(p)}${table(p.specs)}</div></div><p class="warning">${disclaimer}</p></section>
${
  group(p.category).length > 1
    ? section(
        "Related Medicines",
        "",
        '<div class="grid">' +
          group(p.category)
            .filter((x) => x !== p)
            .slice(0, 3)
            .map(card)
            .join("") +
          "</div>",
      )
    : ""
}`,
    [
      ["Medicines", "medicines.html"],
      [p.category, category(p.category)],
    ],
    2,
  );
const rows = [
  [
    "Serial Number",
    "Product ID",
    "Category",
    "Product Name",
    "Composition",
    "Strength",
    "Image Filename",
    "Image Path",
  ],
  ...products
    .map((p) => [
      parseInt(p.image.slice(3)),
      p.id,
      p.category,
      p.name,
      p.specs.Composition,
      p.specs.Strength,
      p.image,
      "images/products/" + p.image,
    ])
    .sort((a, b) => a[0] - b[0]),
];
fs.writeFileSync(
  "docs/product-image-mapping.csv",
  "\ufeff" +
    rows
      .map((r) =>
        r
          .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
          .join(","),
      )
      .join("\r\n") +
    "\r\n",
);
fs.writeFileSync(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (c.baseURL
      ? paths
          .filter(
            (p) =>
              p !== "404.html" &&
              !cats.some(
                (k) => category(k.name) === p && !group(k.name).length,
              ),
          )
          .map((p) => "\n<url><loc>" + base + p + "</loc></url>")
          .join("")
      : "<!-- Configure baseURL and rebuild before deployment -->") +
    "\n</urlset>",
);
fs.writeFileSync(
  "robots.txt",
  "User-agent: *\nAllow: /\n" +
    (c.baseURL ? "Sitemap: " + base + "sitemap.xml\n" : ""),
);
