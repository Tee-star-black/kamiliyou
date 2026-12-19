"""Generate the static KamiliYou pages. Usage: python scripts/build-pages.py [output-directory]."""
from pathlib import Path
from html import escape
import json, sys, re, hashlib
from urllib.parse import urlsplit, urlunsplit

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv)>1 else (ROOT/"dist" if (ROOT/"dist").is_dir() else ROOT)
OUT.mkdir(parents=True,exist_ok=True)
products=[
dict(id="orange",name="Ankara Medallion Dress",category="Dresses",price=350,images=[24,15],description="Rich medallion-print Ankara, a vivid orange collar, sculptural puff sleeves with matching orange cuffs, and a gathered skirt with an asymmetrical side drape."),
dict(id="fuchsia",name="Fuchsia Seshweshwe Tiered Top",category="Tops",images=[13,11],description="A bright fuchsia floral print, tie-shoulder detailing and a two-tiered, softly gathered silhouette."),
dict(id="bonnets",name="Satin Bonnet Collection",category="Bonnets",images=[27,5,12],description="Satin bonnets in lavender, multicolour prints and richly patterned fabrics. Explore the different colour and print inspirations in the gallery."),
dict(id="red-dress",name="Red Mandala Pinafore Dress",category="Dresses",images=[8],description="A rich red mandala print, bow-tie shoulder straps and a full gathered skirt."),
dict(id="ankara-top",name="Gathered Ankara Flowy Top",category="Tops",images=[25,4,0,1],description="Red and black Ankara with gold-toned motifs, a gathered upper bust, tied shoulders and a double-layered hem."),
dict(id="summer",name="Double-Layered Summer Top",category="Tops",images=[26,2,3],description="A black-and-white patterned top with adjustable tie shoulders and two layers of softly gathered fabric."),
dict(id="tiered-red",name="Red Tiered Babydoll Top",category="Tops",images=[14,9],description="A red circular-pattern print with shoulder bows and a gathered babydoll silhouette. The gallery includes a simpler single-layer reference."),
dict(id="sage",name="Sage Pinafore with Side Bows",category="Dresses",images=[10],description="A sage and charcoal pinafore-style dress with contrasting panels, a full skirt and side-tie bows."),
]
# Colourway concepts preserve the same garment cut. Prices and stock for new
# fabrics must be confirmed independently before they are offered for purchase.
colourways={
 "orange": ("Orange Ankara", "#e95b08", "emerald", "Emerald Ankara", "#146347", 16),
 "fuchsia": ("Fuchsia floral", "#bf1d79", "cobalt", "Cobalt floral", "#214ab5", 17),
 "bonnets": ("Mixed prints", "#a88bc8", "emerald", "Emerald satin", "#125b45", 18),
 "red-dress": ("Red mandala", "#ad3537", "sapphire", "Sapphire mandala", "#22468d", 19),
 "ankara-top": ("Red and gold", "#a83a33", "jade", "Jade and gold", "#336e50", 20),
 "summer": ("Black and ivory", "#363638", "navy", "Navy and ivory", "#1c3558", 21),
 "tiered-red": ("Red medallion", "#ba2737", "plum", "Plum medallion", "#633352", 22),
 "sage": ("Sage and charcoal", "#89917d", "terracotta", "Terracotta and charcoal", "#a7503e", 23),
}
colour_descriptions={
 "orange":"Emerald and gold medallion-print Ankara with a matching green collar, puff sleeves, cuffs and an asymmetrical gathered skirt.",
 "fuchsia":"Cobalt blue and golden yellow floral fabric with an elastic gathered bust, tie shoulders and two flowing tiers.",
 "bonnets":"Deep emerald satin with a softly gathered elastic edge, illustrated as an alternate finish for the bonnet collection.",
 "red-dress":"Sapphire blue mandala-print fabric with bow-tie shoulder straps and a full gathered skirt.",
 "ankara-top":"Jade, black and warm gold Ankara with a gathered bust, tied shoulders and a double-layered hem.",
 "summer":"Navy and ivory patterned fabric with adjustable tie shoulders and two softly gathered layers.",
 "tiered-red":"Rich plum circular medallions with shoulder bows, a gathered bust and two flowing tiers.",
 "sage":"Warm terracotta and charcoal contrasting panels, a full skirt and side-tie bows.",
}
for product in products:
    original,swatch,key,name,alt_swatch,n=colourways[product["id"]]
    product["variants"]=[dict(id="original",name=original,swatch=swatch,images=product["images"],description=product["description"],**({"price":product["price"]} if "price" in product else {})),dict(id=key,name=name,swatch=alt_swatch,images=[n],description=colour_descriptions[product["id"]],concept=True)]
    product["slug"]=re.sub(r"[^a-z0-9]+","-",product["name"].lower()).strip("-")
product_routes={f"product-{p['id']}.html":f"/products/{p['slug']}/" for p in products}
def route(filename):
    if filename=="index.html": return "/"
    if filename in product_routes: return product_routes[filename]
    return "/"+filename.removesuffix(".html")+"/"
def site_href(value):
    parts=urlsplit(value)
    if parts.scheme or parts.netloc or not parts.path: return value
    if parts.path.endswith(".html"):
        return urlunsplit(("", "", route(parts.path),parts.query,parts.fragment))
    if not parts.path.startswith("/"):return "/"+value
    return value

WIDTHS={0:1254,1:1312,2:1122,3:1123,4:1254,5:1254,8:1122,9:1086,10:1000,11:1288,12:1230,13:1254,14:1122,15:1052,**{n:1024 for n in range(16,28)}}
(OUT/"catalog.js").write_text("// Edit product descriptions and confirmed prices in scripts/build-pages.py, then regenerate.\nwindow.CATALOG = "+json.dumps(products,ensure_ascii=False,indent=2)+";\nwindow.IMAGE_WIDTHS = "+json.dumps(WIDTHS)+";\n")
icons={
"menu":'<path d="M3 7h18M3 12h18M3 17h18"/>',
"search":'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
"heart":'<path d="M20.8 8.4c0 4.4-8.8 9.7-8.8 9.7S3.2 12.8 3.2 8.4a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/>',
"bag":'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
"close":'<path d="m6 6 12 12M18 6 6 18"/>',
}
def icon(n):return f'<svg viewBox="0 0 24 24" aria-hidden="true">{icons[n]}</svg>'
def image(n,alt,size="md",loading="lazy",sizes="(max-width: 700px) 94vw, 40vw"):
    prefix=f"assets/look-{n:02d}"
    return f'<img src="{prefix}-{size}.webp" srcset="{prefix}-sm.webp 480w, {prefix}-md.webp 850w, {prefix}.webp {WIDTHS[n]}w" sizes="{sizes}" alt="{escape(alt)}" loading="{loading}" decoding="async"{" fetchpriority=\"high\"" if loading=="eager" else ""}>'
def editorial_image(name,alt,loading="lazy",sizes="(max-width: 700px) 100vw, 55vw"):
    prefix=f"assets/editorial-{name}"
    return f'<img src="{prefix}-md.webp" srcset="{prefix}-sm.webp 560w, {prefix}-md.webp 960w, {prefix}.webp 1440w" sizes="{sizes}" alt="{escape(alt)}" loading="{loading}" decoding="async"{" fetchpriority=\"high\"" if loading=="eager" else ""}>'
def navlink(path,label,active):return f'<a href="{path}"{" aria-current=\"page\"" if active==path else ""}>{label}</a>'
links=[("shop.html","Shop all"),("dresses.html","Dresses"),("tops.html","Tops"),("bonnets.html","Bonnets")]
# Render the collection into the HTML itself. JavaScript progressively enhances
# these same cards, so browsing remains possible before scripts load.
def card(p):
    href=route(f"product-{p['id']}.html")
    name=escape(p["name"])
    price=f"R{p['price']:.2f}" if "price" in p else "Price on request"
    colours="".join(f'<a class="card-swatch" href="{href}{("?colour="+v["id"]) if v["id"]!="original" else ""}" aria-label="View {escape(v["name"])} — {name}" title="{escape(v["name"])}"><span class="colour-swatch" style="--swatch:{v["swatch"]}"></span></a>' for v in p["variants"])
    photo=image(p["images"][0],p["name"],size="sm",sizes="(max-width: 740px) 47vw, (max-width: 1050px) 31vw, 24vw")
    return f'<article class="product"><div class="product-media"><a class="product-image {("bonnet" if p["category"]=="Bonnets" else "")}" href="{href}">{photo}</a><button hidden class="favorite" type="button" data-save="{p["id"]}" aria-label="Save {name}" aria-pressed="false">{icon("heart")}</button></div><div class="product-caption"><span class="category-tag">{p["category"]}</span><a class="product-name" href="{href}">{name}</a><p class="price {("unpriced" if "price" not in p else "")}">{price}</p><div class="card-colours" aria-label="Colour options">{colours}<span>{len(p["variants"])} colours</span></div><a class="card-cta" href="{href}" aria-label="Choose options for {name}">Choose options</a></div></article>'
def cards(items):
    return "".join(card(p) for p in items)
def related(p):
    others=[x for x in products if x!=p]
    return sorted(others,key=lambda x:x["category"]!=p["category"])[:4]

def shell(filename,title,description,body,page,product="",active=""):
    nav="".join(navlink(path,label,active) for path,label in links)
    desktop_nav="".join(navlink(path,label,active or filename) for path,label in [("index.html","Home"),*links,("about.html","About")])
    mobile_nav="".join(navlink(path,label,active or filename) for path,label in [("index.html","Home"),*links,("about.html","About"),("wishlist.html","Wishlist"),("cart.html","Shopping bag"),("help.html","Shopping help"),("delivery.html","Delivery &amp; returns")])
    meta=escape(description,quote=True)
    asset_version=lambda name:hashlib.sha256((OUT/name).read_bytes()).hexdigest()[:12]
    home_assets=(f'<link rel="stylesheet" href="editorial-home.css?v={asset_version("editorial-home.css")}"><script src="editorial-home.js?v={asset_version("editorial-home.js")}" defer></script>' if page=="home" else "")
    share_image=f"assets/look-{next(p for p in products if p['id']==product)['images'][0]:02d}-md.webp" if product else {"dresses.html":"assets/editorial-dresses.webp","tops.html":"assets/editorial-tops.webp","bonnets.html":"assets/editorial-beauty.webp"}.get(filename,"assets/editorial-campaign.webp")
    robots='<meta name="robots" content="noindex,follow">' if page in ("search","wishlist","cart","order") else ""
    main=f'''<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>{escape(title)} | KamiliYou</title><meta name="description" content="{meta}">
<link rel="canonical" href="https://kamiliyou.co.za{route(filename)}">
<meta property="og:title" content="{escape(title,quote=True)} | KamiliYou"><meta property="og:description" content="{meta}"><meta property="og:type" content="website"><meta property="og:url" content="https://kamiliyou.co.za{route(filename)}"><meta property="og:image" content="https://kamiliyou.co.za/{share_image}"><meta name="twitter:card" content="summary_large_image">{robots}
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="preload" href="assets/fonts/inter-regular.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="style.css?v={asset_version('style.css')}"><link rel="stylesheet" href="motion.css?v={asset_version('motion.css')}">
<script src="catalog.js?v={asset_version('catalog.js')}" defer></script><script src="app.js?v={asset_version('app.js')}" defer></script><script src="motion.js?v={asset_version('motion.js')}" defer></script>
{home_assets}
</head>
<body data-page="{page}" data-product="{product}">
<a class="skip" href="#main">Skip to content</a>
<div class="service-bar"><div class="wrapper"><span>Traditional fashion &amp; satin essentials</span><a href="help.html">How to order</a></div></div>
<header class="site-header">
<div class="wrapper nav-inner">
<button class="icon-button menu-toggle" data-menu aria-label="Open menu" aria-haspopup="dialog">{icon("menu")}</button>
<a class="wordmark" href="index.html" aria-label="KamiliYou home">KamiliYou<span>.</span></a>
<nav class="desktop-nav" aria-label="Main navigation">{desktop_nav}</nav>
<div class="header-actions">
<a class="icon-button search-action" href="search.html" aria-label="Search catalogue">{icon("search")}</a>
<a class="icon-button wishlist-action" href="wishlist.html" aria-label="Wishlist">{icon("heart")}<span class="counter" data-wishlist-count hidden>0</span></a>
<a class="icon-button bag-action" href="cart.html" aria-label="Shopping bag">{icon("bag")}<span class="counter" data-cart-count>0</span></a>
</div>
</div>
</header>
<main id="main">{body}</main>
<footer class="site-footer"><div class="wrapper footer-grid">
<div class="footer-brand"><a class="wordmark" href="index.html">KamiliYou<span>.</span></a><p>Fashion rooted in expression. Beauty in the everyday.</p><a class="footer-shop" href="shop.html">Explore the boutique</a></div>
<div class="footer-links"><h3>Shop</h3>{nav}</div>
<div class="footer-links"><h3>Information</h3><a href="about.html">About KamiliYou</a><a href="help.html">Shopping &amp; sizing</a><a href="delivery.html">Delivery &amp; returns</a></div>
<div class="footer-links"><h3>Your shopping</h3><a href="cart.html">Shopping bag</a><a href="wishlist.html">Wishlist</a><a href="order.html">Order enquiry</a></div>
</div><div class="wrapper footer-bottom"><span>© <span data-year>2026</span> KamiliYou</span><span>South Africa · ZAR</span></div></footer>
<dialog class="menu-dialog" id="menu"><div class="drawer-head"><a class="wordmark" href="index.html">KamiliYou<span>.</span></a><button class="icon-button" data-close aria-label="Close menu">{icon("close")}</button></div><nav aria-label="Mobile navigation">{mobile_nav}</nav></dialog>
<dialog class="bag-dialog" id="bagDialog" aria-labelledby="bagDialogTitle"><div class="bag-dialog-head"><h2 id="bagDialogTitle">Added to your bag</h2><button class="icon-button" data-close aria-label="Close bag preview">{icon("close")}</button></div><div id="bagPreview" class="bag-preview"></div><div class="bag-dialog-actions"><a class="primary" href="cart.html">View shopping bag</a><button class="secondary" type="button" data-close>Continue shopping</button></div></dialog>
<div class="toast" role="status" aria-live="polite" hidden><span data-toast-text></span><a href="cart.html" data-toast-cart hidden>View bag</a></div>
</body></html>'''
    # Root-relative routes and assets are deliberate: no nested page can resolve
    # a navigation link relative to its current directory.
    main=re.sub(r'href="([^"]+)"',lambda match:'href="'+site_href(match.group(1))+'"',main)
    main=re.sub(r'src="([^"]+)"',lambda match:'src="'+site_href(match.group(1))+'"',main)
    main=re.sub(r'srcset="([^"]+)"',lambda match:'srcset="'+re.sub(r'(?<!/)assets/','/assets/',match.group(1))+'"',main)
    (OUT/filename).write_text(main)
    if filename!="index.html":
        destination=OUT/route(filename).strip("/")
        destination.mkdir(parents=True,exist_ok=True)
        (destination/"index.html").write_text(main)
def breadcrumb(last,category=None):
    return f'<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span>{f"<a href=\"{category.lower()}.html\">{category}</a><span>/</span>" if category else ""}<span aria-current="page">{escape(last)}</span></nav>'
def pagehead(title,sub):
    return f'<div class="wrapper page-heading">{breadcrumb(title)}<h1>{title}</h1><p>{sub}</p></div>'
arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M7 5h12v12"/></svg>'
home=f'''
<section class="campaign-stage" aria-label="KamiliYou campaign">
  <div class="campaign-sticky">
    <div class="campaign-textile" aria-hidden="true"></div>
    <div class="campaign-word" aria-hidden="true">KamiliYou.</div>
    <a class="campaign-photo" href="product-orange.html" aria-label="Discover the Ankara Medallion Dress">{editorial_image("campaign","Two women in emerald and orange Ankara Medallion dresses",loading="eager",sizes="(max-width:740px) 100vw, 70vw")}</a>
    <div class="campaign-caption">
      <h1>Wear your<br> colours.</h1>
      <p>Expressive Ankara, traditional-inspired silhouettes and satin essentials.</p>
      <a class="editorial-link" href="shop.html">Shop the collection {arrow}</a>
    </div>
    <a class="campaign-note" href="product-orange.html">The Ankara Medallion Dress {arrow}</a>
    <a class="campaign-scroll" href="#collections">Scroll to explore <span aria-hidden="true"></span></a>
  </div>
</section>
<section class="home-collection" id="collections">
  <div class="wrapper">
    <div class="home-heading"><h2>Find your style.</h2><a class="text-link" href="shop.html">Shop all collections</a></div>
    <div class="collection-spread">
      <a class="collection-tile" href="dresses.html"><div class="collection-image-wrap">{editorial_image("dresses","Emerald Ankara Medallion Dress",sizes="(max-width:740px) 93vw, 44vw")}</div><div class="collection-tile-label"><h3>Dresses</h3>{arrow}</div></a>
      <a class="collection-tile" href="tops.html"><div class="collection-image-wrap">{editorial_image("tops","Cobalt and gold tiered top",sizes="(max-width:740px) 45vw, 29vw")}</div><div class="collection-tile-label"><h3>Tops</h3>{arrow}</div></a>
      <a class="collection-tile" href="bonnets.html"><div class="collection-image-wrap">{editorial_image("beauty","Emerald satin bonnet",sizes="(max-width:740px) 45vw, 29vw")}</div><div class="collection-tile-label"><h3>Bonnets</h3>{arrow}</div></a>
    </div>
  </div>
</section>
<section class="home-shop">
  <div class="wrapper">
    <div class="home-heading"><h2>The boutique edit.</h2><a class="text-link" href="shop.html">View all pieces</a></div>
    <div class="products" id="featured">{cards(products[:4])}</div>
  </div>
</section>
<section class="satin-story">
  <a class="satin-image" href="bonnets.html">{editorial_image("beauty","Emerald satin bonnet with champagne lining",sizes="(max-width:740px) 100vw, 50vw")}</a>
  <div class="satin-copy"><h2>Beauty in the<br> everyday.</h2><p>Richly coloured satin bonnets, a little luxury for your everyday beauty routine.</p><a class="editorial-link" href="bonnets.html">Explore satin bonnets {arrow}</a></div>
</section>
<section class="wrapper home-order"><div><h2>Make it yours.</h2><p>Choose your colour and size, add your favourites to your bag, and prepare an order enquiry when you're ready.</p></div><a class="editorial-link" href="help.html">How to order {arrow}</a></section>
'''
shell("index.html","Traditional Fashion & Satin Bonnets","Explore KamiliYou's collection of expressive traditional fashion and satin bonnets.",home,"home")
for cat in ["All","Dresses","Tops","Bonnets","Search"]:
    title="Shop all" if cat=="All" else cat
    filename="shop.html" if cat=="All" else f"{cat.lower()}.html"
    desc={"All":"Explore the complete collection.","Dresses":"Statement prints, gathered silhouettes and beautiful details.","Tops":"Playful prints and versatile, flowing silhouettes.","Bonnets":"Colourful satin essentials for your everyday routine.","Search":"Search the collection by product, print or category."}[cat]
    category_media={"Dresses":editorial_image("dresses","Emerald Ankara dress",sizes="250px"),"Tops":editorial_image("tops","Cobalt floral top",sizes="250px"),"Bonnets":editorial_image("beauty","Emerald satin bonnet",sizes="250px")}
    heading=pagehead(title,desc) if cat in ("All","Search") else f'<div class="wrapper collection-heading">{breadcrumb(title)}<div class="collection-title"><h1>{title}</h1><p>{desc}</p><a class="text-link" href="shop.html">View entire collection</a></div><div class="collection-image">{category_media[cat]}</div></div>'
    collection=[p for p in products if cat in ("All","Search") or p["category"]==cat]
    body=heading+f'''
<section class="wrapper shop-section" data-category="{'All' if cat=='Search' else cat}">
<div class="toolbar"><nav class="filters" aria-label="Product categories">{''.join(navlink(p,l,filename) for p,l in links)}</nav><label class="search-box" data-shop-control hidden>{icon("search")}<input id="search" type="search" placeholder="Search styles and colours" aria-label="Search products" maxlength="100"></label></div>
<div class="results-line"><span id="resultCount" aria-live="polite">{len(collection)} products</span><div class="shop-controls" data-shop-control hidden><label>Price <select id="priceFilter" aria-label="Filter by price"><option value="all">All prices</option><option value="priced">Confirmed price</option><option value="request">On request</option></select></label><label>Sort by <select id="sort" aria-label="Sort products"><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label><button class="text-link" id="resetFilters" type="button" hidden>Clear filters</button></div></div>
<div class="products" id="products">{cards(collection)}</div>
<div class="empty" id="empty" hidden><h2>No products found</h2><p>Try another search or explore the full collection.</p><button class="secondary" type="button" id="clearEmpty">Clear search and filters</button><a class="text-link" href="shop.html">Browse all categories</a></div>
</section>'''
    shell(filename,title,desc,body,"search" if cat=="Search" else "shop",active=filename)
for p in products:
    title=p["name"]
    price="R"+str(p["price"]) if "price" in p else "Price on request"
    body=f'''<section class="wrapper product-page">{breadcrumb(title,p["category"])}
<div class="product-detail"><div class="gallery"><div class="gallery-main" id="galleryWrap">{image(p["images"][0],title,loading="eager",sizes="(max-width:700px) 95vw, 50vw")}<button class="zoom-button" id="zoom" aria-label="Zoom product photo" aria-pressed="false">Zoom +</button></div>
<div class="thumbnails" id="thumbs">{''.join(f'<button class="thumb" data-image="{n}" aria-label="Product image {i+1}" aria-pressed="{str(i==0).lower()}"><img src="assets/look-{n:02d}-sm.webp" alt="" loading="lazy"></button>' for i,n in enumerate(p["images"])) if len(p["images"])>1 else ""}</div></div>
<div class="product-info"><a class="category-tag" href="{p["category"].lower()}.html">{p["category"]}</a><h1>{escape(title)}</h1><p class="product-price" id="productPrice" aria-live="polite">{price}</p><p class="description" id="productDescription">{escape(p["description"])}</p>
<noscript><p class="form-note">Enable JavaScript to choose preferences and prepare an order enquiry.</p></noscript><form id="productForm">
<fieldset class="colour-selector"><legend>Colour <span id="selectedColour">{escape(p["variants"][0]["name"])}</span></legend><div id="colours" class="colour-options">{''.join(f'<button class="colour-option" type="button" data-variant="{v["id"]}" aria-pressed="{str(i==0).lower()}" aria-label="{escape(v["name"])}"><span class="colour-swatch" style="--swatch:{v["swatch"]}"></span><span>{escape(v["name"])}</span></button>' for i,v in enumerate(p["variants"]))}</div><p class="colour-note" id="colourNote">Alternate colourways are design previews; fabric and availability are confirmed on enquiry.</p></fieldset>
<div id="options"></div>
<div class="quantity-field"><label class="field-label" for="quantity">Quantity</label><div class="stepper"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><input type="number" id="quantity" name="quantity" min="1" max="99" value="1" required aria-label="Quantity"><button type="button" data-qty="1" aria-label="Increase quantity">+</button></div></div>
<div class="product-actions"><button class="primary" type="submit" disabled id="addToBag">Add to bag</button><button class="secondary save-product" type="button" data-save="{p["id"]}" aria-pressed="false">{icon("heart")} <span>Save to wishlist</span></button></div>
</form>
<p class="availability-note">Order by enquiry. We will confirm your chosen size, colour, price and availability before you order.</p>
<details class="product-accordion"><summary>Product details</summary><p><span id="productDetailsDescription">{escape(p["description"])}</span> Product photographs illustrate the design; confirm fabric and finish when enquiring.</p></details>
<details class="product-accordion"><summary>Delivery &amp; returns</summary><p>Delivery options, costs, lead times and returns terms will be confirmed with you before an order is agreed. <a href="delivery.html">Read shopping help</a>.</p></details>
</div></div></section>
<section class="wrapper section related"><div class="section-heading"><h2>You may also like</h2><a class="text-link" href="shop.html">Shop all</a></div><div class="products" id="related">{cards(related(p))}</div></section>'''
    shell(f'product-{p["id"]}.html',title,p["description"],body,"product",p["id"],f'{p["category"].lower()}.html')
shell("wishlist.html","Wishlist","Save your favourite KamiliYou designs.",pagehead("Wishlist","Your saved favourites, ready whenever you are.")+'''<section class="wrapper section"><div class="products" id="wishlist"></div><div class="empty" id="wishlistEmpty" hidden><h2>Your wishlist is empty</h2><p>Save the designs you love by selecting the heart.</p><a href="shop.html" class="primary">Explore the collection</a></div></section>''',"wishlist")
shell("cart.html","Shopping bag","Review the pieces you want to order.",pagehead("Shopping bag","Review your selections before preparing an order enquiry.")+'''<section class="wrapper cart-section"><div id="cartContent" class="commerce-grid"><div><div class="cart-table-header"><span>Product</span><span>Quantity</span><span>Subtotal</span></div><div id="cartItems"></div><a class="text-link continue" href="shop.html">Continue shopping</a></div><aside class="summary" id="cartSummary"></aside></div><div class="empty" id="cartEmpty" hidden><h2>Your bag is empty</h2><p>Discover traditional fashion and satin essentials in the collection.</p><a class="primary" href="shop.html">Start shopping</a></div></section>''',"cart")
shell("order.html","Order enquiry","Prepare an order enquiry for KamiliYou. No payment is processed.",pagehead("Order enquiry","Confirm your selections and prepare a request. This is not a confirmed order.")+'''<section class="wrapper order-section"><div id="orderContent" class="commerce-grid"><div class="order-form"><h2>Your details</h2><form id="orderForm"><label for="customerName">Name <span>(optional)</span></label><input id="customerName" name="name" autocomplete="given-name" placeholder="Your name" maxlength="100"><label for="deliveryArea">Town / suburb <span>(optional)</span></label><input id="deliveryArea" name="area" autocomplete="address-level2" placeholder="Where would you like delivery?" maxlength="120"><label for="notes">Additional requests <span>(optional)</span></label><textarea id="notes" rows="4" maxlength="500" placeholder="Colour, fabric, sizing or delivery questions"></textarea><p class="form-note">Details are used only to prepare this enquiry on your device. No payment or order is submitted automatically.</p><button class="primary" type="submit">Prepare order enquiry</button></form><div id="enquiryResult" class="enquiry-result" hidden><h2>Review your enquiry</h2><p id="enquiryHint">Copy or download your request. It has not been sent to KamiliYou.</p><textarea id="enquiryText" readonly aria-label="Prepared enquiry" rows="11"></textarea><div class="enquiry-actions"><button class="primary" id="copyOrder">Copy enquiry</button><button class="secondary" id="downloadOrder">Download enquiry</button><a class="secondary" id="whatsappOrder" target="_blank" rel="noopener noreferrer" hidden>Open WhatsApp</a></div><p class="form-note" id="enquiryStatus" role="status"></p></div></div><aside class="summary" id="orderSummary"></aside></div><div class="empty" id="orderEmpty" hidden><h2>Nothing in your bag yet</h2><p>Add a product before preparing an enquiry.</p><a class="primary" href="shop.html">Browse products</a></div></section>''',"order")
shell("about.html","About us","Discover KamiliYou traditional-inspired fashion and satin essentials.",f'''<section class="wrapper info-page">{breadcrumb("About")}<div class="about-layout"><div><h1>Style with<br>individuality.</h1><p>KamiliYou is a collection of traditional-inspired fashion and satin essentials. The pieces bring expressive colour, familiar prints and beautiful silhouettes together for occasions and everyday wear.</p><p>Explore our Ankara dresses, Seshweshwe-inspired tops and satin bonnet designs, and choose the pieces that feel like you.</p><a class="primary" href="shop.html">Explore the collection</a></div>{editorial_image("campaign","KamiliYou Ankara dress collection",loading="eager",sizes="(max-width:740px) 90vw, 50vw")}</div></section>''',"about")
shell("help.html","Shopping help","Find out how to prepare an order enquiry, request sizing and confirm delivery.",pagehead("Shopping help","Everything you need to browse and enquire about your order.")+'''<section class="wrapper info-page faq"><h2>Ordering</h2><details open><summary>How do I order?</summary><p>Browse products, select your preferred size or design, and add your selections to your bag. Review your bag and prepare an order enquiry to copy or download. An enquiry is not an accepted order, and the website does not collect payments.</p></details><details><summary>Why do some pieces say “Price on request”?</summary><p>A confirmed price is not yet available for every design. Items without a price can still be added to your bag, and their price will need to be agreed before ordering.</p></details><details><summary>How do I choose my size?</summary><p>Select a preferred size on the product page or add a note to your enquiry. Sizes, measurements and availability must be confirmed before placing your order.</p></details><h2>Delivery &amp; returns</h2><p>Confirm delivery costs and returns terms before ordering.</p><a class="text-link" href="delivery.html">View delivery &amp; returns</a><h2>Need to prepare an enquiry?</h2><p>Add the products you are interested in to your shopping bag and prepare a single request.</p><a class="primary" href="shop.html">Shop the collection</a></section>''',"help")

shell("delivery.html","Delivery & returns","Find out how delivery and returns terms are confirmed.",pagehead("Delivery &amp; returns","Confirm the delivery and return arrangements before agreeing to an order.")+'''<section class="wrapper info-page faq"><h2>Delivery</h2><details><summary>How much does delivery cost?</summary><p>Delivery methods, areas, fees and estimated timing have not yet been published. Include your town or suburb in your enquiry so the options can be confirmed before you agree to an order.</p></details><h2>Returns</h2><details><summary>What is the returns policy?</summary><p>KamiliYou's specific returns and exchanges terms have not yet been supplied. Confirm the applicable terms before ordering.</p></details><p>For questions about sizing and ordering, see <a class="text-link" href="help.html">Shopping help</a>.</p><a class="primary" href="shop.html">Continue shopping</a></section>''',"delivery")

# The old .html addresses remain compatible; the actual navigation uses
# index.html in each directory and the canonical URL is always the clean route.
indexable=["index.html","shop.html","dresses.html","tops.html","bonnets.html","about.html","help.html","delivery.html"]+[f"product-{p['id']}.html" for p in products]
(OUT/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>https://kamiliyou.co.za{route(name)}</loc></url>\n' for name in indexable)+'</urlset>\n')
(OUT/"robots.txt").write_text("User-agent: *\nSitemap: https://kamiliyou.co.za/sitemap.xml\n")

