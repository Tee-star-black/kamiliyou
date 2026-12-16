const products=[
{id:"orange",name:"Ankara Medallion Dress",category:"Dresses",price:350,images:[15],description:"Rich medallion-print Ankara, a vivid orange collar, sculptural puff sleeves with matching orange cuffs, and a gathered skirt with an asymmetrical side drape."},
{id:"fuchsia",name:"Fuchsia Seshweshwe Tiered Top",category:"Tops",images:[13,11],description:"A bright fuchsia floral print, tie-shoulder detailing and a two-tiered, softly gathered silhouette."},
{id:"bonnets",name:"Satin Bonnet Collection",category:"Bonnets",images:[5,12],description:"Satin bonnets in lavender, multicolour prints and richly patterned fabrics. Explore the different colour and print inspirations in the gallery."},
{id:"red-dress",name:"Red Mandala Pinafore Dress",category:"Dresses",images:[8],description:"A rich red mandala print, bow-tie shoulder straps and a full gathered skirt."},
{id:"ankara-top",name:"Gathered Ankara Flowy Top",category:"Tops",images:[4,0,1],description:"Red and black Ankara with gold-toned motifs, a gathered upper bust, tied shoulders and a double-layered hem. The gallery includes the design's alternate views."},
{id:"summer",name:"Double-Layered Summer Top",category:"Tops",images:[2,3],description:"A black-and-white patterned top with adjustable tie shoulders and two layers of softly gathered fabric."},
{id:"tiered-red",name:"Red Tiered Babydoll Top",category:"Tops",images:[14,9],description:"A red circular-pattern print with shoulder bows and a gathered babydoll silhouette. See both the tiered design and the simpler single-layer reference."},
{id:"sage",name:"Sage Pinafore with Side Bows",category:"Dresses",images:[10],description:"A sage and charcoal pinafore-style dress with contrasting panels, a full skirt and side-tie bows."}
];
// A verified international WhatsApp business number can be configured here.
const orderWhatsApp='';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const asset=(n,size='')=>'assets/look-'+String(n).padStart(2,'0')+(size?'-'+size:'')+'.webp';
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.4c0 4.4-8.8 9.7-8.8 9.7S3.2 12.8 3.2 8.4a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/></svg>';
const zoomIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6M10.5 7.5v6"/></svg>';
const enquiryIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v12H9l-5 4V5zM8 9h8M8 13h5"/></svg>';
const price=p=>p.price?'R'+p.price:'Price on request';
let category='All',search='',sort='featured',saved=new Set(),active=null,toastTimeout;
try{const stored=JSON.parse(localStorage.getItem('kamiliyou-saved')||'[]');saved=new Set(stored.filter(id=>products.some(p=>p.id===id)));}catch{}
const motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function notify(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>{t.hidden=true},2200)}
function refreshCount(){$('#savedCount').textContent=saved.size;$('#savedDialogCount').textContent='('+saved.size+')'}
function updateFavorites(){
 $$('[data-save].favorite').forEach(b=>{const p=products.find(p=>p.id===b.dataset.save);b.setAttribute('aria-pressed',saved.has(p.id));b.setAttribute('aria-label',(saved.has(p.id)?'Remove from':'Add to')+' saved designs: '+p.name)});
 refreshCount();
}
function render(){
 const query=search.trim().toLowerCase();
 let filtered=products.filter(p=>(category==='All'||p.category===category)&&(!query||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(query)));
 if(sort==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name));
 if(sort==='priced')filtered.sort((a,b)=>Number(!a.price)-Number(!b.price));
 $('#products').innerHTML=filtered.map((p,i)=>`<article class="product" style="animation-delay:${motion?Math.min(i,6)*28:0}ms"><div class="product-media"><button class="product-image" data-product="${p.id}" aria-label="View ${p.name}"><img src="${asset(p.images[0],'sm')}" srcset="${asset(p.images[0],'sm')} 480w, ${asset(p.images[0],'md')} 850w" sizes="(max-width: 740px) 46vw, (max-width:1050px) 31vw, 24vw" alt="${p.name}" loading="lazy" decoding="async"></button><button class="favorite" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="${saved.has(p.id)?'Remove from':'Add to'} saved designs: ${p.name}">${heart}</button><button class="quick-view" data-product="${p.id}">View design</button></div><div class="product-caption"><span class="category-tag">${p.category}</span><button class="product-name" data-product="${p.id}">${p.name}</button><span class="price ${p.price?'':'unpriced'}">${price(p)}</span></div></article>`).join('');
 $('#empty').hidden=filtered.length!==0;$('#resultCount').textContent=filtered.length+' '+(filtered.length===1?'design':'designs');
 $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
 $$('.desktop-nav [data-category]').forEach(a=>{a.classList.toggle('active',a.dataset.category===category);if(a.dataset.category===category)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 refreshCount();
}
function selectCategory(value,reset=false){category=value;if(reset){search='';$('#search').value=''}render()}
function toggleSave(id){const p=products.find(p=>p.id===id);if(!p)return;const removed=saved.has(id);removed?saved.delete(id):saved.add(id);try{localStorage.setItem('kamiliyou-saved',JSON.stringify([...saved]))}catch{}updateFavorites();if($('#savedDialog').open)renderSaved();if(active&&$('#productDialog').open)syncDetailSave();if(!$('#productDialog').open&&!$('#savedDialog').open)notify(removed?'Removed from saved designs':'Design saved');}
function syncDetailSave(){const b=$('#detailSave');if(b){b.innerHTML=heart+(saved.has(active)?' Saved design':' Save design');b.setAttribute('aria-pressed',String(saved.has(active)));}}
function detailLink(id){const url=new URL(location.href);url.hash='design='+encodeURIComponent(id);return url.toString()}
function enquiry(p){return 'Hello KamiliYou! I am interested in the '+p.name+(p.price?' ('+price(p)+')':'')+'. Please let me know the available sizes, price and how to order.\n'+detailLink(p.id)}
async function copyText(text,status,success){
 try{await navigator.clipboard.writeText(text);if(status)status.textContent=success;else notify(success);return true}
 catch{if(!status){notify('Unable to access clipboard. Please copy the link from the detail view.');return false}
 const input=document.createElement('textarea');input.value=text;input.readOnly=true;input.setAttribute('aria-label','Text to copy');input.style.cssText='width:100%;min-height:100px;border:1px solid #ddd;padding:10px;font:14px inherit';status.replaceChildren(input);input.select();return false}
}
function openProduct(id){
 const p=products.find(p=>p.id===id);if(!p)return;active=id;
 if($('#savedDialog').open)$('#savedDialog').close();
 $('#productDetail').innerHTML=`<div class="detail-gallery"><div class="detail-image-wrap"><img id="detailImage" class="detail-image" src="${asset(p.images[0])}" alt="${p.name}"><button class="zoom-toggle" id="zoomToggle" aria-label="Zoom image" aria-pressed="false">${zoomIcon}</button></div>${p.images.length>1?`<div class="thumbs">${p.images.map((n,i)=>`<button class="thumb" data-image="${n}" aria-pressed="${i===0}" aria-label="View image ${i+1}"><img src="${asset(n,'sm')}" alt=""></button>`).join('')}</div>`:''}</div><div class="detail-copy"><span class="eyebrow">${p.category}</span><h2>${p.name}</h2><span class="price ${p.price?'':'unpriced'}">${price(p)}</span><p class="description">${p.description}</p><button id="enquire" class="primary" data-enquire="${p.id}">${enquiryIcon} ${orderWhatsApp?'Enquire on WhatsApp':'Copy product enquiry'}</button><button id="detailSave" class="secondary detail-save" data-save="${p.id}"></button><button class="share-link" data-share="${p.id}">Copy design link</button><div id="detailStatus" class="detail-status" role="status"></div><p class="details-note">Design imagery is illustrative. Please confirm fabric, sizing, availability and price before ordering.</p></div>`;
 syncDetailSave();if(!$('#productDialog').open)$('#productDialog').showModal();
}
function renderSaved(){let items=products.filter(p=>saved.has(p.id));$('#savedList').innerHTML=items.length?items.map(p=>`<div class="saved-row"><button data-product="${p.id}" aria-label="View ${p.name}"><img src="${asset(p.images[0],'sm')}" alt=""></button><div><button class="product-name" data-product="${p.id}">${p.name}</button><p>${price(p)}</p></div><button class="remove" data-save="${p.id}" aria-label="Remove ${p.name}">×</button></div>`).join(''):'<p class="saved-empty">Save any design using its heart icon to keep your favourites together.</p>';$('#copySaved').disabled=!items.length;$('#copyStatus').textContent='';refreshCount()}
function openSaved(){renderSaved();$('#savedDialog').showModal()}
function resetZoom(){const b=$('#zoomToggle'),wrap=$('.detail-image-wrap');if(b&&wrap){wrap.classList.remove('zoomed');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Zoom image')}}
document.addEventListener('click',e=>{
 let target=e.target.closest('button,a');if(!target)return;
 if(target.hasAttribute('data-filter'))selectCategory(target.dataset.filter);
 if(target.hasAttribute('data-category')){selectCategory(target.dataset.category,true);if($('#menuDialog').open)$('#menuDialog').close()}
 if(target.hasAttribute('data-product'))openProduct(target.dataset.product);
 if(target.hasAttribute('data-save'))toggleSave(target.dataset.save);
 if(target.hasAttribute('data-image')){$('#detailImage').src=asset(Number(target.dataset.image));$$('.thumb').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));resetZoom()}
 if(target.hasAttribute('data-enquire')){const p=products.find(p=>p.id===target.dataset.enquire);if(p){if(orderWhatsApp)window.open('https://wa.me/'+orderWhatsApp+'?text='+encodeURIComponent(enquiry(p)),'_blank','noopener,noreferrer');else copyText(enquiry(p),$('#detailStatus'),'Enquiry copied. You can paste it into a message.')}}
 if(target.hasAttribute('data-share'))copyText(detailLink(target.dataset.share),$('#detailStatus'),'Design link copied.');
 if(target.id==='zoomToggle'){const on=$('.detail-image-wrap').classList.toggle('zoomed');target.setAttribute('aria-pressed',String(on));target.setAttribute('aria-label',on?'Zoom out':'Zoom image')}
 if(target.hasAttribute('data-close'))target.closest('dialog').close();
});
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{if(d.id==='productDialog'){active=null;if(location.hash.startsWith('#design='))history.replaceState(null,'',location.pathname+location.search+'#collection')}})});
$('#search').addEventListener('input',e=>{search=e.target.value;render()});
$('#sort').addEventListener('change',e=>{sort=e.target.value;render()});
$('#searchToggle').addEventListener('click',()=>{$('#collection').scrollIntoView();$('#search').focus({preventScroll:true})});
$('#reset').addEventListener('click',()=>selectCategory('All',true));
$('#savedToggle').addEventListener('click',openSaved);
$('#footerSaved').addEventListener('click',openSaved);
$('#menuToggle').addEventListener('click',()=>$('#menuDialog').showModal());
$('#backTop').addEventListener('click',()=>window.scrollTo({top:0,behavior:motion?'smooth':'auto'}));
$('#copySaved').addEventListener('click',()=>copyText('My KamiliYou saved designs:\n'+products.filter(p=>saved.has(p.id)).map(p=>'- '+p.name+' — '+price(p)+'\n  '+detailLink(p.id)).join('\n'),$('#copyStatus'),'Saved list copied.'));
$('#year').textContent=new Date().getFullYear();
render();
if(motion&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.remove('pending');entry.target.classList.add('visible');observer.unobserve(entry.target)}}},{rootMargin:'0px 0px -30px 0px',threshold:.06});$$('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>window.innerHeight){el.classList.add('pending');observer.observe(el)}})}
function checkDesignHash(){if(location.hash.startsWith('#design=')){const id=location.hash.slice(8);if(products.some(p=>p.id===id))openProduct(id)}}
window.addEventListener('hashchange',checkDesignHash);checkDesignHash();
