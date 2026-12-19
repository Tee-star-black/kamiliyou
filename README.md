# KamiliYou — storefront

Multi-page, responsive fashion and beauty boutique storefront for `kamiliyou.co.za`.
Pure HTML, CSS and JavaScript, with no package dependencies or payment processing.

## Start locally

```sh
python -m http.server 8000
```

Open http://localhost:8000. In the Sites development checkout, serve `dist/` instead.

## Pages and navigation

The storefront uses actual HTML documents at clean, root-relative URLs: `/`,
`/shop/`, `/dresses/`, `/tops/`, `/bonnets/`, `/about/`, `/search/`,
`/wishlist/`, `/cart/`, `/order/`, `/help/` and `/delivery/`. Each product has
its own directory under `/products/<product-slug>/`. Legacy flat HTML pages
remain compatible. All navigation links load documents, not homepage sections.
Deploy at the domain root with index.html enabled for directory URLs.

- Homepage, shop all, dresses, tops and bonnets
- Eight individually addressable product detail pages
- Wishlist and shopping bag
- Order enquiry with a copyable/downloadable summary
- About, dedicated search, shopping help and delivery & returns

Product pages support gallery selection, image zoom, preferred size or print,
quantity, wishlist, and add to bag. Each of the eight designs has an original
colourway and an alternate concept render. Swatches on cards link directly to
the selected colour; the gallery, price, cart and enquiry stay in sync. Cart quantities and wishlist are stored
locally in the browser. Distinct colours and sizes remain separate cart lines. Existing cart entries
are migrated to the original colourway. The cart separates confirmed prices from items priced on request.
No orders are transmitted automatically, and customers are not charged.

## Update and deploy

- `scripts/build-pages.py`: shared page templates, product catalogue, confirmed prices, metadata, sitemap
- `catalog.js`: generated product data
- `app.js`: storefront behaviour
- `style.css`: responsive styles and motion
- `assets/`: original and responsive WebP product images, icons and fonts

Regenerate the static HTML and catalogue after editing product data or page templates:

```sh
python scripts/build-pages.py .
node --check app.js
python scripts/check-site.py .
node scripts/test-storefront.mjs .
```

In the managed Sites checkout, omit the output argument to regenerate `dist/`.

Deploy the repository root (including all HTML files, scripts, CSS, and assets)
to a static host or the domain document root. No build is necessary to serve
the committed files.

## Business configuration still required

The original orange Ankara Medallion Dress is priced at R350. Generated
alternate colourways are visual concepts, with fabric, price and availability
to be confirmed. Other item prices and actual
size/print availability have not been supplied. Confirm the business's delivery
and returns terms before accepting orders. Size/print selections are requests,
not live inventory. Set the verified international business WhatsApp number
(digits only) in `app.js` as `orderWhatsApp` to enable the optional WhatsApp
enquiry link. Until then, customers can copy or download the enquiry locally.
No payment gateway, server-side order recording, stock management or customer
accounts are included.

The domain is prepared in page metadata and the sitemap, but hosting and DNS
must be connected separately.

Inter font files are distributed under the SIL Open Font License in
`assets/fonts/OFL.txt`.


## Boutique design

Editorial fashion and beauty photography is served as responsive WebP assets,
with a burgundy-and-white visual system, locally hosted sans-serif fonts and
system serif display headings. Product cards use direct colour links and a
permanent Choose options action. Original garment references remain in galleries.

## Motion

The storefront uses a separate motion.css/motion.js progressive enhancement:
compositor-only, scroll-linked campaign expansion and layered wordmark movement,
plus restrained shopping confirmation feedback. The homepage layout is maintained
in the page generator and editorial-home.css/editorial-home.js.
The browser's reduced-motion preference disables animation and parallax.
Pointer effects are limited to precise hover devices; shopping and navigation
remain functional without animation or JavaScript enhancement (core cart still
requires app.js).


## Catalogue discovery

Homepage, collection and related-product grids are pre-rendered in HTML. The
search and price controls progressively enhance these cards when JavaScript
loads. Search accepts multiple words, including colourway names and garment
details, and displays the matching colourway, with concept renders clearly
labelled and priced on request. A confirmed-price filter never treats concept
renders as priced stock. Search, price and sort selections are retained in
the URL so a filtered collection can be refreshed or shared.

After adding a selection, the product page shows an accessible bag preview
with the chosen colour, preference, quantity and known price; the customer
can continue browsing or review the full bag. This does not place an order or
charge a customer. Product-specific social images and canonical URLs are
generated from the same catalogue.
