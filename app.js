'use strict';
const products=window.CATALOG||[];
// Set only after the business number is confirmed (international digits, no +).
const orderWhatsApp='';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const find=id=>products.find(p=>p.id===id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageWidths=window.IMAGE_WIDTHS||{};
const asset=(n,size='')=>'/assets/look-'+String(n).padStart(2,'0')+(size?'-'+size:'')+'.webp';
const variant=(p,id)=>p.variants.find(v=>v.id===id)||p.variants[0];
const url=(p,id='original')=>'/products/'+p.slug+'/'+(id==='original'?'':'?colour='+encodeURIComponent(id));
const lineVariant=line=>variant(find(line.id),line.variant);
const money=n=>'R'+Number(n).toLocaleString('en-ZA',{minimumFractionDigits:2,maximumFractionDigits:2});
const price=p=>typeof p.price==='number'?money(p.price):'Price on request';
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.4c0 4.4-8.8 9.7-8.8 9.7S3.2 12.8 3.2 8.4a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/></svg>';
const motionEvent=(name,detail)=>{if(typeof CustomEvent==='function'&&typeof window.dispatchEvent==='function')window.dispatchEvent(new CustomEvent('kamiliyou:'+name,{detail}))};
const clamp=n=>Math.max(1,Math.min(99,Math.trunc(Number(n)||1)));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let saved=new Set(),cart=[],toastTimer;
function load(){
  const w=read('kamiliyou-saved',[]), c=read('kamiliyou-cart',[]);
  saved=new Set(Array.isArray(w)?w.filter(id=>find(id)):[]);
  cart=Array.isArray(c)?c.filter(x=>x&&find(x.id)&&typeof x.option==='string'&&x.option.length<=100&&typeof x.qty==='number'&&x.qty>0).map(x=>({id:x.id,variant:variant(find(x.id),x.variant).id,option:x.option,qty:clamp(x.qty)})):[];
  const merged=new Map();
  for(const line of cart){const key=JSON.stringify([line.id,line.variant,line.option]),existing=merged.get(key);if(existing)existing.qty=clamp(existing.qty+line.qty);else merged.set(key,line)}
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
function save(id){if(!find(id))return;const yes=!saved.has(id);yes?saved.add(id):saved.delete(id);const persisted=persist('kamiliyou-saved',[...saved]);if($('#wishlist'))renderWishlist();syncSaved();if(persisted){notify(yes?'Added to your wishlist':'Removed from your wishlist');motionEvent('wishlist-change',{id,saved:yes})}}
function card(p,i=0){return `<article class="product" style="--delay:${Math.min(i,7)*30}ms"><div class="product-media"><a class="product-image ${p.category==='Bonnets'?'bonnet':''}" href="${url(p)}"><img src="${asset(p.images[0],'sm')}" srcset="${asset(p.images[0],'sm')} 480w, ${asset(p.images[0],'md')} 850w" sizes="(max-width: 700px) 47vw, (max-width: 1050px) 31vw, 24vw" alt="${esc(p.name)}" loading="lazy" decoding="async"></a><button class="favorite" type="button" data-save="${p.id}" aria-label="Save ${esc(p.name)}" aria-pressed="${saved.has(p.id)}">${heart}</button></div><div class="product-caption"><span class="category-tag">${esc(p.category)}</span><a class="product-name" href="${url(p)}">${esc(p.name)}</a><p class="price ${p.price==null?'unpriced':''}">${price(p)}</p><div class="card-colours" aria-label="Colour options">${p.variants.map(v=>`<a class="card-swatch" href="${url(p,v.id)}" aria-label="View ${esc(v.name)} — ${esc(p.name)}" title="${esc(v.name)}"><span class="colour-swatch" style="--swatch:${v.swatch}"></span></a>`).join('')}<span>${p.variants.length} colours</span></div><a class="card-cta" href="${url(p)}" aria-label="Choose options for ${esc(p.name)}">Choose options</a></div></article>`}
function cards(el,items){if(!el)return;el.innerHTML=items.map(card).join('');syncSaved()}
if($('#featured'))cards($('#featured'),products.slice(0,4));
if($('#related')){const p=find(document.body.dataset.product);if(p){const more=products.filter(x=>x.id!==p.id);cards($('#related'),[...more.filter(x=>x.category===p.category),...more.filter(x=>x.category!==p.category)].slice(0,4))}}
function renderShop(){const section=$('.shop-section');if(!section)return;
 const cat=section.dataset.category, q=$('#search').value.trim().toLowerCase(),order=$('#sort').value;
 let items=products.filter(p=>(cat==='All'||p.category===cat)&&(!q||(p.name+' '+p.category+' '+p.description+' '+p.variants.map(v=>v.name).join(' ')).toLowerCase().includes(q)));
 if(order==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
 if(order==='low'||order==='high')items.sort((a,b)=>a.price==null?b.price==null?0:1:b.price==null?-1:order==='low'?a.price-b.price:b.price-a.price);
 cards($('#products'),items);$('#resultCount').textContent=items.length+' '+(items.length===1?'product':'products');$('#empty').hidden=!!items.length;
}
if($('#products')){const params=new URLSearchParams(location.search);$('#search').value=params.get('q')||'';$('#search').addEventListener('input',renderShop);$('#sort').addEventListener('change',renderShop);renderShop();if(params.get('search')==='1'||document.body.dataset.page==='search')$('#search').focus({preventScroll:true})}
function renderWishlist(){const items=products.filter(p=>saved.has(p.id));cards($('#wishlist'),items);$('#wishlistEmpty').hidden=!!items.length}
if($('#wishlist'))renderWishlist();
function add(id,variantId,option,qty){const p=find(id);if(!p)return;const v=variant(p,variantId);const existing=cart.find(l=>l.id===id&&l.variant===v.id&&l.option===option);if(existing)existing.qty=clamp(existing.qty+qty);else cart.push({id,variant:v.id,option,qty:clamp(qty)});
 const ok=persist('kamiliyou-cart',cart);counts();if(ok){notify('Added to your shopping bag',true);motionEvent('bag-added',{id,variant:v.id,qty:clamp(qty)})}
}
if($('#productForm')){
 const p=find(document.body.dataset.product),option=$('#options');
 let selected=variant(p,new URLSearchParams(location.search).get('colour'));
 const sizeOptions=['XS','S','M','L','XL','XXL','Custom / to be confirmed'];
 const printOptions=['Lavender','Multicolour print','Patterned fabric','To be confirmed'];
 function setOption(){
   const previous=$('#option')?.value||'';
   if(p.category==='Bonnets'&&selected.concept){
     option.innerHTML='<input type="hidden" name="option" id="option" value="Fit to be confirmed">';
   }else{
     const bonnet=p.category==='Bonnets', choices=bonnet?printOptions:sizeOptions;
     option.innerHTML='<label class="field-label" for="option">'+(bonnet?'Print preference':'Preferred size')+'</label><select name="option" id="option" required><option value="">'+(bonnet?'Select a preference':'Select your preferred size')+'</option>'+choices.map(s=>'<option>'+s+'</option>').join('')+'</select>';
     if(choices.includes(previous))$('#option').value=previous;
   }
 }
 function galleryImage(n){
   const img=$('#galleryWrap img');img.src=asset(n,'md');img.srcset=asset(n,'sm')+' 480w, '+asset(n,'md')+' 850w, '+asset(n)+' '+imageWidths[n]+'w';
   img.alt=p.name+' — '+selected.name;
   $$('.thumb').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.image)===n)));
   $('#galleryWrap').classList.remove('zoomed');$('#zoom').setAttribute('aria-pressed','false');$('#zoom').textContent='Zoom +';motionEvent('gallery-change',{image:img});
 }
 function selectColour(id,updateUrl=false){
   selected=variant(p,id);$$('[data-variant]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.variant===selected.id)));
   $('#selectedColour').textContent=selected.name;
   $('#productPrice').textContent=price(selected);
   $('#productDescription').textContent=selected.description;$('#productDetailsDescription').textContent=selected.description;
   $('#colourNote').textContent=selected.concept?'Design preview — exact fabric, price and availability to be confirmed.':'Alternate colourways are design previews; fabric and availability are confirmed on enquiry.';
   $('#thumbs').innerHTML=selected.images.length>1?selected.images.map((n,i)=>`<button class="thumb" type="button" data-image="${n}" aria-label="Product image ${i+1}" aria-pressed="${i===0}"><img src="${asset(n,'sm')}" alt="" loading="lazy"></button>`).join(''):'';
   galleryImage(selected.images[0]);setOption();
   if(updateUrl){const next=new URL(location.href);if(selected.id==='original')next.searchParams.delete('colour');else next.searchParams.set('colour',selected.id);history.replaceState(null,'',next)}
 }
 selectColour(selected.id);
 $('#colours').addEventListener('click',e=>{const b=e.target.closest('[data-variant]');if(b)selectColour(b.dataset.variant,true)});
 $('#thumbs').addEventListener('click',e=>{const b=e.target.closest('[data-image]');if(b)galleryImage(Number(b.dataset.image))});
 $('#productForm').addEventListener('submit',e=>{e.preventDefault();if(!$('#productForm').reportValidity())return;add(p.id,selected.id,$('#option').value,clamp($('#quantity').value))});
 $$('[data-qty]').forEach(b=>b.addEventListener('click',()=>{$('#quantity').value=clamp(Number($('#quantity').value)+Number(b.dataset.qty))}));
 $('#quantity').addEventListener('change',()=>$('#quantity').value=clamp($('#quantity').value));
 $('#zoom').addEventListener('click',()=>{const on=$('#galleryWrap').classList.toggle('zoomed');$('#zoom').setAttribute('aria-pressed',String(on));$('#zoom').textContent=on?'Zoom −':'Zoom +'});
}
function stats(){return cart.reduce((acc,line)=>{const v=lineVariant(line);acc.count+=line.qty;if(v.price==null)acc.unknown+=line.qty;else acc.total+=v.price*line.qty;return acc},{count:0,total:0,unknown:0})}
function totals(checkout){const s=stats();return `<h2>Order summary</h2><div class="summary-line"><span>Items</span><strong>${s.count}</strong></div><div class="summary-line"><span>Priced subtotal</span><strong>${s.count===s.unknown?'—':money(s.total)}</strong></div>${s.unknown?`<div class="summary-line"><span>Price on request</span><span>${s.unknown} item${s.unknown===1?'':'s'}</span></div>`:''}<div class="summary-line"><span>Delivery</span><span>To be confirmed</span></div><div class="summary-total"><span>${s.unknown?'Total to be confirmed':'Subtotal before delivery'}</span><strong>${s.unknown?'—':money(s.total)}</strong></div><p class="form-note">Prices, availability and delivery will be confirmed before ordering. No payment is taken online.</p>${checkout?'<a class="text-link" href="/cart/">Edit shopping bag</a>':'<a class="primary" href="/order/">Continue to order enquiry</a>'}`}
function renderCart(){if(!$('#cartItems'))return;$('#cartContent').hidden=!cart.length;$('#cartEmpty').hidden=!!cart.length;
 $('#cartItems').innerHTML=cart.map((line,i)=>{const p=find(line.id),v=lineVariant(line);return `<article class="cart-row"><div class="cart-product"><a href="${url(p,v.id)}"><img src="${asset(v.images[0],'sm')}" alt="${esc(p.name+' — '+v.name)}"></a><div><a class="product-name" href="${url(p,v.id)}">${esc(p.name)}</a><p>${esc(v.name)} · ${esc(line.option)}</p><p>${price(v)}</p><button class="remove-link" data-remove="${i}">Remove</button></div></div><div class="stepper cart-stepper"><button type="button" data-cart-index="${i}" data-delta="-1" aria-label="Decrease quantity of ${esc(p.name+' — '+v.name)}" ${line.qty===1?'disabled':''}>−</button><input type="number" value="${line.qty}" min="1" max="99" data-cart-qty="${i}" aria-label="Quantity of ${esc(p.name+' — '+v.name)}"><button type="button" data-cart-index="${i}" data-delta="1" aria-label="Increase quantity of ${esc(p.name+' — '+v.name)}" ${line.qty===99?'disabled':''}>+</button></div><div class="cart-line-price">${v.price==null?'On request':money(v.price*line.qty)}</div></article>`}).join('');
 $('#cartSummary').innerHTML=totals(false);
}
function updateCart(){persist('kamiliyou-cart',cart);counts();renderCart();renderOrder()}
if($('#cartItems')){renderCart();$('#cartItems').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-remove')){cart.splice(Number(b.dataset.remove),1);updateCart();return}if(b.hasAttribute('data-cart-index')){const i=Number(b.dataset.cartIndex);if(cart[i]){cart[i].qty=clamp(cart[i].qty+Number(b.dataset.delta));updateCart()}}});$('#cartItems').addEventListener('change',e=>{if(e.target.hasAttribute('data-cart-qty')){const i=Number(e.target.dataset.cartQty);if(cart[i]){cart[i].qty=clamp(e.target.value);updateCart()}}})}
function renderOrder(){if(!$('#orderSummary'))return;$('#orderContent').hidden=!cart.length;$('#orderEmpty').hidden=!!cart.length;$('#orderSummary').innerHTML='<div class="order-mini">'+cart.map(line=>{const p=find(line.id),v=lineVariant(line);return `<div><img src="${asset(v.images[0],'sm')}" alt=""><section><strong>${esc(p.name)}</strong><p>${esc(v.name)} · ${esc(line.option)} · Qty ${line.qty}</p><p>${v.price==null?'Price on request':money(v.price*line.qty)}</p></section></div>`}).join('')+'</div>'+totals(true);$('#enquiryResult').hidden=true}
async function copy(text,textarea){try{await navigator.clipboard.writeText(text);return true}catch{textarea.focus();textarea.select();try{return document.execCommand('copy')}catch{return false}}}
if($('#orderForm')){
 renderOrder();
 $('#orderForm').addEventListener('input',()=>{if(!$('#enquiryResult').hidden){$('#enquiryResult').hidden=true;notify('Details changed. Prepare your updated enquiry.')}});
 $('#orderForm').addEventListener('submit',e=>{e.preventDefault();if(!cart.length)return;const s=stats(),lines=['Hello KamiliYou! I would like to enquire about the following pieces:','',...cart.map(line=>{const p=find(line.id),v=lineVariant(line);return '- '+p.name+' | '+v.name+' | '+line.option+' | Qty '+line.qty+' | '+(v.price==null?'Price on request':money(v.price*line.qty))}),'',s.count===s.unknown?'All prices on request.':'Priced subtotal: '+money(s.total),...(s.unknown?['Unpriced items: '+s.unknown]:[]),'Delivery and final total to be confirmed.'];const name=$('#customerName').value.trim(),area=$('#deliveryArea').value.trim(),notes=$('#notes').value.trim();if(name)lines.push('Name: '+name);if(area)lines.push('Delivery area: '+area);if(notes)lines.push('Requests: '+notes);lines.push('','Please confirm prices, sizes, availability and ordering details.');$('#enquiryText').value=lines.join('\n');$('#enquiryResult').hidden=false;$('#enquiryStatus').textContent='';const wa=$('#whatsappOrder');if(/^\d{8,15}$/.test(orderWhatsApp)){wa.href='https://wa.me/'+orderWhatsApp+'?text='+encodeURIComponent($('#enquiryText').value);wa.hidden=false;$('#enquiryHint').textContent='Copy, download or open the enquiry in WhatsApp. It has not been sent yet.'}$('#enquiryResult').scrollIntoView({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?'auto':'smooth',block:'start'})});
 $('#copyOrder').addEventListener('click',async()=>{$('#enquiryStatus').textContent=await copy($('#enquiryText').value,$('#enquiryText'))?'Enquiry copied. You can paste it into a message.':'Please select and copy the enquiry text manually.'});
 $('#downloadOrder').addEventListener('click',()=>{const blob=new Blob([$('#enquiryText').value],{type:'text/plain'}),href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='kamiliyou-order-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);$('#enquiryStatus').textContent='Enquiry downloaded. It has not been sent.'});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-save], [data-menu], [data-close]');if(!b)return;if(b.hasAttribute('data-save'))save(b.dataset.save);if(b.hasAttribute('data-menu'))$('#menu').showModal();if(b.hasAttribute('data-close'))b.closest('dialog').close()});
$('#menu').addEventListener('click',e=>{if(e.target===$('#menu'))$('#menu').close()});
window.addEventListener('storage',e=>{if(['kamiliyou-cart','kamiliyou-saved'].includes(e.key)){load();if($('#wishlist'))renderWishlist();renderCart();renderOrder();syncSaved()}});
window.addEventListener('pageshow',()=>{if($('#menu').open)$('#menu').close();load();if($('#wishlist'))renderWishlist();renderCart();renderOrder();syncSaved()});
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());syncSaved();
