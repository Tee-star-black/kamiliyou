"""Verify every physical storefront page, clean route, nav destination and asset."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import sys,json,re
root=Path(sys.argv[1] if len(sys.argv)>1 else "dist").resolve()
errors=[]
expected_nav=["/","/shop/","/dresses/","/tops/","/bonnets/","/about/"]
expected_actions=["/search/","/wishlist/","/cart/"]
pages=sorted(p for p in root.rglob("*.html") if ".git" not in p.parts)
canonical=sorted(p for p in pages if p.name=="index.html")
class Parser(HTMLParser):
 def __init__(self,p):super().__init__();self.p=p;self.nav=None;self.main_links=[];self.mobile_links=[];self.actions=[];self.title=False;self.page_title=""
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if tag=="title":self.title=True
  if tag=="nav":self.nav=attrs.get("aria-label")
  if tag=="a":
   link=attrs.get("href","")
   if self.nav=="Main navigation":self.main_links.append(link)
   if self.nav=="Mobile navigation":self.mobile_links.append(link)
   if any(c in attrs.get("class","").split() for c in ("search-action","wishlist-action","bag-action")):self.actions.append(link)
  for key in ("src","href","srcset"):
   if key not in attrs:continue
   values=[attrs[key]] if key!="srcset" else [v.strip().split()[0] for v in attrs[key].split(",")]
   for v in values:
    parts=urlsplit(v)
    if parts.scheme or parts.netloc or not parts.path:continue
    if not parts.path.startswith("/"):errors.append(f"{self.p.relative_to(root)}: relative URL {v}")
    dest=(root/unquote(parts.path.lstrip("/"))).resolve()
    if dest.is_dir():dest=dest/"index.html"
    if not dest.is_file():errors.append(f"{self.p.relative_to(root)}: missing {v}")
 def handle_endtag(self,tag):
  if tag=="nav":self.nav=None
  if tag=="title":self.title=False
 def handle_data(self,data):
  if self.title:self.page_title+=data
titles=set()
for p in pages:
 parser=Parser(p);parser.feed(p.read_text())
 if parser.main_links!=expected_nav:errors.append(f"{p.relative_to(root)}: desktop navbar mismatch {parser.main_links}")
 if not all(link in parser.mobile_links for link in expected_nav+["/wishlist/","/cart/","/help/","/delivery/"]):errors.append(f"{p.relative_to(root)}: incomplete mobile navbar")
 if any("#" in href for href in parser.main_links+parser.mobile_links+parser.actions):errors.append(f"{p.relative_to(root)}: fragment in navbar")
 if parser.actions!=expected_actions:errors.append(f"{p.relative_to(root)}: header actions mismatch")
 if p.name=="index.html":
  if parser.page_title in titles:errors.append(f"{p.relative_to(root)}: duplicate page title {parser.page_title}")
  titles.add(parser.page_title)
if len(canonical)!=20:errors.append(f"Expected 20 clean storefront routes, got {len(canonical)}")
catalog=(root/"catalog.js").read_text()
products=json.loads(re.search(r"window\.CATALOG = (.*?);\nwindow\.IMAGE_WIDTHS",catalog,re.S).group(1))
widths=json.loads(re.search(r"window\.IMAGE_WIDTHS = (.*?);",catalog).group(1))
for page,expected in [("index.html",4),("shop/index.html",8),("dresses/index.html",3),("tops/index.html",4),("bonnets/index.html",1),("search/index.html",8)]:
 content=(root/page).read_text()
 if content.count('<article class="product">')!=expected:errors.append(f"{page}: missing pre-rendered product cards")
 if '<meta property="og:image"' not in content:errors.append(f"{page}: missing social preview")
for p in products:
 product_path=root/"products"/p["slug"]/"index.html"
 if not product_path.is_file():errors.append(f"Missing product route: {p['slug']}")
 content=product_path.read_text() if product_path.is_file() else ""
 if '<article class="product">' not in content:errors.append(f"Missing pre-rendered related designs: {p['id']}")
 if f'/assets/look-{p["images"][0]:02d}-md.webp' not in content:errors.append(f"Missing product image: {p['id']}")
 if len(p["variants"])<2:errors.append(f"Missing colourway: {p['id']}")
 if p["variants"][0]["id"]!="original":errors.append(f"No original colourway: {p['id']}")
 if len(set(v["id"] for v in p["variants"]))!=len(p["variants"]):errors.append(f"Duplicate variant: {p['id']}")
 for v in p["variants"]:
  if f'data-variant="{v["id"]}"' not in content:errors.append(f"Missing colour selector: {p['id']} / {v['id']}")
  if v.get("concept") and "price" in v:errors.append(f"Unconfirmed price assigned to concept: {p['id']} / {v['id']}")
  for n in v["images"]:
   if str(n) not in widths:errors.append(f"Missing responsive width: {n}")
   for suffix in ("","-sm","-md"):
    if not (root/"assets"/f"look-{n:02d}{suffix}.webp").is_file():errors.append(f"Missing image: look-{n:02d}{suffix}.webp")
if errors:print("\n".join(errors));raise SystemExit(1)
print(f"Verified {len(canonical)} separate clean pages, {len(pages)} compatible HTML documents, and every desktop/mobile navbar destination.")

print(f"Verified {len(products)} products, {sum(len(p['variants']) for p in products)} selectable colourways and all responsive variant image assets.")
