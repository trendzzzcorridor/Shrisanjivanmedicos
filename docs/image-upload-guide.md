# Uploading product photographs

Open [the mapping CSV](product-image-mapping.csv) in Excel or Google Sheets. Match the exact medicine and strength to its row. Use an authorised JPEG, preserving the whole package and removing personal information. Use the listed filename exactly, for example Med1.jpeg or Med2.jpeg.

Upload to images/products/ on main and commit. No changes to product records or HTML are needed. After the static host publishes the commit, refresh the category and product pages. An absent or invalid file leaves a text-only layout. Missing file requests may show 404 responses in developer tools.

Keep the capital M, lowercase ed, unpadded number and lowercase .jpeg. Do not change numbers after sorting or reassign a retired number. The CSV is regenerated from the JSON.
