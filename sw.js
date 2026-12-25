'use strict';
const CACHE='bounzy-v1.2-'+self.registration.scope;const PREFIX='bounzy-';
const FILES=["./", "./index.html", "./style.css?v=12", "./engine.js?v=12", "./game.js?v=12", "./pwa.js?v=12", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-180.png", "./assets/bakery.webp", "./assets/bridge.png", "./assets/butter.png", "./assets/castle.webp", "./assets/chef-air1.png", "./assets/chef-air2.png", "./assets/chef-idle.png", "./assets/chef-jump.png", "./assets/chef-run.png", "./assets/chef-run1.png", "./assets/chef-run2.png", "./assets/chef-run3.png", "./assets/chef-win.png", "./assets/crate.png", "./assets/egg.png", "./assets/farm.webp", "./assets/feather.png", "./assets/flour.png", "./assets/flowers.png", "./assets/ground.png", "./assets/heart.png", "./assets/milk.png", "./assets/mill.webp", "./assets/oven.png", "./assets/pastry.png", "./assets/portal.png", "./assets/salt.png", "./assets/shield.png", "./assets/sign.png", "./assets/star.png", "./assets/stone-depth.png", "./assets/sugar.png", "./assets/village.webp", "./assets/yeast.png"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
// Keep the active release intact while any older game tab is running; update when tabs close.
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k.endsWith(self.registration.scope)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;}
 event.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(req);return hit||fetch(req)}));
});
