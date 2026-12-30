const groups=['Pecho superior','Pecho medio','Pecho inferior','Dorsales','Trapecios','Espalda media','Lumbar','Deltoide anterior','Deltoide lateral','Deltoide posterior','Bíceps','Braquial','Tríceps largo','Tríceps lateral','Tríceps medial','Cuádriceps','Femorales','Aductores','Glúteo mayor','Glúteo medio','Gastrocnemio','Sóleo','Recto abdominal','Oblicuos','Flexores','Extensores','Otros']
const setKinds=['Normal','Calentamiento','Dropset','Superserie','Al fallo','Unilateral','Asistida','Lastrada','Tiempo','Aproximación','Top set','Back-off']
const kind=s=>s.dropSet?'Dropset':s.warmUp?s.meta?.kind==='Aproximación'?'Aproximación':'Calentamiento':s.meta?.kind||'Normal'
const valid=s=>s.done&&!s.warmUp&&!s.dropSet&&s.reps>0, regular=s=>!s.warmUp&&!s.dropSet
const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const exerciseByName=new Map(EDB.map(e=>[e.n,e]))
function matchesExercise(e,muscle,query){
 if(muscle!=='Todos'&&e.m!==muscle&&!(muscle==='Personalizado'&&e.custom))return false
 const key=norm([e.n,e.q,e.m,e.alias||'',groups[e.zone]||''].join(' '))
 return norm(query.trim()).split(/\s+/).every(part=>key.includes(part))
}
function configFor(e){
 const info=exerciseByName.get(e.name)
 let n=norm(e.name),iso=/lateral|pajaro|gemelo|pantorrilla/.test(n),heavy=/banca|sentadilla|peso muerto/.test(n)
 let primary=([[/inclinado.*press|press.*inclin/,0],[/fondos|declinado/,2],[/remo/,5],[/peso muerto rumano|femoral/,16],[/encogimiento.*hombro/,4],[/lateral.*polea|elevaciones laterales/,8],[/posterior|reverse|pajaros|face pull/,9],[/martillo/,11],[/aductor/,17],[/oblicuo/,23],[/abduccion/,19],[/soleo|talones sentado/,21]].find(([r])=>r.test(n))?.[1])??({Pecho:1,Espalda:3,Hombros:7,Biceps:10,Triceps:13,Piernas:15,Gluteos:18,Pantorrillas:20,Core:22,Antebrazos:24}[e.muscle]??26)
 let secondary=/press.*(banca|inclina|pecho)|chest press/.test(n)?[7,13]:/remo|jalon al pecho|dominada/.test(n)?[10]:/sentadilla|prensa/.test(n)?[18]:[]
 if(info?.zone!=null){
  primary=info.zone;secondary=info.secondary
  iso=[8,9,20,21,24,25].includes(primary)
 }
 return {min:iso?12:heavy?6:8,max:iso?20:heavy?10:12,sets:3,rir:1,inc:info?.inc??getIncrement(e.name),bar:0,target:0,method:'Por ejercicio',unit:info?.kind==='Asistida'?'Asistencia':'Total',primary:groups[primary],secondary:secondary.map(i=>groups[i]),...db().configs[e.name]}
}
const currentEx=i=>S.data.workouts[S.sel][i], indexEx=e=>S.data.workouts[S.sel].indexOf(e)
function exerciseSettings(i){
 let e=currentEx(i),p=configFor(e)
 form(e.name,grid(Object.entries({sets:'Series objetivo',min:'Mínimo · reps',max:'Máximo · reps',rir:'RIR objetivo',inc:'Salto · kg',bar:'Barra · kg',target:'Meta · kg'}).map(([k,t])=>inp(k,t,p[k],'number','required')).join(''))+
 select('method','Progresión',['Por ejercicio','Por serie'],p.method)+select('unit','Peso registrado',['Total','Por mancuerna','Ambas mancuernas','Solo discos','Lastre','Asistencia'],p.unit)+select('primary','Zona principal',groups,p.primary)+'<details><summary>Zonas secundarias</summary>'+groups.map((g,j)=>'<label class="check"><input type="checkbox" name="ind" value="'+j+'" '+(p.secondary.includes(g)?'checked':'')+'>'+g+'</label>').join('')+'</details>'+hint('Si aumentás la meta, se agregan las series faltantes. No se eliminan las existentes.'),(o,f)=>{
 if(!o.min||o.min>o.max||!o.inc||o.sets<1||o.sets>40||o.rir>10||![o.sets,o.min,o.max,o.rir].every(Number.isInteger))throw Error('Revisá el rango, salto, RIR y cantidad de series.')
 o.secondary=new FormData(f).getAll('ind').map(j=>groups[j]).filter(g=>g!==o.primary);delete o.ind
 db().configs[e.name]=o
 while(e.sets.filter(regular).length<o.sets)e.sets.push({weight:e.sets.at(-1)?.weight||0,reps:o.min,done:false})
 })
}
function setEdit(i,j){
 let s=currentEx(i).sets[j],m=s.meta||{}
 form('Serie '+(j+1),select('kind','Tipo de serie',setKinds,kind(s))+grid(inp('weight','Carga · kg',s.weight,'number','required')+inp('reps','Reps o segundos',s.reps,'number','required')+inp('rir','RIR opcional',s.rir,'number','max="10"'))+select('side','Lado',['Ambos','Izquierdo','Derecho'],m.side)+inp('note','Pareja de superserie, bloques o notas',m.note,'text')+hint('En series asistidas anotá los kg de ayuda. En las lastradas, el peso añadido.'),o=>{
 if(!o.reps||!Number.isInteger(o.reps))throw Error('Indicá repeticiones o segundos enteros.')
 s.weight=o.weight;s.reps=o.reps;s.warmUp=['Calentamiento','Aproximación'].includes(o.kind);s.dropSet=o.kind==='Dropset';s.meta={kind:o.kind,note:o.note,side:o.side}
 if(o.rir===''&&o.kind!=='Al fallo')delete s.rir;else s.rir=o.kind==='Al fallo'?0:o.rir
 })
}
function historyFor(e,d=S.sel){
 return Object.keys(S.data.workouts).filter(k=>k<d).sort().reverse().map(k=>({date:k,sets:S.data.workouts[k].filter(x=>x.name===e.name).flatMap(x=>x.sets.filter(valid))})).filter(x=>x.sets.length)
}
function suggest(e,i){
 const s=e.sets[i];if(!regular(s)||kind(s)==='Tiempo')return null
 let p=configFor(e),hist=historyFor(e).slice(0,3),id=e.sets.slice(0,i).filter(regular).length,a=hist[0]?.sets||[],last=a[id]
 if(!last||kind(last)==='Tiempo'||(kind(s)==='Unilateral'&&s.meta?.side!==last.meta?.side)||(kind(last)==='Asistida')!==(kind(s)==='Asistida'))return null
 const solo=p.method==='Por serie', arr=solo?[last]:a,assist=kind(s)==='Asistida'||p.unit==='Asistencia',w=last.weight
 const low=xs=>solo?xs[id]?.reps<p.min:xs[0]?.reps<p.min||xs.filter(x=>x.reps<p.min).length>xs.length/2
 let fail=hist.filter(h=>low(h.sets)).length,top=arr.every(x=>x.reps>=p.max&&(x.rir==null||x.rir>=p.rir))&&(solo||a.length>=p.sets)
 if(assist&&w===0)return null
 let change=top?1:low(a)&&(fail>=2||arr[0].reps<=p.min-2)?-1:0
 if(!assist&&w===0&&!["Lastrada"].includes(kind(s)))return null
 let next=round(Math.max(0,w+change*p.inc*(assist?-1:1)))
 let why=top?'Tope y esfuerzo objetivo alcanzados':change<0?'Por debajo del mínimo en '+fail+' de '+hist.length+' sesiones':low(a)?'Repetí la carga':'Completá el rango con el RIR objetivo'
 if(change>0&&!assist&&w&&p.inc/w>.2&&last.reps<p.max+3){change=0;next=w;why='Salto superior al 20 %. Sumá reps o usá microcargas'}
 return {weight:next,reps:next!==w?p.min:Math.max(1,Math.min(last.reps+1,p.max+(why.startsWith('Salto')?3:0))),type:next>w?'weight_up':next<w?'down':'same',reason:why}
}
function coachHead(e){
 let p=configFor(e),s=e.sets.map((_,i)=>suggest(e,i)).find(Boolean)
 return row('<b>'+p.sets+' × '+p.min+'–'+p.max+' · RIR '+p.rir+'</b>',btn('Configurar','exerciseSettings('+indexEx(e)+')'))+hint(esc(p.unit)+' · '+esc(p.primary)+(p.target?' · Meta '+p.target+' kg':'')+(s?'<br>'+s.reason:''))+(e.sets.some(x=>x.warmUp)||!e.sets[0]?.weight?'':btn('+ Calentamiento','warmUpFor('+indexEx(e)+')'))
}
function setDetails(e,i){
 let s=e.sets[i],prev=regular(s)&&historyFor(e)[0]?.sets[e.sets.slice(0,i).filter(regular).length],m=s.meta||{},diff=prev?s.reps-prev.reps:0
 const previous=prev?'Antes '+prev.weight+' × '+prev.reps+(s.done&&prev.weight===s.weight?' · '+(diff>0?'+':'')+diff:''):''
 const details=[previous,m.side!=='Ambos'&&m.side,esc(m.note),kind(s)==='Tiempo'&&s.reps+' segundos'].filter(Boolean)
 return details.length?'<div class="setinfo">'+details.join(' · ')+'</div>':'' 
}
function volume(a,p){return round(sum(a.filter(s=>!['Tiempo','Asistida'].includes(kind(s))&&p.unit!=='Asistencia').map(s=>(s.weight+(p.unit==='Solo discos'?p.bar:0))*s.reps*(p.unit==='Por mancuerna'&&kind(s)!=='Unilateral'?2:1))))}
function summary(w){
 if(!w.some(e=>e.sets.some(valid)))return ''
 let now=0,before=0,delta=0,stuck=getStagnantExercises(Object.fromEntries(Object.entries(S.data.workouts).filter(([k])=>k<=S.sel)))
 let rows=w.map(e=>{
 let p=configFor(e),a=e.sets.filter(valid),h=historyFor(e),b=h[0]?.sets||[]
 if(!a.length)return ''
 let v=volume(a,p),old=volume(b,p),reps=x=>sum(x.filter(s=>kind(s)!=='Tiempo').map(s=>s.reps)),r=reps(a)-reps(b)
 now+=v;before+=old;delta+=r
 let best=x=>Math.max(0,...x.filter(s=>!['Tiempo','Asistida'].includes(kind(s))).map(s=>e1rm(s.weight,s.reps)))
 return '<details><summary>'+esc(e.name)+' · '+a.length+' series</summary>'+hint((b.length?short(h[0].date)+' → sesión elegida':'Primer registro')+' · '+fmt(old)+' → '+fmt(v)+' kg')+a.map((s,j)=>row('Serie '+(j+1),(b[j]?b[j].weight+' × '+b[j].reps:'—')+' → '+s.weight+' × '+s.reps)).join('')+hint((b.length&&best(a)>best(h.flatMap(x=>x.sets))?'Nuevo récord estimado. ':'')+(stuck[e.name]?'Posible estancamiento. ':'')+(a.length>=p.sets&&a.every(x=>x.reps>=p.max&&(x.rir??p.rir)>=p.rir)?'Revisá el próximo salto de carga.':'Completá el rango antes de subir.'))+'</details>'
 }).join('')
 return box(title('Comparación de sesión')+hint('Volumen externo frente al último día de cada ejercicio. Solo series de trabajo completadas.')+row(fmt(before)+' → '+fmt(now)+' kg',(before?fmt((now/before-1)*100)+' % · ':'')+(delta>0?'+':'')+delta+' reps')+rows)
}
function muscleReport(){
 let a=groups.map(g=>({g,d:0,i:0}))
 for(let [k,w] of Object.entries(S.data.workouts))if(k>=monday()&&k<=today())for(let e of w){
 let p=configFor(e),n=e.sets.filter(valid).length
 a.forEach(x=>{if(p.primary===x.g)x.d+=n;else if(p.secondary.includes(x.g))x.i+=n})
 }
 return box('<details><summary>Volumen por zona · esta semana</summary>'+hint('Series directas / indirectas estimadas. Editá la asignación en cada ejercicio.')+a.sort((x,y)=>y.d-x.d).map(x=>row(x.g,x.d+' / '+x.i)+bar(x.d,Math.max(12,x.d+x.i))).join('')+'</details>')
}
function initialSets(e){
 const saved=historyFor(e)[0]?.sets, p=configFor(e),mode=exerciseByName.get(e.name)?.kind
 if(e.sets?.length)return e.sets.map(s=>({...s,done:false}))
 let n=db().configs[e.name]?p.sets:saved?.length||p.sets
 return Array.from({length:n},(_,i)=>{
  let s=saved?.[i]
  return {weight:s?.weight||0,reps:s?.reps||(mode==="Tiempo"?30:p.min),done:false,meta:s?.meta?{...s.meta}:mode?{kind:mode}:undefined}
 })
}
function strengthSet(s){return valid(s)&&!['Tiempo','Asistida'].includes(kind(s))}
function warmUpFor(i){
 const e=currentEx(i),p=configFor(e),w=e.sets[0]?.weight
 if(!w||e.sets.some(s=>s.warmUp))return
 const a=generateWarmups(w,e.name)
 a.forEach(s=>s.weight=round(Math.floor(s.weight/p.inc)*p.inc))
 let unique=a.filter((s,j)=>s.weight>0&&a.findIndex(x=>x.weight===s.weight)===j);if(!unique.length)return tst('No hay carga intermedia con este salto');e.sets.unshift(...unique)
 commit()
}
