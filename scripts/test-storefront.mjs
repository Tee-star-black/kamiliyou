// Dependency-free behavioural tests of the actual storefront JS using a browser-like
// storage and document stub. Live browser tests cover interaction and layout.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
const root=resolve(process.argv[2]||(existsSync('dist/catalog.js')?'dist':'.'));
const storage=new Map();
const context=vm.createContext({
 window:{addEventListener(){}},
 document:{querySelector:s=>s==='#menu'?{addEventListener(){}}:null,querySelectorAll:()=>[],addEventListener(){},body:{dataset:{}}},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout,clearTimeout,console,URL,URLSearchParams
});
const run=source=>vm.runInContext(source,context);
const value=source=>JSON.parse(run('JSON.stringify('+source+')'));
run(readFileSync(resolve(root,'catalog.js'),'utf8'));
storage.set('kamiliyou-cart',JSON.stringify([{id:'orange',option:'M',qty:2},{id:'orange',option:'M',qty:1},{id:'removed',option:'M',qty:4}]));
run(readFileSync(resolve(root,'app.js'),'utf8'));
assert.equal(run('products.length'),8);
assert.deepEqual(value('cart'),[{id:'orange',variant:'original',option:'M',qty:3}]);
assert.deepEqual(value('stats()'),{count:3,total:1050,unknown:0});
run("add('orange','emerald','M',2); add('orange','emerald','M',1); add('orange','original','L',1)");
assert.equal(run('cart.length'),3);
assert.deepEqual(value('stats()'),{count:7,total:1400,unknown:3});
assert.equal(run("cart.find(l=>l.variant==='emerald').qty"),3);
assert.equal(run("lineVariant(cart[1]).images[0]"),16);
assert.ok(run("url(find('orange'),'emerald').endsWith('?colour=emerald')"));
assert.ok(run("totals(false).includes('Total to be confirmed')"));
run('load()');
assert.equal(run('cart.length'),3);
assert.deepEqual(value('stats()'),{count:7,total:1400,unknown:3});
run("add('orange','emerald','M',999)");
assert.equal(run("cart.find(l=>l.variant==='emerald').qty"),99);
run("save('orange');load()");
assert.equal(run("saved.has('orange')"),true);
run("save('orange');load()");
assert.equal(run("saved.has('orange')"),false);
assert.equal(run("clamp(0)"),1);
assert.equal(run("clamp(100)"),99);
assert.equal(run("variant(find('orange'),'not-a-colour').id"),'original');
assert.ok(run("card(find('orange')).includes('?colour=emerald')"));
assert.ok(run("products.every(p=>p.variants.length===2&&p.variants[1].concept&&p.variants[1].price==null)"));
console.log('PASS: catalogue, colour deeplinks, legacy cart migration, colour/size separation, quantity limits, mixed-price totals, persistence and wishlist.');
assert.equal(run("discover('All','emerald').length"),2);
assert.deepEqual(value("discover('Dresses','emerald').map(({p,v})=>[p.id,v.id])"),[['orange','emerald']]);
assert.equal(run("discover('All','emerald','priced').length"),0);
assert.equal(run("discover('All','','priced').length"),1);
assert.equal(run("discover('All','','request').length"),8);
assert.equal(run("discover('All','medallion emerald')[0].v.id"),'emerald');
assert.equal(run("discover('All','not-a-product').length"),0);
assert.equal(run("discover('All','','all','low')[0].p.id"),'orange');
assert.ok(run("card(find('orange'),0,variant(find('orange'),'emerald')).includes('Emerald Ankara · Design preview')"));
assert.ok(run("card(find('orange'),0,variant(find('orange'),'emerald')).includes('Price on request')"));
console.log('PASS: keyword and colourway search, price filtering, correct variant previews and ordering.');
