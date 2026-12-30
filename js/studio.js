const today=()=>dk(new Date()), day=(n=0,d=today())=>{let x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return dk(x)}, short=d=>new Date(d+'T12:00').toLocaleDateString('es-UY',{day:'numeric',month:'short'}), monday=()=>day(-((new Date().getDay()+6)%7))
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const round=x=>Math.round(x*100)/100, fmt=x=>round(x).toLocaleString('es-UY'), sum=a=>a.reduce((t,x)=>t+x,0), avg=a=>a.length?sum(a)/a.length:null, clamp=x=>Math.max(0,Math.min(100,x))
function db(){
 let b=S.data.studio??={}
 b.plan??={start:65,goal:80,rate:250,kcal:2900,p:130,c:415,f:80}
 for(let k of ['days','configs','measures','menus']) b[k]??={}
 b.foods??=[]
 return b
}
const plan=()=>db().plan, logDay=d=>db().days[d]??={items:[]}, commit=()=>{sv(S.data);render()}
const btn=(t,a,c='soft')=>'<button type="button" class="'+c+'" onclick="'+esc(a)+'">'+t+'</button>', box=(s,c='')=>'<section class="panel '+c+'">'+s+'</section>', row=(a,b)=>'<div class="line"><div>'+a+'</div><div>'+b+'</div></div>', hint=t=>'<p class="hint">'+t+'</p>', title=t=>'<h2>'+t+'</h2>', bar=(v,m,col='var(--lime)')=>'<div class="track"><i style="background:'+col+';width:'+clamp(v/m*100)+'%"></i></div>'
const inp=(k,t,v='',type='number',attrs='')=>'<label>'+t+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+(type==='number'?'step="any" inputmode="decimal" min="0" ':'')+attrs+'></label>'
const select=(k,t,values,v)=>'<label>'+t+'<select name="'+k+'">'+values.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const grid=s=>'<div class="duo">'+s+'</div>'
const sheet=document.createElement('dialog');sheet.className='studio';document.body.append(sheet)
function form(title,body,save,action='Guardar'){
 sheet.innerHTML='<form>'+row('<h2>'+esc(title)+'</h2>',btn('×','sheet.close()','close'))+body+(save?'<button class="prime full">'+action+'</button>':'')+'</form>'
 sheet.querySelector('form').onsubmit=async e=>{
  e.preventDefault();if(!save)return
  const f=e.target,o=Object.fromEntries(new FormData(f))
  for(let el of f.elements)if(el.type==='number'&&el.name&&el.value!=='')o[el.name]=+el.value
  try{if(await save(o,f)===false)return;sheet.close();commit()}catch(err){alert(err.message)}
 }
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function editPlan(){
 const p=plan()
 form('Tus objetivos',grid(Object.entries({start:'Inicio · kg',goal:'Meta · kg',rate:'Ganancia · g/sem',kcal:'Energía · kcal',p:'Proteína · g',c:'Carbos · g',f:'Grasa · g',sessions:'Días de gym / sem'}).map(([k,t])=>inp(k,t,k==='sessions'?S.data.goals.weeklySessions:p[k],'number','required')).join(''))+hint('Las calorías son una referencia inicial. Podés ajustar los macros por separado.'),o=>{
 if(o.goal<=o.start||Object.values(o).some(v=>v<=0)||o.sessions>7||!Number.isInteger(o.sessions))throw Error('Revisá las metas. El peso final debe superar al inicial y los días deben ser de 1 a 7.')
 S.data.goals.weeklySessions=o.sessions;delete o.sessions
 if(o.kcal!==p.kcal){recordBase(p.kcal,o.kcal);db().review=today()}
 db().plan=o
 })
}
function studioHeader(){
 return '<div class="hdr"><div class="logo"><i></i>IRON<span>LOG</span></div><div class="hdr-right">'+btn('↗ '+_cachedStreak+' d',"gT('motivation')")+btn(IC.gear+'<span class="sr-only">Ajustes</span>',"gT('config')",'gear')+'</div></div>'
}
const ico=d=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
function studioNav(t){
 return '<nav class="nav">'+[['home','Inicio',ico('M3 10L12 3L21 10V21H15V14H9V21H3Z')],['calendar','Entrenar',IC.exs],['food','Nutrición',ico('M4 3V9Q7 13 10 9V3M7 3V21M19 21V3Q13 7 15 14H19')],['progress','Progreso',IC.stat],['body','Mi físico',ico('M8 4Q12 7 16 4L21 8L18 11L16 10L17 21H7L8 10L6 11L3 8Z')]].map(([k,n,i])=>btn(i+'<span class="nl">'+n+'</span>',"gT('"+k+"')",'nb '+(t===k||t==='exercises'&&k==='calendar'?'on':''))).join('')+'</nav>'
}
function studioContent(t,w){
 const headings={progress:'Progreso',body:'Mi físico',food:'Nutrición',calendar:'Entrenar',exercises:'Ejercicios',motivation:'Logros',config:'Ajustes'}
 const sub=t==='calendar'?btn('Ejercicios',"gT('exercises')"):t==='exercises'?btn('Volver',"gT('calendar')"):t==='config'?btn('Mis metas','editPlan()'):t==='progress'?btn('Logros',"gT('motivation')"):btn('Objetivos','editPlan()')
 return '<div class="studio">'+(t==='home'?dashboard():row('<h1>'+headings[t]+'</h1>',sub)+({calendar:()=>rCal(w),exercises:rExTab,progress:rProg,motivation:rMotivation,config:()=>box(row(title('Datos y privacidad'),btn('Exportar','exportData()'))+hint('Los registros se guardan en este navegador. Las fotos se guardan por separado y quedan fuera de la exportación.'))+rConfig(),food:foodPage,body:bodyPage}[t]||dashboard)())+'</div>'
}
function recordBase(oldValue,newValue){
 const b=db()
 b.kcalHistory??={'0001-01-01':oldValue}
 b.kcalHistory[today()]=newValue
}
function baseFor(d){
 const history=db().kcalHistory||{}
 const date=Object.keys(history).filter(k=>k<=d).sort().at(-1)
 return history[date]??plan().kcal
}
function weekBalance(now=today()){
 const start=day(-((new Date(now+'T12:00').getDay()+6)%7),now)
 const days=Array.from({length:7},(_,i)=>day(i,start))
 const past=days.filter(k=>k<now).map(k=>({date:k,kcal:totals(k).kcal,base:baseFor(k),skip:!!db().days[k]?.omitBalance}))
 const counted=past.filter(x=>x.kcal>0&&!x.skip)
 const gap=round(sum(counted.map(x=>x.base-x.kcal))),remaining=7-past.length
 const base=baseFor(now),limit=Math.min(200,Math.floor(base*.1)),raw=Math.round(gap/remaining)
 const change=Math.max(-limit,Math.min(limit,raw))
 const on=db().balanceOn!==false
 return {start,days,past,counted,gap,remaining,base,limit,raw,change,on,target:base+(on?change:0),budget:sum(days.map(baseFor))}
}
function dailyEnergy(d){
 const w=weekBalance()
 return d>=today()&&d<=w.days[6]?w.target:baseFor(d)
}
function toggleWeek(){db().balanceOn=db().balanceOn===false;commit()}
function omitDay(d){
 let x=logDay(d);x.omitBalance=!x.omitBalance;commit()
 const details=document.querySelector('.weekDetails');if(details)details.open=true
}
function balancePanel(compact=false){
 const w=weekBalance(),signed=x=>(x>0?'+':'')+fmt(x),end=w.days[6]
 const note=!w.on?'Usás la meta base.':!w.counted.length?'La compensación empieza con el primer día registrado de esta semana.':!w.gap?'Estás al día con tu objetivo.':fmt(Math.abs(w.gap))+' kcal '+(w.gap>0?'por debajo':'por encima')+' de la meta hasta ayer. '+signed(w.change)+' kcal por día hasta el domingo.'
 const main=row('<div class="cap">Balance semanal</div>',btn(w.on?'Desactivar':'Activar','toggleWeek()'))+
 row('<b>'+fmt(w.target)+' kcal hoy</b>','Base · '+fmt(w.base))+hint(note)+
 (w.on&&Math.abs(w.raw)>w.limit?hint('Ajuste limitado a '+w.limit+' kcal por día. El saldo no pasa a otra semana.'):'')
 if(compact)return box(main+btn('Ver semana',"foodDate=today();gT('food')",'soft full'))
 return box(main+'<details class="weekDetails"><summary>'+short(w.start)+' – '+short(end)+' · '+fmt(w.budget)+' kcal</summary>'+
 hint('Se reparte la diferencia de los días anteriores con registro entre hoy y el domingo. Los días en blanco se ignoran. Excluí los que estén incompletos.')+
 w.past.map(x=>row(short(x.date)+hint(x.kcal?fmt(x.kcal)+' de '+fmt(x.base)+' kcal':'Sin registro'),x.kcal?btn(x.skip?'Incluir':'Excluir',"omitDay('"+x.date+"')"):'—')).join('')+
 row('Días restantes, incluido hoy',w.remaining)+hint('Se recalcula cada día. Solo cambia la referencia temporal de calorías. Los macros y la meta base se mantienen.')+'</details>')
}
function energy(d){
 let p={...plan(),kcal:dailyEnergy(d)},v=totals(d),pct=clamp(v.kcal/p.kcal*100)
 return box(row('<div class="cap">Energía diaria</div><div class="big">'+fmt(Math.round(v.kcal))+' <small>/ '+fmt(p.kcal)+' kcal</small></div>'+hint(Math.abs(Math.round(p.kcal-v.kcal))+' kcal '+(v.kcal>p.kcal?'sobre la meta':'disponibles')),'<div class="ring" style="--pct:'+pct+'%"><b>'+Math.round(pct)+'%</b></div>')+'<div class="trio">'+['p','c','f'].map((k,i)=>'<div>'+['Proteína','Carbos','Grasa'][i]+'<strong>'+fmt(Math.round(v[k]))+' <small>/ '+p[k]+' g</small></strong>'+bar(v[k],p[k],['var(--lime)','#9cc4ff','#ffac80'][i])+'</div>').join('')+'</div>','energy')
}
function goDate(d){let date=new Date(d+'T12:00');S.sel=d;S.cal={m:date.getMonth(),y:date.getFullYear()};gT('calendar')}
function dashboard(){
 let d=today(),p=plan(),w=S.data.workouts,h=weightStats(),days=Array.from({length:7},(_,i)=>day(i,monday())),done=days.filter(k=>k<=d&&w[k]?.some(e=>e.sets.some(s=>s.done)))
 let next=Array.from({length:8},(_,i)=>day(i)).find(k=>!done.includes(k)&&(templatesForDate(k,S.data.templates).length||w[k]?.length))
 let recovery=Object.entries(calcRecovery(w)).filter(([m,v])=>v.lastDate!==null)
 let pr=Object.keys(w).filter(k=>k<=d).sort().reverse().flatMap(k=>w[k].filter(e=>e.sets.some(strengthSet)).map(e=>({k,n:e.name,r:Math.max(...e.sets.filter(strengthSet).map(s=>e1rm(s.weight,s.reps)))}))).filter((e,i,a)=>e.r>0&&a.slice(i+1).some(x=>x.n===e.n)&&!a.slice(i+1).some(x=>x.n===e.n&&x.r>=e.r))[0]
 return row('<div><div class="cap">'+new Date().toLocaleDateString('es-UY',{weekday:'long',day:'numeric',month:'long'})+'</div><h1>Tu día</h1></div>',btn('Objetivos','editPlan()'))+
 box('<div class="cap">Camino a '+p.goal+' kg</div><div class="big">'+fmt(h.last)+' <small>kg '+(h.count?'':'iniciales')+'</small></div>'+bar(h.last-p.start,p.goal-p.start)+row('Media 7 días · '+(h.mean?fmt(h.mean)+' kg':'—'),btn('+ Peso','weigh()'))+hint(h.eta)+stagePanel(true),'hero')+
 energy(d)+btn('+ Agregar comida','foodDate=today();addFood()','prime full')+balancePanel(true)+
 box(row(title('Esta semana'),'<b>'+done.length+' / '+S.data.goals.weeklySessions+' días</b>')+'<div class="week">'+days.map((k,i)=>btn('LMXJVSD'[i]+'<b>'+(done.includes(k)?'✓':+k.slice(-2))+'</b>',"goDate('"+k+"')",done.includes(k)?'hit':k===d?'now':'')).join('')+'</div>'+hint(next?'Próximo · '+short(next)+' · '+esc(templatesForDate(next,S.data.templates)[0]?.name||'Sesión programada'):'Sin sesiones pendientes en el calendario.')+btn('Ver entrenamiento  →',"goDate('"+(next||d)+"')",'prime full'))+
 box(title('Rendimiento')+hint(pr?'Último récord estimado · '+esc(pr.n)+' · '+pr.r+' kg (1RM) · '+short(pr.k):'Tus nuevos récords aparecerán al superar una sesión previa.')+hint(recovery.length?'Recuperación estimada · '+recovery.map(([m,v])=>esc(m)+' '+v.pct+'%').join(' · '):'Registrá series para estimar tu recuperación.')+btn('Ver progreso',"gT('progress')"))
}


// Mantener el día seleccionado si el usuario estaba editando una fecha histórica.
let shownDay=today()
function rollDay(){
 const next=today()
 if(next===shownDay||sheet.open||S.modal||document.activeElement?.matches('input,textarea,select'))return
 if(foodDate===shownDay)foodDate=next
 if(S.sel===shownDay){S.sel=next;S.cal={m:new Date().getMonth(),y:new Date().getFullYear()}}
 shownDay=next;render()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollDay()})
setInterval(rollDay,60000)
