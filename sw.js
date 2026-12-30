const version="ironlog-d9fb92e78c76", assets=[
 "./",
 "./assets/BarlowCondensed_400Regular.ttf",
 "./assets/BarlowCondensed_700Bold.ttf",
 "./assets/Inter_400Regular.ttf",
 "./assets/Inter_700Bold.ttf",
 "./assets/icon-192.png",
 "./assets/icon-512.png",
 "./configuracion.html",
 "./css/main.css",
 "./css/studio.css",
 "./ejercicios.html",
 "./entreno.html",
 "./index.html",
 "./js/actions-nav.js",
 "./js/actions-settings.js",
 "./js/actions-templates.js",
 "./js/actions-workout.js",
 "./js/analytics.js",
 "./js/backup-google.js",
 "./js/body.js",
 "./js/charts.js",
 "./js/coach.js",
 "./js/data.js",
 "./js/food.js",
 "./js/icons.js",
 "./js/init.js",
 "./js/recovery.js",
 "./js/reminder.js",
 "./js/render-calendar.js",
 "./js/render-config.js",
 "./js/render-exercises.js",
 "./js/render-modals.js",
 "./js/render-motivation.js",
 "./js/render-progress.js",
 "./js/render-shell.js",
 "./js/storage.js",
 "./js/studio.js",
 "./js/wakelock.js",
 "./logros.html",
 "./manifest.json",
 "./progreso.html"
]
const prefix='ironlog-'+self.registration.scope+'-'
const cacheName=prefix+version
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(assets.map(x=>new Request(x,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  let c=await caches.open(cacheName),hit=await c.match(e.request,{ignoreSearch:true})
  if(hit)return hit
  try{return await fetch(e.request)}catch{return e.request.mode==='navigate'?await c.match('./index.html'):Response.error()}
 })())
})
