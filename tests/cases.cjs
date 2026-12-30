assert.equal(dk(new Date('2026-12-30T01:59:59Z')),'2026-12-29')
for(let t of ['home','calendar','exercises','progress','food','body','motivation','config']){
 gT(t);console.log(t,document.getElementById('app').innerHTML.length)
}
goDate(today());window._ctx={ctx:'calendar'};pickEx('e1','Press Banca','Pecho')
let ex=currentEx(0);assert.equal(ex.sets.length,3)
let mock=(r,rir=2)=>{S.data.workouts[day(-1)]=[{...ex,sets:r.map(reps=>({weight:50,reps,rir,done:true}))}]}
mock([10,9,8]);assert.equal(suggest(ex,0).weight,50)
mock([10,10,10]);assert(suggest(ex,1).weight>50)
mock([10,10,10],0);assert.equal(suggest(ex,1).weight,50)
mock([4,3,2]);assert(suggest(ex,0).weight<50)
let a=S.data.workouts[day(-1)][0].sets
a.unshift({weight:5,reps:22,warmUp:true,done:true});a.push({weight:20,reps:12,dropSet:true,done:true})
assert.equal(historyFor(ex)[0].sets.length,3)
ex.sets[0].rir=0;ex.sets[0].meta={kind:'Unilateral',side:'Derecho'};ex.sets[0].weight=50
togSet(ex.id,0)
assert.equal(ld().workouts[today()][0].sets[0].meta.side,'Derecho')
for(let i=-14;i<0;i++){logDay(day(i)).items.push({g:100,food:{name:'Prueba',kcal:2900},meal:'Cena'});S.data.bodyWeight.push({date:day(i),kg:65})}
assert.equal(review().d,200);applyReview(true);assert.equal(ld().studio.plan.kcal,3100);assert(!review().d)
logDay(today()).items.push({food:foods()[0],g:150,meal:'Cena'})
assert.equal(totals(today()).kcal,540)
S.data.templates=[{name:'Rutina',id:'aa',days:[1],exercises:[{name:'Custom',sets:[{weight:20,reps:10},{weight:20,reps:10}]}]}]
commit();S.data=ld();assert.equal(S.data.templates[0].exercises[0].sets.length,2)
for(let t of ['home','calendar','exercises','progress','food','body','motivation','config']){
 gT(t);let s=document.getElementById('app').innerHTML
 for(let m of s.matchAll(/on(?:click|change)="([^"]+)"/g))new Function(m[1].replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&'))
 console.log(t,s.length)
}
for(let k of setKinds){
 const s={weight:2,reps:8,done:true,meta:{kind:k,note:'test'},rir:0,warmUp:k==='Calentamiento'||k==='Aproximación',dropSet:k==='Dropset'}
 assert.equal(kind(unpackSet(packSet(s))),k)
}
const old=S.data
S.data=defaultData()
let origForm=form,save
form=(t,b,cb)=>{save=cb}
weigh();save({date:today(),kg:65.8});assert.equal(weightStats().last,65.8)
measure();save({date:today(),m0:81});assert.equal(db().measures[today()].m0,81)
