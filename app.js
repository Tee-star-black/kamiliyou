'use strict';
const products=window.CATALOG||[];
// Set only after the business number is confirmed (international digits, no +).
const orderWhatsApp='';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const find=id=>products.find(p=>p.id===id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageWidths={0:1254,1:1312,2:1122,3:1123,4:1254,5:1254,8:1122,9:1086,10:1000,11:1288,12:1230,13:1254,14:1122,15:1052};
const asset=(n,size='')=>'/assets/look-'+String(n).padStart(2,'0')+(size?'-'+size:'')+'.webp';
const url=p=>'/products/'+p.slug+'/';
const money=n=>'R'+Number(n).toLocaleString('en-ZA',{minimumFractionDigits:2,maximumFractionDigits:2});
const price=p=>typeof p.price==='number'?money(p.price):'Price on request';
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.4c0 4.4-8.8 9.7-8.8 9.7S3.2 12.8 3.2 8.4a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/></svg>';
const clamp=n=>Math.max(1,Math.min(99,Math.trunc(Number(n)||1)));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let saved=new Set(),cart=[],toastTimer;
function load(){
  const w=read('kamiliyou-saved',[]), c=read('kamiliyou-cart',[]);
  saved=new Set(Array.isArray(w)?w.filter(id=>find(id)):[]);
  cart=Array.isArray(c)?c.filter(x=>x&&find(x.id)&&typeof x.option==='string'&&x.option.length<=100&&typeof x.qty==='number'&&x.qty>0).map(x=>({id:x.id,option:x.option,qty:clamp(x.qty)})):[];
  const merged=new Map();
  for(const line of cart){const key=JSON.stringify([line.id,line.option]),existing=merged.get(key);if(existing)existing.qty=clamp(existing.qty+line.qty);else merged.set(key,line)}
  cart=[...merged.values()];
}
load();
function persist(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{notify('Browser storage unavailable. Changes may not survive a page refresh.');return false}}
function notify(message,showBag=false){const t=$('.toast');if(!t)return;clearTimeout(toastTimer);$('[data-toast-text]').textContent=message;$('[data-toast-cart]').hidden=!showBag;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,4200)}
function counts(){
  const qty=cart.reduce((n,l)=>n+l.qty,0);
  $$('[data-cart-count]').forEach(el=>el.textContent=qty);
  $$('[data-wishlist-count]').forEach(el=>{el.textContent=saved.size;el.hidden=!saved.size});
  $$('.bag-action').forEach(el=>el.setAttribute('aria-label','Shopping bag, '+qty+' items'));
  $$('.wishlist-action').forEach(el=>el.setAttribute('aria-label','Wishlist, '+saved.size+' saved items'));
}
function syncSaved(){
  $$('[data-save]').forEach(b=>{const p=find(b.dataset.save);if(!p)return;const on=saved.has(p.id);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Remove from wishlist: ':'Save to wishlist: ')+p.name);if(b.classList.contains('save-product'))b.querySelector('span').textContent=on?'Saved to wishlist':'Save to wishlist'});
  counts();
}
function save(id){if(!find(id))return;const yes=!saved.has(id);yes?saved.add(id):saved.delete(id);const persisted=persist('kamiliyou-saved',[...saved]);if($('#wishlist'))renderWishlist();syncSaved();if(persisted)notify(yes?'Added to your wishlist':'Removed from your wishlist')}
function card(p,i=0){return `<article class="product" style="--delay:${Math.min(i,7)*30}ms"><div class="product-media"><a class="product-image ${p.category==='Bonnets'?'bonnet':''}" href="${url(p)}"><img src="${asset(p.images[0],'sm')}" srcset="${asset(p.images[0],'sm')} 480w, ${asset(p.images[0],'md')} 850w" sizes="(max-width: 700px) 47vw, (max-width: 1050px) 31vw, 24vw" alt="${esc(p.name)}" loading="lazy" decoding="async"></a><button class="favorite" type="button" data-save="${p.id}" aria-label="Save ${esc(p.name)}" aria-pressed="${saved.has(p.id)}">${heart}</button><a class="quick-view" href="${url(p)}">View product</a></div><div class="product-caption"><span class="category-tag">${esc(p.category)}</span><a class="product-name" href="${url(p)}">${esc(p.name)}</a><p class="price ${p.price==null?'unpriced':''}">${price(p)}</p></div></article>`}
function cards(el,items){if(!el)return;el.innerHTML=items.map(card).join('');syncSaved()}
if($('#featured'))cards($('#featured'),products.slice(0,4));
if($('#related')){const p=find(document.body.dataset.product);if(p){const more=products.filter(x=>x.id!==p.id);cards($('#related'),[...more.filter(x=>x.category===p.category),...more.filter(x=>x.category!==p.category)].slice(0,4))}}
function renderShop(){const section=$('.shop-section');if(!section)return;
 const cat=section.dataset.category, q=$('#search').value.trim().toLowerCase(),order=$('#sort').value;
 let items=products.filter(p=>(cat==='All'||p.category===cat)&&(!q||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(q)));
 if(order==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
 if(order==='low'||order==='high')items.sort((a,b)=>a.price==null?b.price==null?0:1:b.price==null?-1:order==='low'?a.price-b.price:b.price-a.price);
 cards($('#products'),items);$('#resultCount').textContent=items.length+' '+(items.length===1?'product':'products');$('#empty').hidden=!!items.length;
}
if($('#products')){const params=new URLSearchParams(location.search);$('#search').value=params.get('q')||'';$('#search').addEventListener('input',renderShop);$('#sort').addEventListener('change',renderShop);renderShop();if(params.get('search')==='1'||document.body.dataset.page==='search')$('#search').focus({preventScroll:true})}
function renderWishlist(){const items=products.filter(p=>saved.has(p.id));cards($('#wishlist'),items);$('#wishlistEmpty').hidden=!!items.length}
if($('#wishlist'))renderWishlist();
function add(id,option,qty){const p=find(id);if(!p)return;const existing=cart.find(l=>l.id===id&&l.option===option);if(existing)existing.qty=clamp(existing.qty+qty);else cart.push({id,option,qty:clamp(qty)});
 const ok=persist('kamiliyou-cart',cart);counts();if(ok)notify('Added to your shopping bag',true);
}
if($('#productForm')){
 const p=find(document.body.dataset.product),option=$('#options');
 if(p.category==='Bonnets'){
   option.innerHTML='<label class="field-label" for="option">Print preference</label><select name="option" id="option" required><option value="">Select a preference</option><option>Lavender</option><option>Multicolour print</option><option>Patterned fabric</option><option>To be confirmed</option></select>';
 }else{
   option.innerHTML='<label class="field-label" for="option">Preferred size</label><select name="option" id="option" required><option value="">Select your preferred size</option>'+['XS','S','M','L','XL','XXL','Custom / to be confirmed'].map(s=>'<option>'+s+'</option>').join('')+'</select>';
 }
 $('#productForm').addEventListener('submit',e=>{e.preventDefault();if(!$('#productForm').reportValidity())return;add(p.id,$('#option').value,clamp($('#quantity').value))});
 $$('[data-qty]').forEach(b=>b.addEventListener('click',()=>{$('#quantity').value=clamp(Number($('#quantity').value)+Number(b.dataset.qty))}));
 $('#quantity').addEventListener('change',()=>$('#quantity').value=clamp($('#quantity').value));
 $$('.thumb').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.image),img=$('#galleryWrap img');img.src=asset(n,'md');img.srcset=asset(n,'sm')+' 480w, '+asset(n,'md')+' 850w, '+asset(n)+' '+(imageWidths[n]||1254)+'w';$$('.thumb').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#galleryWrap').classList.remove('zoomed');$('#zoom').setAttribute('aria-pressed','false');$('#zoom').textContent='Zoom +'}));
 $('#zoom').addEventListener('click',()=>{const on=$('#galleryWrap').classList.toggle('zoomed');$('#zoom').setAttribute('aria-pressed',String(on));$('#zoom').textContent=on?'Zoom −':'Zoom +'});
}
function stats(){return cart.reduce((acc,line)=>{const p=find(line.id);acc.count+=line.qty;if(p.price==null)acc.unknown+=line.qty;else acc.total+=p.price*line.qty;return acc},{count:0,total:0,unknown:0})}
function totals(checkout){const s=stats();return `<h2>Order summary</h2><div class="summary-line"><span>Items</span><strong>${s.count}</strong></div><div class="summary-line"><span>Priced subtotal</span><strong>${s.count===s.unknown?'—':money(s.total)}</strong></div>${s.unknown?`<div class="summary-line"><span>Price on request</span><span>${s.unknown} item${s.unknown===1?'':'s'}</span></div>`:''}<div class="summary-line"><span>Delivery</span><span>To be confirmed</span></div><div class="summary-total"><span>${s.unknown?'Total to be confirmed':'Subtotal before delivery'}</span><strong>${s.unknown?'—':money(s.total)}</strong></div><p class="form-note">Prices, availability and delivery will be confirmed before ordering. No payment is taken online.</p>${checkout?'<a class="text-link" href="/cart/">Edit shopping bag</a>':'<a class="primary" href="/order/">Continue to order enquiry</a>'}`}
function renderCart(){if(!$('#cartItems'))return;$('#cartContent').hidden=!cart.length;$('#cartEmpty').hidden=!!cart.length;
 $('#cartItems').innerHTML=cart.map((line,i)=>{const p=find(line.id);return `<article class="cart-row"><div class="cart-product"><a href="${url(p)}"><img src="${asset(p.images[0],'sm')}" alt="${esc(p.name)}"></a><div><a class="product-name" href="${url(p)}">${esc(p.name)}</a><p>${esc(line.option)}</p><p>${price(p)}</p><button class="remove-link" data-remove="${i}">Remove</button></div></div><div class="stepper cart-stepper"><button type="button" data-cart-index="${i}" data-delta="-1" aria-label="Decrease quantity of ${esc(p.name)}" ${line.qty===1?'disabled':''}>−</button><input type="number" value="${line.qty}" min="1" max="99" data-cart-qty="${i}" aria-label="Quantity of ${esc(p.name)}"><button type="button" data-cart-index="${i}" data-delta="1" aria-label="Increase quantity of ${esc(p.name)}" ${line.qty===99?'disabled':''}>+</button></div><div class="cart-line-price">${p.price==null?'On request':money(p.price*line.qty)}</div></article>`}).join('');
 $('#cartSummary').innerHTML=totals(false);
}
function updateCart(){persist('kamiliyou-cart',cart);counts();renderCart();renderOrder()}
if($('#cartItems')){renderCart();$('#cartItems').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-remove')){cart.splice(Number(b.dataset.remove),1);updateCart();return}if(b.hasAttribute('data-cart-index')){const i=Number(b.dataset.cartIndex);if(cart[i]){cart[i].qty=clamp(cart[i].qty+Number(b.dataset.delta));updateCart()}}});$('#cartItems').addEventListener('change',e=>{if(e.target.hasAttribute('data-cart-qty')){const i=Number(e.target.dataset.cartQty);if(cart[i]){cart[i].qty=clamp(e.target.value);updateCart()}}})}
function renderOrder(){if(!$('#orderSummary'))return;$('#orderContent').hidden=!cart.length;$('#orderEmpty').hidden=!!cart.length;$('#orderSummary').innerHTML='<div class="order-mini">'+cart.map(line=>{const p=find(line.id);return `<div><img src="${asset(p.images[0],'sm')}" alt=""><section><strong>${esc(p.name)}</strong><p>${esc(line.option)} · Qty ${line.qty}</p><p>${p.price==null?'Price on request':money(p.price*line.qty)}</p></section></div>`}).join('')+'</div>'+totals(true);$('#enquiryResult').hidden=true}
async function copy(text,textarea){try{await navigator.clipboard.writeText(text);return true}catch{textarea.focus();textarea.select();try{return document.execCommand('copy')}catch{return false}}}
if($('#orderForm')){
 renderOrder();
 $('#orderForm').addEventListener('input',()=>{if(!$('#enquiryResult').hidden){$('#enquiryResult').hidden=true;notify('Details changed. Prepare your updated enquiry.')}});
 $('#orderForm').addEventListener('submit',e=>{e.preventDefault();if(!cart.length)return;const s=stats(),lines=['Hello KamiliYou! I would like to enquire about the following pieces:','',...cart.map(line=>{const p=find(line.id);return '- '+p.name+' | '+line.option+' | Qty '+line.qty+' | '+(p.price==null?'Price on request':money(p.price*line.qty))}),'',s.count===s.unknown?'All prices on request.':'Priced subtotal: '+money(s.total),...(s.unknown?['Unpriced items: '+s.unknown]:[]),'Delivery and final total to be confirmed.'];const name=$('#customerName').value.trim(),area=$('#deliveryArea').value.trim(),notes=$('#notes').value.trim();if(name)lines.push('Name: '+name);if(area)lines.push('Delivery area: '+area);if(notes)lines.push('Requests: '+notes);lines.push('','Please confirm prices, sizes, availability and ordering details.');$('#enquiryText').value=lines.join('\n');$('#enquiryResult').hidden=false;$('#enquiryStatus').textContent='';const wa=$('#whatsappOrder');if(/^\d{8,15}$/.test(orderWhatsApp)){wa.href='https://wa.me/'+orderWhatsApp+'?text='+encodeURIComponent($('#enquiryText').value);wa.hidden=false;$('#enquiryHint').textContent='Copy, download or open the enquiry in WhatsApp. It has not been sent yet.'}$('#enquiryResult').scrollIntoView({behavior:'smooth',block:'start'})});
 $('#copyOrder').addEventListener('click',async()=>{$('#enquiryStatus').textContent=await copy($('#enquiryText').value,$('#enquiryText'))?'Enquiry copied. You can paste it into a message.':'Please select and copy the enquiry text manually.'});
 $('#downloadOrder').addEventListener('click',()=>{const blob=new Blob([$('#enquiryText').value],{type:'text/plain'}),href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='kamiliyou-order-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);$('#enquiryStatus').textContent='Enquiry downloaded. It has not been sent.'});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-save], [data-menu], [data-close]');if(!b)return;if(b.hasAttribute('data-save'))save(b.dataset.save);if(b.hasAttribute('data-menu'))$('#menu').showModal();if(b.hasAttribute('data-close'))b.closest('dialog').close()});
$('#menu').addEventListener('click',e=>{if(e.target===$('#menu'))$('#menu').close()});
window.addEventListener('storage',e=>{if(['kamiliyou-cart','kamiliyou-saved'].includes(e.key)){load();if($('#wishlist'))renderWishlist();renderCart();renderOrder();syncSaved()}});
window.addEventListener('pageshow',()=>{if($('#menu').open)$('#menu').close();load();if($('#wishlist'))renderWishlist();renderCart();renderOrder();syncSaved()});
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());syncSaved();
