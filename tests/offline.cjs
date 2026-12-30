const fs=require('fs'),vm=require('vm'),assert=require('assert')
const scope='https://example.test/gym/',listeners={},store=new Map()
const cache={addAll:async reqs=>{for(const req of reqs)store.set(req.url,fs.readFileSync(req.path==="./"?"index.html":req.path,'utf8'))},match:async req=>store.get(req.url)}
const ctx={self:{registration:{scope},skipWaiting(){},clients:{claim(){}},addEventListener:(k,f)=>listeners[k]=f},caches:{open:async()=>cache,keys:async()=>[]},Request:class{constructor(path){this.url=new URL(path,scope).href;this.path=path}},URL,Response,fetch(){throw Error('Sin red')}}
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),ctx)
async function test(){
 for(const k of ['install','activate'])await new Promise(resolve=>listeners[k]({waitUntil:resolve}))
 for(let path of ['index','configuracion','logros','entreno','ejercicios','progreso']){
 const html=fs.readFileSync(path+'.html','utf8')
 const files=[path+'.html',...Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g),m=>m[1])]
 for(let f of files){
 const r=await new Promise(resolve=>listeners.fetch({request:{method:'GET',url:scope+f},respondWith:resolve}))
 assert.equal(r,fs.readFileSync(f,'utf8'),f)
 }
 }
 console.log('OK · caché sin red, 6 páginas y todas las referencias locales')
}
test().catch(e=>{console.error(e);process.exitCode=1})
