import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadEnv } from "vite";

const env = loadEnv("production", process.cwd(), "VITE_");
const supabaseUrl = (env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
if (!supabaseUrl || !supabaseKey) throw new Error("Prerender requires the existing public Supabase URL and publishable/anon key build variables.");

const outDir = path.resolve("dist");
const template = await readFile(path.join(outDir, "index.html"), "utf8");
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const storageUrl = (storagePath) => storagePath ? supabaseUrl + "/storage/v1/object/public/product-images/" + String(storagePath).split("/").map(encodeURIComponent).join("/") : "";
const request = async (resource) => {
  const response = await fetch(supabaseUrl + "/rest/v1/" + resource, { headers: { apikey: supabaseKey, Authorization: "Bearer " + supabaseKey, Accept: "application/json" } });
  if (!response.ok) throw new Error("Supabase prerender query failed (" + response.status + "): " + await response.text());
  return response.json();
};

const products = await request("products?select=id,slug,title,description,tagline,category,audience,product_type,cover_image_path,status&status=eq.published&order=created_at.desc");
if (!Array.isArray(products) || products.length === 0) throw new Error("No published products returned; refusing to deploy empty prerendered storefront pages.");
const ids = products.map((product) => product.id);
const items = await request("outfit_items?select=product_id,name,category,notes,image_path,affiliate_url_in,affiliate_url_us,affiliate_url_gb,affiliate_url_ca,sort_order&product_id=in.(" + ids.join(",") + ")&order=sort_order.asc");
const itemsByProduct = new Map();
for (const item of items) { if (!itemsByProduct.has(item.product_id)) itemsByProduct.set(item.product_id, []); itemsByProduct.get(item.product_id).push(item); }
const itemList = (product) => itemsByProduct.get(product.id) || [];
const associateStatement = "As an Amazon Associate I earn from qualifying purchases.";
const css = "<style>:root{color-scheme:light}body{margin:0;background:#f6f1e8;color:#171717;font-family:Arial,Helvetica,sans-serif}.seo-shell{max-width:1180px;margin:0 auto;padding:28px 20px 72px}.seo-nav{display:flex;justify-content:space-between;gap:18px;align-items:center;border-bottom:1px solid #ded5c8;padding:14px 0 22px}.seo-brand{font-family:Georgia,serif;font-weight:900;letter-spacing:.16em;font-size:21px}.seo-brand span{color:#f36a2e}.seo-nav a,.seo-links a{color:#5c5549;text-decoration:none;margin-right:14px;font-size:13px}.seo-kicker{color:#f36a2e;font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase}.seo-shell h1{font-family:Georgia,serif;font-size:clamp(30px,5vw,54px);line-height:1.04;margin:12px 0 14px}.seo-intro{max-width:760px;line-height:1.7;color:#5c5549}.seo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:22px;margin:34px 0}.seo-card{background:white;border:1px solid #e5ddd0;padding:12px;color:inherit;text-decoration:none;display:block}.seo-card img{width:100%;aspect-ratio:4/5;object-fit:cover;background:#eee8de}.seo-card h2{font:700 18px Georgia,serif;line-height:1.3;margin:12px 0 8px}.seo-card p{font-size:13px;line-height:1.6;color:#5c5549}.seo-product{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,.85fr);gap:40px;margin-top:30px}.seo-product>img{width:100%;max-height:720px;object-fit:contain;background:white}.seo-detail{background:white;padding:24px;border:1px solid #e5ddd0}.seo-detail p{line-height:1.7;color:#5c5549}.seo-piece{border-top:1px solid #eee5d9;padding:18px 0}.seo-piece img{width:100%;max-width:180px;aspect-ratio:1;object-fit:contain}.seo-cta{display:inline-block;background:#171717;color:white;padding:12px 16px;text-decoration:none;font-size:12px;font-weight:700;margin:7px 8px 7px 0}.seo-disclosure{border-top:1px solid #ded5c8;margin-top:42px;padding-top:20px;font-size:12px;line-height:1.7;color:#5c5549}.seo-disclosure strong{color:#171717}.seo-footer{border-top:1px solid #ded5c8;margin-top:30px;padding-top:18px;color:#777;font-size:12px}@media(max-width:720px){.seo-nav{align-items:flex-start;flex-direction:column}.seo-product{grid-template-columns:1fr;gap:22px}.seo-shell{padding:18px 15px 48px}}</style>";
const nav = '<header class="seo-nav"><a class="seo-brand" href="https://outfitfever.store/">OUTFIT <span>/</span> FEVER</a><nav class="seo-links"><a href="/">Home</a><a href="/men">Men</a><a href="/women">Women</a><a href="/collections">Collections</a><a href="/affiliate-disclosure">Affiliate disclosure</a></nav></header>';
const disclosure = '<section class="seo-disclosure"><strong>' + associateStatement + '</strong><p>Some product links are affiliate links and are marked “(paid link)”. If you click one and make a qualifying purchase, the site operator may earn a commission at no additional cost to you.</p><a href="/affiliate-disclosure">Read our affiliate disclosure</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/contact">Contact</a></section>';
const productCard = (product) => {
  const image = storageUrl(product.cover_image_path);
  return '<a class="seo-card" href="/p/' + encodeURIComponent(product.slug) + '">' + (image ? '<img src="' + esc(image) + '" alt="' + esc(product.title) + '" loading="lazy">' : "") + '<span class="seo-kicker">' + esc(product.product_type === "single_item" ? "Individual pick" : "Outfit edit") + '</span><h2>' + esc(product.title) + '</h2><p>' + esc(product.description || "") + '</p><span class="seo-kicker">Explore the edit →</span></a>';
};
const linkMarkup = (item) => {
  const links = [["Amazon India", item.affiliate_url_in], ["Amazon US", item.affiliate_url_us], ["Amazon UK", item.affiliate_url_gb], ["Amazon Canada", item.affiliate_url_ca]].filter((entry) => entry[1]);
  return links.map((entry) => '<a class="seo-cta" href="' + esc(entry[1]) + '" target="_blank" rel="sponsored nofollow noopener noreferrer">' + entry[0] + ' (paid link)</a>').join("");
};
const setMeta = (html, title, description, canonical, image, robots) => {
  let result = html.replace(/<title>[\s\S]*?<\/title>/i, "<title>" + esc(title) + "</title>");
  const replacements = [
    ['name="description"', '<meta name="description" content="' + esc(description) + '" />'],
    ['name="robots"', '<meta name="robots" content="' + esc(robots) + '" />'],
    ['property="og:title"', '<meta property="og:title" content="' + esc(title) + '" />'],
    ['property="og:description"', '<meta property="og:description" content="' + esc(description) + '" />'],
    ['property="og:url"', '<meta property="og:url" content="' + esc(canonical) + '" />'],
    ['property="og:image"', '<meta property="og:image" content="' + esc(image) + '" />'],
    ['name="twitter:title"', '<meta name="twitter:title" content="' + esc(title) + '" />'],
    ['name="twitter:description"', '<meta name="twitter:description" content="' + esc(description) + '" />'],
  ];
  for (const entry of replacements) {
    const pattern = new RegExp("<meta[^>]*" + entry[0] + "[^>]*>", "i");
    if (pattern.test(result)) result = result.replace(pattern, entry[1]);
    else result = result.replace("</head>", "  " + entry[1] + "\n</head>");
  }
  const canonicalTag = '<link rel="canonical" href="' + esc(canonical) + '" />';
  if (/<link[^>]*rel="canonical"[^>]*>/i.test(result)) result = result.replace(/<link[^>]*rel="canonical"[^>]*>/i, canonicalTag);
  else result = result.replace("</head>", "  " + canonicalTag + "\n</head>");
  if (!result.includes("seo-shell-style")) result = result.replace("</head>", '  <meta name="seo-shell-style" content="static-prerender" />\n  ' + css + "\n</head>");
  return result;
};
const writeRoute = async (route, title, description, content, image, robots = "index, follow") => {
  const destination = route === "/" ? path.join(outDir, "index.html") : path.join(outDir, route.slice(1), "index.html");
  if (route !== "/") await mkdir(path.dirname(destination), { recursive: true });
  let html = setMeta(template, title, description, "https://outfitfever.store" + (route === "/" ? "/" : route + "/"), image || "https://outfitfever.store/assets/outfit-fever-brand-banner.png", robots);
  const year = new Date().getUTCFullYear();
  html = html.replace('<div id="root"></div>', '<div id="root">' + nav + '<main class="seo-shell">' + content + disclosure + '<footer class="seo-footer">© ' + year + ' OUTFIT FEVER · Independent fashion discovery. Purchases, payments, delivery and returns are handled by Amazon.</footer></main></div>');
  await writeFile(destination, html, "utf8");
};
const productContent = (product) => {
  const pieces = itemList(product);
  const image = storageUrl(product.cover_image_path);
  const pieceMarkup = pieces.map((item) => '<section class="seo-piece"><h3>' + esc(item.name) + '</h3><p>' + esc(item.category || "") + (item.notes ? " · " + esc(item.notes) : "") + '</p>' + (item.image_path ? '<img src="' + esc(storageUrl(item.image_path)) + '" alt="' + esc(item.name) + '" loading="lazy">' : "") + linkMarkup(item) + '</section>').join("");
  return '<span class="seo-kicker">' + esc(product.audience || "all") + ' · ' + esc(product.product_type === "single_item" ? "Individual pick" : product.product_type === "combo" ? "Combo set" : "Outfit edit") + '</span><h1>' + esc(product.title) + '</h1><div class="seo-product">' + (image ? '<img src="' + esc(image) + '" alt="' + esc(product.title) + '">' : "<div></div>") + '<div class="seo-detail"><p>' + esc(product.description || "") + '</p>' + (product.tagline ? '<p><em>' + esc(product.tagline) + '</em></p>' : "") + '<p><strong>Category:</strong> ' + esc(product.category || "Fashion") + '</p><p>Independently curated by OUTFIT FEVER. Product details and availability can change; confirm the latest information on the retailer’s page.</p>' + (pieceMarkup || "<p>See the retailer listing for product details.</p>") + '</div></div>';
};
const landingPages = [
  { route: "/", title: "OUTFIT FEVER — Independent Fashion Lookbook", description: "Explore an independent fashion lookbook of considered outfit edits and individual style finds. Transparent affiliate links to Amazon where available.", products: products },
  { route: "/men", title: "Men's Fashion Edit | OUTFIT FEVER", description: "Explore men's fashion picks and considered outfit edits, with clear affiliate disclosures and links to Amazon where available.", products: products.filter((p) => ["men", "unisex", "all"].includes((p.audience || "").toLowerCase())) },
  { route: "/women", title: "Women's Fashion Edit | OUTFIT FEVER", description: "Explore women's fashion picks and considered outfit edits, with clear affiliate disclosures and links to Amazon where available.", products: products.filter((p) => ["women", "unisex", "all"].includes((p.audience || "").toLowerCase())) },
  { route: "/collections", title: "Fashion Collections | OUTFIT FEVER", description: "Browse themed fashion collections and independent editorial selections from OUTFIT FEVER.", products: products },
  { route: "/combos", title: "Combo Sets | OUTFIT FEVER", description: "Browse complete outfit combinations from OUTFIT FEVER.", products: products.filter((p) => p.product_type === "combo") },
];
for (const page of landingPages) {
  const cards = page.products.length ? '<section class="seo-grid">' + page.products.map(productCard).join("") + "</section>" : '<section class="seo-empty"><h2>No published Combo Sets yet</h2><p>Our individual picks and outfit edits remain available in the main lookbook. Each complete combination will appear here after its separate pieces and shopping links are ready.</p><a class="seo-cta" href="/">Explore the lookbook</a></section>';
  const heading = page.route === "/" ? "A considered wardrobe starts with a better edit." : esc(page.title.split("|")[0].trim());
  await writeRoute(page.route, page.title, page.description, '<span class="seo-kicker">Independent fashion discovery</span><h1>' + heading + '</h1><p class="seo-intro">' + esc(page.description) + '</p>' + cards, "", page.route === "/combos" && page.products.length === 0 ? "noindex, follow" : "index, follow");
}
for (const product of products) {
  const description = (product.description || product.tagline || "An independently curated fashion pick.").slice(0, 155);
  await writeRoute("/p/" + product.slug, product.title + " | OUTFIT FEVER", description, productContent(product), storageUrl(product.cover_image_path));
}
const simplePages = [
  ["/about", "About OUTFIT FEVER | Independent Fashion Discovery", "Learn about the editorial approach behind OUTFIT FEVER.", '<span class="seo-kicker">Our point of view</span><h1>Fashion discovery, thoughtfully edited.</h1><p class="seo-intro">OUTFIT FEVER is an independent fashion discovery lookbook. We curate individual finds and outfit ideas to help visitors explore styles, silhouettes and combinations. We are not a retailer and do not process orders or payments.</p>'],
  ["/contact", "Contact OUTFIT FEVER", "Contact the OUTFIT FEVER editorial team with feedback and inquiries.", '<span class="seo-kicker">Get in touch</span><h1>Editorial &amp; styling inquiries.</h1><p class="seo-intro">For product suggestions, broken-link reports, feedback or collaboration inquiries, use the contact form on this page after the storefront loads.</p><a class="seo-cta" href="/">Return to the lookbook</a>'],
  ["/affiliate-disclosure", "Affiliate Disclosure | OUTFIT FEVER", "Read how OUTFIT FEVER uses clearly labelled affiliate links.", '<span class="seo-kicker">Compliance &amp; transparency</span><h1>Affiliate disclosure</h1><p><strong>' + associateStatement + '</strong></p><p>Some product links are affiliate links and are marked “(paid link)”. If you click one and make a qualifying purchase, the site operator may earn a commission at no additional cost to you.</p><p>OUTFIT FEVER is an independent fashion discovery website, not a retailer. Purchases, checkout, delivery, returns and customer service are handled by Amazon.</p>'],
  ["/privacy", "Privacy Policy | OUTFIT FEVER", "Read the OUTFIT FEVER privacy policy.", '<span class="seo-kicker">Legal &amp; governance</span><h1>Privacy policy</h1><p>Public shoppers do not need an account and OUTFIT FEVER does not process payments or collect billing and shipping details. A local marketplace preference is stored in your browser. Limited first-party page, product and outbound-click analytics may be collected. Contact form submissions include the details you choose to send and are stored for editorial replies. Cloudflare Turnstile and rate-limiting safeguards help protect the contact form. Amazon processes visitor information after a visitor follows an Amazon link, under Amazon’s own privacy terms.</p>'],
  ["/terms", "Terms of Service | OUTFIT FEVER", "Read the terms governing use of OUTFIT FEVER.", '<span class="seo-kicker">Legal &amp; governance</span><h1>Terms of service</h1><p>OUTFIT FEVER is an independent fashion discovery and affiliate-link website, not a retailer or fulfilment provider. Product availability, price, sizing, seller details and delivery options may change. Confirm all details on the retailer’s page before purchase. Purchases and customer support are handled by the relevant Amazon marketplace or seller.</p>'],
];
for (const page of simplePages) await writeRoute(page[0], page[1], page[2], page[3]);
const sitemapRoutes = ["/", "/men", "/women", "/collections", "/about", "/contact", "/affiliate-disclosure", "/privacy", "/terms", ...products.map((p) => "/p/" + p.slug)];
const today = new Date().toISOString().slice(0, 10);
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemapRoutes.map((route) => "  <url><loc>https://outfitfever.store" + (route === "/" ? "/" : route + "/") + "</loc><lastmod>" + today + "</lastmod></url>").join("\n") + "\n</urlset>\n";
await writeFile(path.join(outDir, "sitemap.xml"), sitemap, "utf8");
console.log("Prerendered " + products.length + " product pages and " + (landingPages.length + simplePages.length) + " public landing pages; sitemap contains " + sitemapRoutes.length + " URLs.");
