# Shri Sanjivan Medicos

Static information website. **Editorial review required before publication.** See [catalogue report](docs/catalogue-report.md). The two records in this checkout are unconfirmed examples supplied in the brief. The storefront is an illustration.

## Local development

From the repository root with Node 24 and Python 3 installed, run

```sh
node scripts/build-catalogue.js
node scripts/validate-catalogue.js
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/index.html over HTTP so the browser can read local JSON. No package installation or server application is needed. Generated HTML is committed. Edit templates in scripts/build-catalogue.js, presentation in css/style.css and interactions in js/main.js. The Manrope font and Lucide icons have licence files in docs.

## Maintenance

- Edit data/company.json for the address, registration and people. Fill phone (international format), email and whatsapp (international digits only) only with approved direct contacts. Empty strings hide those fields. Review the narrative in the generator when changing business information.
- Use data/categories.json for category names and icon basenames in images/icons. Add only categories with confirmed medicines. Limit the directory to 14 groups with at most 15 products each.
- data/products.json is authoritative. Copy the shape of an existing object. Assign the next unused MED-### and corresponding MedN.jpeg permanently. Keep the category name identical to the directory entry. Set an optional unique lowercase hyphenated slug for ambiguous URLs. Include only established facts in specs, using Composition, Strength, Form, Brand, Generic name, Manufacturer and other supported labels. All values are searchable. Use plain trusted text. Do not use guesses or commercial data.
- Check source names, strengths, category, intended species, formulations and all specifications against the company listing or owner documentation. Reject conflicting or excluded entries. For each reviewed ID, record a precise source reference in docs/sources.json and record its SHA-256 digest using the command below. Set confirmed to true only after factual review. A digest detects changes since review and cannot prove accuracy by itself.
- Rebuild and validate after edits. Remove obsolete generated pages for renamed or deleted entries and preserve previous image assignments. Update the report, inspect the diff and commit the regenerated files including docs/product-image-mapping.csv. See [image instructions](docs/image-upload-guide.md).

```sh
node -e "for(const p of require('./data/products.json')) console.log(p.id,require('node:crypto').createHash('sha256').update(JSON.stringify(p)).digest('hex'))"
```

## Publication

1. Resolve editorial issues and confirm the actual hosting address. Set baseURL in data/company.json to the full HTTPS site root including any project subdirectory and trailing slash. While empty, canonical links and sitemap locations are deliberately omitted.
2. Run the build command and then `node scripts/validate-catalogue.js --release`. This adds checks for pending records, empty categories and missing deployment address. Use `--initial` only to check a checkout before any photos are uploaded.
3. After review, commit and push. For GitHub Pages select main and the repository root as publishing source. For Cloudflare Pages publish the static root with no framework or build step. All files in a published root may be publicly readable. Keep confidential materials out of the repository. To exclude documentation and tooling from hosting, upload only root HTML, sitemap.xml, robots.txt, css, js, images, data, categories and products along with the font and icon licences.
4. Check a nested detail URL, the search, directions and a missing route on the live host. No DNS changes are required to test a provider URL.

[Browser captures](docs/screenshots/)
