"""Check every generated HTML page and its internal links/assets."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else "dist").resolve()
errors=[]
class Parser(HTMLParser):
 def __init__(self,p):super().__init__();self.p=p
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  for key in ('src','href','srcset'):
   if key not in attrs:continue
   values=[attrs[key]] if key!='srcset' else [v.strip().split()[0] for v in attrs[key].split(',')]
   for v in values:
    parts=urlsplit(v)
    if parts.scheme or parts.netloc or not parts.path:continue
    dest=(self.p.parent/unquote(parts.path)).resolve()
    if not dest.is_file():errors.append(f"{self.p.name}: missing {v}")
pages=sorted(root.glob('*.html'))
for p in pages:Parser(p).feed(p.read_text())
if len(pages)!=18:errors.append(f"Expected 18 storefront pages, got {len(pages)}")
if errors:print("\n".join(errors));raise SystemExit(1)
print(f"Verified {len(pages)} HTML pages and all static internal links/assets.")
