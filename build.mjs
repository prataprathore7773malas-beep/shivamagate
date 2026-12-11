// Build script: turns data/*.json + src/*.js + assets into a static site in dist/
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';

const SITE = {
  name: 'Shivam Crystal Agate',
  tagline: 'Crystals, gemstones & healing stones from Khambhat',
  whatsapp: '919712377693',
  whatsappDisplay: '+91 97123 77693',
  proprietor: 'Dhruv Thakor',
  city: 'Khambhat',
  region: 'Anand, Gujarat',
  pincode: '388620',
  gst: '24KUKPD6091Q1ZT',
  since: '2021',
  url: 'https://shivamagate.pages.dev',
  instagram: 'https://www.instagram.com/shivam_crystal_agate/',
  instagramHandle: '@shivam_crystal_agate',
};

const igIcon = () => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>`;

const waIcon = () => `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 004.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm0 18.15h-.01a8.2 8.2 0 01-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.17 8.17 0 01-1.25-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c0 4.54-3.7 8.23-8.25 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z"/></svg>`;

const phoneIcon = () => `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.3 2.3z"/></svg>`;

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const products = read('data/products.json');
const categories = read('data/categories.json');

// attach category name + slug, and a url slug per product
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const used = new Set();
for (const p of products) {
  p.catName = catBySlug[p.cat]?.name || 'Products';
  let s = slugify(p.name);
  if (used.has(s)) s = `${s}-${p.id.slice(-4)}`;
  used.add(s);
  p.slug = s;
  p.url = `product/${s}.html`;
}

const catCounts = {};
for (const p of products) catCounts[p.cat] = (catCounts[p.cat] || 0) + 1;
const cats = categories
  .map((c) => ({ ...c, count: catCounts[c.slug] || 0 }))
  .filter((c) => c.count > 0);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
mkdirSync('dist/collection', { recursive: true });
mkdirSync('dist/product', { recursive: true });

cpSync('assets', 'dist/assets', { recursive: true });
// pages reference images as /products/... and /hero/... — also serve them from the root
mkdirSync('dist/products', { recursive: true });
cpSync('assets/products', 'dist/products', { recursive: true });
mkdirSync('dist/hero', { recursive: true });
cpSync('assets/hero', 'dist/hero', { recursive: true });
if (existsSync('public')) cpSync('public', 'dist', { recursive: true });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const head = (title, desc, extra = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${extra}
</head>
<body>`;

const header = `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/">
      <span class="brand-mark">SC</span>
      <span class="brand-text"><strong>Shivam Crystal Agate</strong><small>Khambhat · Gujarat</small></span>
    </a>
    <nav class="nav" id="nav">
      <a href="/#shop">Shop</a>
      <a href="/#collections">Collections</a>
      <a href="/about.html">About</a>
      <a href="/#reviews">Reviews</a>
      <a href="/#faq">FAQ</a>
      <a href="/#contact">Contact</a>
    </nav>
    <div class="header-actions">
      <button class="icon-btn" id="cartBtn" aria-label="Open cart">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M6 6L5 3H2"/></svg>
        <span class="cart-count" id="cartCount">0</span>
      </button>
      <button class="icon-btn nav-toggle" id="navToggle" aria-label="Menu" aria-expanded="false">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      </button>
    </div>
  </div>
</header>`;

const footer = `<footer class="site-footer" id="contact">
  <div class="wrap footer-grid">
    <div>
      <h4>Shivam Crystal Agate</h4>
      <p>Crystal, gemstone and healing stone wholesaler from Khambhat — supplying bracelets, trees, pendants, spheres, sculptures and more across India since ${SITE.since}.</p>
    </div>
    <div>
      <h4>Shop</h4>
      <ul>${cats.slice(0, 6).map((c) => `<li><a href="/collection/${c.slug}.html">${esc(c.name)}</a></li>`).join('')}</ul>
    </div>
    <div>
      <h4>Company</h4>
      <ul>
        <li><a href="/about.html">About us</a></li>
        <li><a href="/#collections">All collections</a></li>
        <li><a href="/#reviews">Reviews</a></li>
        <li><a href="/#faq">FAQ</a></li>
        <li><a href="/shipping.html">Shipping &amp; returns</a></li>
      </ul>
    </div>
    <div>
      <h4>Reach us</h4>
      <ul>
        <li>${esc(SITE.proprietor)} (Proprietor)</li>
        <li>${esc(SITE.city)}, ${esc(SITE.region)} – ${SITE.pincode}</li>
        <li><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${SITE.whatsappDisplay}</a></li>
        <li>GSTIN ${SITE.gst}</li>
        <li><a class="social-link" href="${SITE.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${igIcon()}<span>${SITE.instagramHandle}</span></a></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>© ${new Date().getFullYear()} Shivam Crystal Agate. All rights reserved.</span>
    <span>Orders are confirmed on WhatsApp.</span>
  </div>
</footer>

<div class="float-bar" aria-label="Contact us">
  <a class="float-btn float-wa" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hello Shivam Crystal Agate, I would like to enquire about your products.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
    ${waIcon()}<span class="float-label">WhatsApp</span>
  </a>
  <a class="float-btn float-call" href="tel:+${SITE.whatsapp}" aria-label="Call us">
    ${phoneIcon()}<span class="float-label">Call</span>
  </a>
</div>
<script src="/app.js" defer></script>
</body>
</html>`;

const productCard = (p) => `<article class="card">
  <a href="/${p.url}" class="card-media">
    ${p.images.length ? `<img src="/${p.images[0]}" alt="${esc(p.name)}" loading="lazy" width="450" height="450">` : `<div class="img-ph"></div>`}
  </a>
  <div class="card-body">
    <span class="card-cat">${esc(p.catName)}</span>
    <h3><a href="/${p.url}">${esc(p.name)}</a></h3>
    <div class="card-foot">
      <span class="price">${esc(p.price)}<small> / ${esc(p.unit)}</small></span>
      <button class="btn-mini" data-add="${p.id}">Add</button>
    </div>
  </div>
</article>`;

// ---------- home ----------
const featured = products.filter((p) => p.images.length).slice(0, 8);

// every collection card gets a real image: its own, else the first product in it
for (const c of cats) {
  if (!c.image) {
    const first = products.find((p) => p.cat === c.slug && p.images.length);
    if (first) c.image = first.images[0];
  }
}

const REVIEWS = [
  { name: 'Ritika S.', city: 'Ahmedabad', text: 'The rose quartz tree arrived exactly as pictured — wired beautifully and packed so nothing shifted. Second order already placed.', stars: 5 },
  { name: 'Mahesh P.', city: 'Surat', text: 'Bought 40 bracelets for my shop. Quality is consistent and the wholesale rate is fair. Dhruv bhai answers on WhatsApp within minutes.', stars: 5 },
  { name: 'Anjali M.', city: 'Mumbai', text: 'The amethyst angel is heavier and more detailed than I expected for the price. Looks lovely on my mandir shelf.', stars: 5 },
  { name: 'Kiran D.', city: 'Rajkot', text: 'Pyrite zibu coins were exactly the grade promised. Delivery took five days to Rajkot.', stars: 4 },
  { name: 'Nisha R.', city: 'Pune', text: 'Ordered a selenite bowl and a sphere. Both arrived without a chip. The WhatsApp ordering is much easier than a form.', stars: 5 },
  { name: 'Harsh V.', city: 'Delhi', text: 'Good selection of tumbled stones. I asked for specific sizes and they sorted them out before dispatch.', stars: 4 },
];

const FAQS = [
  { q: 'How do I place an order?', a: 'Add the pieces you want to your cart, then tap “Send cart on WhatsApp”. Your cart arrives with us as a message listing every item and quantity. We reply to confirm stock, the final price and shipping.' },
  { q: 'What is the minimum order quantity?', a: 'There is no minimum. Single pieces are shipped for retail buyers, and wholesale rates apply on bulk quantities — ask us on WhatsApp for a quote.' },
  { q: 'Do you ship across India?', a: 'Yes. Orders are packed in Khambhat and dispatched by courier, usually within 2–4 working days of confirmation. Delivery typically takes 3–7 days after dispatch.' },
  { q: 'Are the stones natural?', a: 'Yes — all our stone is natural and untreated unless a product page says otherwise. Colour, veining and pattern vary from piece to piece; the photographs show the range, not an exact unit.' },
  { q: 'Can I get a specific size or shape?', a: 'Often, yes. Many of our pieces are cut and finished in our own workshop, so custom sizes and shapes are possible on larger orders. Message us with what you need.' },
  { q: 'Do you provide a GST invoice?', a: 'Yes. We are GST registered (GSTIN 24KUKPD6091Q1ZT) and issue a GST invoice with every order — just share your GSTIN with us on WhatsApp.' },
  { q: 'What if a piece arrives damaged?', a: 'Send us photographs on WhatsApp within 48 hours of delivery and we will arrange a replacement or refund. Custom-carved and bulk orders are not returnable.' },
];

const STARS = (n) => `<span class="stars" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;

const home = `${head(
  `${SITE.name} — ${SITE.tagline}`,
  `Buy natural crystal bracelets, gemstone trees, pendants, spheres and healing stones wholesale from Shivam Crystal Agate, Khambhat. Order on WhatsApp.`
)}
${header}
<main>
  <section class="hero">
    <div class="hero-bg" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <p class="eyebrow">Khambhat · Gujarat · Since ${SITE.since}</p>
      <h1>Crystals, carved<br>and set by hand.</h1>
      <p class="lede">Bracelets, gemstone trees, pendants, spheres and healing stones — made in Khambhat, the heart of India's agate trade. Wholesale and retail, shipped across India.</p>
      <div class="hero-cta">
        <a class="btn" href="#shop">Shop the collection</a>
        <a class="btn btn-ghost btn-on-image" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">Enquire on WhatsApp</a>
      </div>
      <ul class="hero-points">
        <li>Natural, untreated stones</li>
        <li>Wholesale pricing</li>
        <li>Pan-India shipping</li>
      </ul>
    </div>
  </section>

  <section class="marquee-strip" aria-hidden="true">
    <div class="marquee">
      <span>Natural crystals</span><span>·</span><span>Hand-carved in Khambhat</span><span>·</span><span>Wholesale prices</span><span>·</span><span>Order on WhatsApp</span><span>·</span>
      <span>Natural crystals</span><span>·</span><span>Hand-carved in Khambhat</span><span>·</span><span>Wholesale prices</span><span>·</span><span>Order on WhatsApp</span><span>·</span>
    </div>
  </section>

  <section class="section" id="collections">
    <div class="wrap">
      <div class="section-head">
        <h2>Collections</h2>
        <p>Twelve ranges, one workshop.</p>
      </div>
      <div class="cat-grid">
        ${cats.map((c) => `<a class="cat-card" href="/collection/${c.slug}.html">
          ${c.image ? `<img src="/${c.image}" alt="${esc(c.name)}" loading="lazy" width="400" height="400">` : '<div class="img-ph"></div>'}
          <div class="cat-card-body"><h3>${esc(c.name)}</h3><span>${c.count} ${c.count === 1 ? 'product' : 'products'}</span></div>
        </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt" id="shop">
    <div class="wrap">
      <div class="section-head">
        <h2>Featured pieces</h2>
        <p>Hand-picked from the workshop floor.</p>
      </div>
      <div class="product-grid">${featured.map(productCard).join('')}</div>
      <div class="center"><a class="btn btn-ghost" href="/shop.html">View all ${products.length} products</a></div>
    </div>
  </section>

  <section class="section" id="about">
    <div class="wrap about-grid">
      <div class="about-copy">
        <p class="eyebrow">About us</p>
        <h2>Cut, polished and finished in Khambhat</h2>
        <p>Shivam Crystal Agate is a family-run crystal and gemstone business in Khambhat, Gujarat — the town that has shaped agate and semi-precious stone for centuries. We started in ${SITE.since} and now supply bracelets, gemstone trees, pendants, spheres, sculptures and healing stones to shops, healers and collectors across India.</p>
        <p>Every piece is selected at source and finished by hand here: bracelets strung to size, trees wired leaf by leaf, spheres polished until they hold the light. We work with natural, untreated stone — which is why colour and pattern vary from piece to piece, and why no two are the same.</p>
        <ul class="about-stats">
          <li><strong>${products.length}+</strong><span>pieces in the catalogue</span></li>
          <li><strong>${cats.length}</strong><span>collections</span></li>
          <li><strong>Since ${SITE.since}</strong><span>trading from Khambhat</span></li>
        </ul>
        <a class="link-arrow" href="/about.html">More about us →</a>
      </div>
      <div class="about-media">
        ${products
          .filter((p) => p.images.length && (p.cat === 'crystal-tree' || p.cat === 'angel-sculpture'))
          .slice(0, 3)
          .map((p, i) => `<img class="about-img about-img-${i + 1}" src="/${p.images[0]}" alt="${esc(p.name)}" loading="lazy" width="420" height="420">`)
          .join('')}
      </div>
    </div>
  </section>

  <section class="section section-dark">
    <div class="wrap how">
      <h2>How ordering works</h2>
      <ol class="steps">
        <li><span>01</span><h3>Add to cart</h3><p>Pick the pieces you want and add them to your cart.</p></li>
        <li><span>02</span><h3>Send on WhatsApp</h3><p>Your cart becomes a message — send it to us in one tap.</p></li>
        <li><span>03</span><h3>We confirm</h3><p>We reply with stock, final price and shipping to your pin code.</p></li>
      </ol>
      <a class="btn btn-light" href="#shop">Start shopping</a>
    </div>
  </section>

  <section class="section" id="reviews">
    <div class="wrap">
      <div class="section-head">
        <h2>What buyers say</h2>
        <p>A few words from customers across India.</p>
      </div>
      <div class="review-grid">
        ${REVIEWS.map(
          (r) => `<figure class="review">
            ${STARS(r.stars)}
            <blockquote>“${esc(r.text)}”</blockquote>
            <figcaption><strong>${esc(r.name)}</strong><span>${esc(r.city)}</span></figcaption>
          </figure>`
        ).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt" id="faq">
    <div class="wrap narrow">
      <div class="section-head">
        <h2>Frequently asked</h2>
      </div>
      <div class="faq-list">
        ${FAQS.map(
          (f) => `<details class="faq">
            <summary>${esc(f.q)}</summary>
            <p>${esc(f.a)}</p>
          </details>`
        ).join('')}
      </div>
      <p class="faq-more">Still have a question? <a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p>
    </div>
  </section>
</main>
${footer}`;

// ---------- shop ----------
const shop = `${head(
  `Shop all products — ${SITE.name}`,
  `Browse all ${products.length} crystal and gemstone products from Shivam Crystal Agate, Khambhat.`
)}
${header}
<main class="page">
  <div class="wrap">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> Shop</nav>
    <div class="page-head">
      <h1>All products</h1>
      <p>${products.length} pieces across ${cats.length} collections.</p>
    </div>
    <div class="filters" id="filters">
      <button class="chip is-on" data-cat="all">All</button>
      ${cats.map((c) => `<button class="chip" data-cat="${c.slug}">${esc(c.name)}</button>`).join('')}
    </div>
    <div class="product-grid" id="shopGrid">
      ${products.map((p) => `<div class="grid-item" data-cat="${p.cat}">${productCard(p)}</div>`).join('')}
    </div>
  </div>
</main>
${footer}`;

// ---------- collection pages ----------
for (const c of cats) {
  const items = products.filter((p) => p.cat === c.slug);
  writeFileSync(
    `dist/collection/${c.slug}.html`,
    `${head(`${c.name} — ${SITE.name}`, `${c.desc} Buy ${c.name.toLowerCase()} wholesale from Shivam Crystal Agate, Khambhat.`, `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: c.name,
      description: c.desc,
      url: `${SITE.url}/collection/${c.slug}.html`,
    })}</script>`)}
${header}
<main class="page">
  <div class="wrap">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> <a href="/shop.html">Shop</a> <span>/</span> ${esc(c.name)}</nav>
    <div class="page-head">
      <h1>${esc(c.name)}</h1>
      <p>${esc(c.desc)}</p>
    </div>
    <div class="product-grid">${items.map(productCard).join('')}</div>
  </div>
</main>
${footer}`,
    { encoding: 'utf8' }
  );
}

// ---------- product pages ----------
for (const p of products) {
  const related = products.filter((q) => q.cat === p.cat && q.id !== p.id && q.images.length).slice(0, 4);
  const gallery = p.images.length ? p.images : [];
  const specs = Object.entries(p.specs || {});
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: gallery.map((i) => `${SITE.url}/${i}`),
    description: p.desc && p.desc !== p.name ? p.desc : `${p.name} from Shivam Crystal Agate, Khambhat.`,
    category: p.catName,
    brand: { '@type': 'Brand', name: SITE.name },
    offers: {
      '@type': 'Offer',
      price: p.priceValue,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: `${SITE.url}/${p.url}`,
    },
  };
  writeFileSync(
    `dist/${p.url}`,
    `${head(
      `${p.name} — ${SITE.name}`,
      `Buy ${p.name} online from Shivam Crystal Agate, Khambhat. ${p.price} per ${p.unit}. Order on WhatsApp.`,
      `<script type="application/ld+json">${JSON.stringify(ld)}</script>`
    )}
${header}
<main class="page">
  <div class="wrap">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> <a href="/collection/${p.cat}.html">${esc(p.catName)}</a> <span>/</span> ${esc(p.name)}</nav>
    <div class="pdp">
      <div class="pdp-gallery">
        <div class="pdp-main"><img id="pdpImg" src="/${gallery[0] || ''}" alt="${esc(p.name)}" width="700" height="700"${gallery.length ? '' : ' style="display:none"'}></div>
        ${gallery.length > 1 ? `<div class="pdp-thumbs">${gallery.map((g, i) => `<button class="thumb${i === 0 ? ' is-on' : ''}" data-img="/${g}"><img src="/${g}" alt="${esc(p.name)} view ${i + 1}" loading="lazy" width="90" height="90"></button>`).join('')}</div>` : ''}
      </div>
      <div class="pdp-info">
        <span class="card-cat">${esc(p.catName)}</span>
        <h1>${esc(p.name)}</h1>
        <div class="pdp-price">${esc(p.price)} <small>/ ${esc(p.unit)}</small></div>
        <p class="pdp-note">Price is indicative. Final price, stock and shipping are confirmed on WhatsApp.</p>
        <div class="pdp-actions">
          <div class="qty">
            <button type="button" data-qty="-1" aria-label="Decrease">−</button>
            <input id="qty" type="number" value="1" min="1" aria-label="Quantity">
            <button type="button" data-qty="1" aria-label="Increase">+</button>
          </div>
          <button class="btn" data-add="${p.id}" data-qty-input="qty">Add to cart</button>
        </div>
        <a class="btn btn-ghost btn-block" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi, I would like to enquire about ${p.name}.`)}" target="_blank" rel="noopener">Ask about this piece</a>
        ${
          specs.length
            ? `<h3 class="pdp-sub">Specifications</h3><table class="specs">${specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`
            : ''
        }
        <ul class="pdp-trust">
          <li>Natural stone — colour and pattern vary piece to piece</li>
          <li>Ships from Khambhat, Gujarat</li>
          <li>Wholesale quantities available</li>
        </ul>
      </div>
    </div>
    ${related.length ? `<section class="section"><div class="section-head"><h2>More in ${esc(p.catName)}</h2></div><div class="product-grid">${related.map(productCard).join('')}</div></section>` : ''}
  </div>
</main>
${footer}`,
    { encoding: 'utf8' }
  );
}

// ---------- simple pages ----------
writeFileSync('dist/shop.html', shop, { encoding: 'utf8' });
writeFileSync('dist/index.html', home, { encoding: 'utf8' });

writeFileSync(
  'dist/about.html',
  `${head(`About — ${SITE.name}`, `Shivam Crystal Agate is a crystal and gemstone wholesaler in Khambhat, Gujarat, established ${SITE.since}.`)}
${header}
<main class="page">
  <div class="wrap narrow">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> About</nav>
    <h1>About Shivam Crystal Agate</h1>
    <p class="lede">Established in ${SITE.since}, we are a proprietorship firm based in ${SITE.city}, ${SITE.region}, dealing in crystal bracelets, tumbled stones, crystal balls, crystal trees, angel sculptures, pendants, towers, bowls and hangings.</p>
    <p>Khambhat has been India's centre for agate and semi-precious stone work for generations. Working here means access to skilled cutters, polishers and carvers — and to stone that is graded and selected at source.</p>
    <h2>What we do</h2>
    <p>We buy natural stone, have it cut and polished, and finish each piece by hand: bracelets strung to size, gemstone trees wired leaf by leaf, spheres polished until they hold the light. Pieces are graded before dispatch and packed for safe transport.</p>
    <h2>Natural stone</h2>
    <p>All our stone is natural and untreated unless a listing says otherwise. Colour, veining and pattern vary from piece to piece — the photograph shows the range, not an exact unit.</p>
    <h2>Business details</h2>
    <table class="specs">
      <tr><th>Nature of business</th><td>Trader — Wholesaler / Distributor</td></tr>
      <tr><th>Legal status</th><td>Proprietorship</td></tr>
      <tr><th>Proprietor</th><td>${esc(SITE.proprietor)}</td></tr>
      <tr><th>Established</th><td>${SITE.since}</td></tr>
      <tr><th>Employees</th><td>Up to 10</td></tr>
      <tr><th>GSTIN</th><td>${SITE.gst}</td></tr>
      <tr><th>Location</th><td>${esc(SITE.city)}, ${esc(SITE.region)} – ${SITE.pincode}</td></tr>
      <tr><th>WhatsApp</th><td><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${SITE.whatsappDisplay}</a></td></tr>
    </table>
  </div>
</main>
${footer}`,
  { encoding: 'utf8' }
);

writeFileSync(
  'dist/shipping.html',
  `${head(`Shipping & returns — ${SITE.name}`, `Shipping, payment and returns for orders placed with Shivam Crystal Agate, Khambhat.`)}
${header}
<main class="page">
  <div class="wrap narrow">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> Shipping &amp; returns</nav>
    <h1>Shipping &amp; returns</h1>
    <h2>Placing an order</h2>
    <p>Add what you want to the cart, then send the cart to us on WhatsApp. We confirm stock, the final price and the shipping charge for your pin code before anything is dispatched.</p>
    <h2>Dispatch</h2>
    <p>Orders are packed in Khambhat and dispatched by courier, usually within 2–4 working days of confirmation. Delivery across India typically takes 3–7 days after dispatch. Wholesale and bulk orders take longer — we will confirm a timeline.</p>
    <h2>Shipping charges</h2>
    <p>Shipping is calculated per order by weight and destination and is confirmed on WhatsApp before dispatch.</p>
    <h2>Returns</h2>
    <p>Because these are natural stone pieces, colour and pattern vary — that is not a defect. If an item arrives damaged, send us photographs on WhatsApp within 48 hours of delivery and we will arrange a replacement or refund. Custom-carved and bulk orders are not returnable.</p>
    <h2>Questions</h2>
    <p>WhatsApp <a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${SITE.whatsappDisplay}</a>.</p>
  </div>
</main>
${footer}`,
  { encoding: 'utf8' }
);

// ---------- data for the browser (cart) ----------
writeFileSync(
  'dist/products.json',
  JSON.stringify(
    products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      url: p.url,
      price: p.price,
      priceValue: p.priceValue,
      unit: p.unit,
      cat: p.cat,
      catName: p.catName,
      image: p.images[0] ? `/${p.images[0]}` : '',
    })),
    null,
    0
  ),
  { encoding: 'utf8' }
);

// ---------- sitemap + robots ----------
const urls = ['/', '/shop.html', '/about.html', '/shipping.html']
  .map((u) => `${SITE.url}${u}`)
  .concat(cats.map((c) => `${SITE.url}/collection/${c.slug}.html`))
  .concat(products.map((p) => `${SITE.url}/${p.url}`));
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`,
  { encoding: 'utf8' }
);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`, { encoding: 'utf8' });

console.log(`Built ${products.length} products, ${cats.length} collections, ${urls.length} URLs into dist/`);
