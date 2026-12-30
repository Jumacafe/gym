import json,hashlib,re
from pathlib import Path
a=['./']+['./'+str(p) for p in sorted(Path('.').glob('**/*')) if p.is_file() and p.suffix in ['.html','.css','.js','.ttf','.png','.json'] and p.name not in ['sw.js','ui.js','actions.js']]
h=hashlib.sha256(b''.join(Path(x).read_bytes() for x in a[1:])).hexdigest()[:12]
Path('sw.js').write_text('const version="ironlog-'+h+'", assets='+json.dumps(a,indent=1)+"""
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
""")
