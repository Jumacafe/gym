const vm=require('vm'),fs=require('fs'),assert=require('assert')
process.env.TZ='America/Montevideo'
const app={querySelector:()=>null,removeAttribute(){}},ctx={assert,console,Date,document:{createElement:()=>({}),body:{append(){}},addEventListener(){},getElementById:k=>k==='app'?app:null,querySelector:()=>null},navigator:{},location:{pathname:'/index.html'},localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]}},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},alert:console.log}
ctx.window=ctx;vm.createContext(ctx)
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/[^"]+)"/g))vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})
vm.runInContext("assert.equal(S.tab,'home');console.log(baseFoods.length,new Set(baseFoods.map(x=>x.name)).size)",ctx)
vm.runInContext(fs.readFileSync('tests/cases.cjs','utf8').split('let fake=')[0],ctx)
vm.runInContext(fs.readFileSync('tests/food.cjs','utf8'),ctx)
vm.runInContext(`
S.data=defaultData()
assert.equal(stageList().length,5)
saveStages(['77','67.5','70']);commit();S.data=ld()
assert.equal(stageList().join(','),'67.5,70,77')
assert.throws(()=>saveStages([70,70]))
assert.throws(()=>saveStages([81]))
S.data.bodyWeight=[{date:today(),kg:68}]
assert(stagePanel(true).includes('70 kg'))
assert(stagePanel().includes('✓'))
assert(!dashboard().includes('Sueño'))
assert.equal((foodPage().match(/class="mealBlock"/g)||[]).length,7)
console.log('OK metas y comidas')
`,ctx)
vm.runInContext(`
S.data=defaultData()
let wed='2026-12-30',mon='2026-12-28'
function setC(d,v){logDay(d).items=[{food:{kcal:v},g:100,meal:'Almuerzo'}]}
setC(mon,2400)
assert.equal(weekBalance(wed).target,3000)
assert.equal(weekBalance(wed).budget,20300)
assert.equal(weekBalance(wed).remaining,5)
setC(wed,1700);assert.equal(weekBalance(wed).target,3000)
setC(mon,3400);assert.equal(weekBalance(wed).target,2800)
logDay(mon).omitBalance=true;assert.equal(weekBalance(wed).target,2900)
assert.equal(weekBalance('2027-01-03').target,3100)
assert.equal(weekBalance('2027-01-04').target,2900)
toggleWeek();assert.equal(weekBalance('2027-01-03').target,2900)
S.data.bodyWeight=[{date:today(),kg:66}]
assert(stagePanel(true).includes('40 % del tramo'))
S.data.bodyWeight[0].kg=67.5
assert(stagePanel(true).includes('0 % del tramo')&&stagePanel(true).includes('70 kg'))
recordBase(2900,3050);plan().kcal=3050
assert.equal(baseFor(day(-1)),2900);assert.equal(baseFor(today()),3050)
console.log('OK weekly')
`,ctx)
vm.runInContext(`
assert.equal(EDB.length,340)
assert.equal(new Set(EDB.map(e=>e.id)).size,340)
assert.equal(new Set(EDB.map(e=>norm(e.n))).size,340)
S.data=defaultData()
S.pf={q:'',muscle:'Todos'}
const cat=rExTab(),picker=rModal({type:'picker'})
for(const e of EDB.slice(239)){
 assert(cat.includes(e.n)&&picker.includes(e.n),e.n)
 assert(MUSCLES.includes(e.m)&&e.tip&&groups[e.zone])
 let ex={name:e.n,muscle:e.m,dbId:e.id,id:uid()}
 ex.sets=initialSets(ex)
 assert.equal(configFor(ex).primary,groups[e.zone])
 if(e.kind)assert.equal(kind(ex.sets[0]),e.kind)
 ;(S.data.workouts[today()]??=[]).push(ex)
}
sv(S.data);assert.deepEqual(ld().workouts[today()].map(x=>x.name),EDB.slice(239).map(e=>e.n))
assert(EDB.some(e=>matchesExercise(e,'Piernas','bulgara smith')))
assert.equal(EDB.filter(e=>matchesExercise(e,'Antebrazos','')).length,10)
assert(EDB.some(e=>matchesExercise(e,'Pecho','chest press')))
console.log('OK · 340 IDs, catálogo, selector, búsquedas y guardado de 101 ejercicios nuevos')
`,ctx)
