const weights=()=>S.data.bodyWeight.filter(x=>x.date<=today()).sort((a,b)=>a.date.localeCompare(b.date))
function stageList(){
 const p=plan()
 return (db().stages??Array.from({length:5},(_,i)=>round(p.start+(p.goal-p.start)*(i+1)/6))).filter(x=>x>p.start&&x<p.goal)
}
function stageField(v=''){
 return '<div class="stageField">'+inp('stage','Peso · kg',v,'number','required')+btn('Quitar',"this.closest('.stageField').remove()")+'</div>'
}
function saveStages(values){
 const p=plan(),a=values.map(x=>round(Number(x)))
 if(a.some(x=>!Number.isFinite(x)||x<=p.start||x>=p.goal))throw Error('Cada submeta debe estar entre '+fmt(p.start)+' y '+fmt(p.goal)+' kg.')
 if(new Set(a).size!==a.length)throw Error('Hay dos submetas con el mismo peso.')
 db().stages=a.sort((a,b)=>a-b)
}
function editStages(){
 const p=plan()
 form('Submetas de peso',hint('Elegí los pasos entre '+fmt(p.start)+' y '+fmt(p.goal)+' kg. Se ordenan al guardar.')+'<div id="stageFields">'+stageList().map(stageField).join('')+'</div>'+btn('+ Agregar submeta','addStageField()','soft full'),(o,f)=>saveStages(new FormData(f).getAll('stage')))
}
function addStageField(){
 const list=sheet.querySelector('#stageFields')
 list.insertAdjacentHTML('beforeend',stageField())
 list.lastElementChild.querySelector('input').focus()
}
function stagePanel(compact=false){
 const p=plan(),a=stageList(),h=weights(),start=p.start,current=h.at(-1)?.kg??start
 const reached=x=>h.find(v=>v.kg>=x)
 const upcoming=a.find(x=>!reached(x)),target=upcoming??p.goal
 const prev=a.filter(x=>x<target).at(-1)??start
 const text=current>=p.goal?'Meta alcanzada':(upcoming?'Próxima submeta · ':'Meta final · ')+fmt(target)+' kg'
 const head=row('<b>'+text+'</b>',btn('Submetas','editStages()'))
 const percent=clamp(round(100*(current-prev)/(target-prev)))
 const track=row('<strong>'+fmt(percent)+' % del tramo</strong>',fmt(Math.max(0,round(target-current)))+' kg restantes')+bar(current-prev,target-prev,'#9cc4ff')+row('<small>'+fmt(prev)+' kg</small>','<small>'+fmt(target)+' kg</small>')
 if(compact)return '<div class="stageNext">'+head+track+'</div>'
 return box(row(title('Submetas de peso'),btn('Editar','editStages()'))+'<b>'+text+'</b>'+track+hint('Cada submeta se marca al alcanzarla en un pesaje.')+a.map(x=>{
  const hit=reached(x)
  return '<div class="stageItem '+(hit?'reached':x===upcoming?'upcoming':'')+'"><b>'+fmt(x)+' kg</b><span>'+(hit?'✓ '+short(hit.date):x===upcoming?'Próxima':'Pendiente')+'</span></div>'
 }).join(''))
}
function weightStats(){
 let a=weights(),p=plan(),last=a.at(-1)?.kg??p.start,week=n=>a.filter(x=>x.date>=day(n-6)&&x.date<=day(n)).map(x=>x.kg),recent=week(0),prev=week(-7)
 let mean=avg(recent),gain=recent.length>=4&&prev.length>=4?round((mean-avg(prev))*1000):null,rate=gain??p.rate
 let eta=last>=p.goal?'Meta alcanzada':rate>0?'Meta estimada · '+new Date(day(Math.ceil((p.goal-last)*7000/rate))+'T12:00').toLocaleDateString('es-UY')+(gain==null?' al ritmo elegido':' al ritmo actual'):'Sin proyección con esta tendencia'
 return {last,count:a.length,mean,gain,eta}
}
function review(){
 const p=plan(),dates=Array.from({length:14},(_,i)=>day(i-14)),a=weights(),count=ds=>a.filter(x=>ds.includes(x.date)).map(x=>x.kg),before=count(dates.slice(0,7)),now=count(dates.slice(7))
 let calories=dates.filter(k=>!db().days[k]?.omitBalance).map(k=>totals(k).kcal).filter(Boolean)
 if(db().review&&db().review>dates[0])return {msg:'Próxima revisión tras 14 días completos desde el último ajuste.'}
 if(before.length<4||now.length<4||calories.length<12)return {msg:'Revisión de 14 días completos · '+calories.length+'/12 días con comidas y '+before.length+' / '+now.length+' pesajes semanales (mínimo 4 en cada semana).'}
 let kcal=avg(calories),diff=Math.round((avg(now)-avg(before))*1000),msg='Media de '+Math.round(kcal)+' kcal · '+diff+' g/sem. '
 if(now.at(-1)>=p.goal)return {msg:msg+'Llegaste a la meta. Revisá tus objetivos.'}
 if(Math.abs(kcal-p.kcal)>p.kcal*.05)return {msg:msg+'Primero revisá los registros y la constancia con tu meta actual.'}
 let d=diff<0?250:diff<p.rate*.4?200:diff<p.rate*.8?100:diff>p.rate*2?-150:0
 return {msg:msg+(d?'Propuesta de '+(d>0?'+':'')+d+' kcal por día. Confirmá que registraste comidas completas y revisá la cintura. El ajuste modifica también los carbohidratos.':diff>p.rate*1.3?'Vigilá el ritmo y la cintura.':'Mantené las calorías.'),d}
}
function reviewCard(){let v=review();return box(title('Revisión de la meta base')+hint('Cada 14 días se compara tu ritmo de aumento con el objetivo de '+plan().rate+' g por semana. La meta base solo cambia si aceptás el ajuste o editás tus objetivos.')+hint(v.msg)+(v.d?grid(btn('Aceptar '+(plan().kcal+v.d),'applyReview(true)','prime')+btn('Mantener','applyReview(false)')):''))}
function applyReview(ok){let p=plan(),d=review().d;if(!d)return
 if(ok){if(p.c+d/4<=0)return alert('Revisá los macros en Objetivos.');recordBase(p.kcal,p.kcal+d);p.kcal+=d;p.c=round(p.c+d/4)}
 db().review=today();commit()}
function weigh(d=today()){
 let x=weights().find(x=>x.date===d)
 form('Peso corporal',inp('date','Fecha',d,'date','required max="'+today()+'"')+inp('kg','Kilogramos',x?.kg,'number','required max="500"')+hint('Un pesaje por fecha. Si repetís el día, se actualiza el registro.')+(x?btn('Eliminar registro',"deleteWeight('"+d+"')"):''),o=>{
 if(o.kg<30)throw Error('Revisá el peso.')
 S.data.bodyWeight=S.data.bodyWeight.filter(y=>y.date!==o.date&&(!x||y.date!==d)).concat(o).sort((a,b)=>a.date.localeCompare(b.date))
 })
}
function deleteWeight(d){if(confirm('¿Borrar pesaje?')){S.data.bodyWeight=S.data.bodyWeight.filter(x=>x.date!==d);sheet.close();commit()}}
function plot(a,trend=false){
 if(a.length<2)return hint('Con dos registros vas a ver la evolución.')
 let p=plan(),t=d=>Date.parse(d),elapsed=x=>(t(x.date)-t(a[0].date))/86400000,start=a[0].kg
 let projected=a.map(x=>Math.min(p.goal,start+p.rate*elapsed(x)/7000)),mean=a.map(x=>avg(a.filter(y=>y.date<=x.date&&y.date>=day(-6,x.date)).map(y=>y.kg)))
 let real=a.map(x=>x.kg),v=trend?real.concat(projected,mean):real,lo=Math.min(...v)-.1,hi=Math.max(...v)+.1
 const line=(data,c,dash='')=>'<polyline stroke="'+c+'" stroke-width="2.5" stroke-dasharray="'+dash+'" points="'+data.map((y,i)=>[4+elapsed(a[i])/elapsed(a.at(-1))*292,104-(y-lo)/(hi-lo)*98].join(',')).join(' ')+'" fill="none"/>'
 return '<svg viewBox="0 0 300 112" width="100%"><path d="M0 10H300 M0 55H300 M0 103H300" stroke="#344048"/>'+line(real,'#c9fa65')+(trend?line(projected,'#ffad83','4 4')+line(mean,'#91bcff'):'')+'</svg>'+row(short(a[0].date)+' · '+fmt(start),short(a.at(-1).date)+' · '+fmt(real.at(-1)))+(trend?hint('Verde · real &nbsp; Azul · media 7 días &nbsp; Naranja · objetivo desde el primer pesaje'):'')
}
const areas=['Cintura','Cuello','Hombros','Pecho','Bíceps izq.','Bíceps der.','Antebrazo izq.','Antebrazo der.','Muslo izq.','Muslo der.','Pantorrilla izq.','Pantorrilla der.']
function measure(d=today()){
 let m=db().measures[d]||{}
 form('Medidas en cm',inp('date','Día',d,'date','required max="'+today()+'"')+grid(areas.map((k,i)=>inp('m'+i,k,m['m'+i])).join(''))+hint('Para eliminar una medida dejá el campo vacío.'),o=>{
 let date=o.date;delete o.date
 if(Object.values(o).some(Boolean))db().measures[date]=o;else delete db().measures[date]
 })
}
let areaIndex=0,rangeStart='',rangeEnd=''
function bodyPage(){
 let a=weights(),p=plan(),h=weightStats(),dates=Object.keys(db().measures).sort(),m=db().measures,monthly={}
 for(let x of a)(monthly[x.date.slice(0,7)]??=[]).push(x.kg)
 let points=dates.filter(k=>m[k]['m'+areaIndex]).map(date=>({date,kg:m[date]['m'+areaIndex]})),asym=[]
 for(let i=4;i<12;i+=2){let x=m[dates.at(-1)];if(x?.['m'+i]&&x['m'+(i+1)])asym.push(areas[i].split(' ')[0]+' · '+fmt(Math.abs(x['m'+i]-x['m'+(i+1)]))+' cm')}
 let at=d=>a.filter(x=>x.date<=d).at(-1)?.kg,waist=d=>m[dates.filter(k=>k<=d&&m[k].m0).at(-1)]?.m0
 let first=rangeStart||[a[0]?.date,dates[0]].filter(Boolean).sort()[0]||today(),last=rangeEnd||today()
 let compare=f=>[first,last].map(d=>f(d)||'—').join(' → ')
 return box(row('<div class="big">'+fmt(h.last)+' <small>/ '+p.goal+' kg</small></div>',btn('+ Peso','weigh()','prime'))+bar(h.last-p.start,p.goal-p.start)+row('Desde '+p.start+' kg · '+fmt(clamp((h.last-p.start)/(p.goal-p.start)*100))+' %',fmt(Math.max(0,p.goal-h.last))+' kg restantes')+hint(h.eta)+plot(a,true)+row('Promedio 7 días',h.mean?fmt(h.mean)+' kg':'—')+row('Cambio semanal',h.gain==null?'Faltan pesajes':fmt(h.gain)+' g')+
 '<details><summary>Promedios mensuales y pesajes</summary>'+Object.entries(monthly).reverse().map(([k,v])=>row(k,fmt(avg(v))+' kg')).join('')+a.slice().reverse().map(x=>row(x.date+' · '+fmt(x.kg)+' kg',btn('Editar',"weigh('"+x.date+"')"))).join('')+'</details>')+stagePanel()+reviewCard()+
 box(row(title('Medidas'),btn('+ Medir','measure()'))+'<select aria-label="Zona" onchange="areaIndex=this.selectedIndex;render()">'+areas.map((x,i)=>'<option '+(i===areaIndex?'selected':'')+'>'+x+'</option>').join('')+'</select>'+plot(points)+hint('Diferencias izquierda / derecha · '+(asym.join(' · ')||'Faltan pares de medidas'))+'<details><summary>Historial de medidas</summary>'+dates.slice().reverse().map(d=>row(d,btn('Editar',"measure('"+d+"')"))).join('')+'</details>')+
 box(title('Comparar fechas')+grid('<input aria-label="Desde" type="date" value="'+first+'" onchange="rangeStart=this.value;render()"><input aria-label="Hasta" type="date" value="'+last+'" onchange="rangeEnd=this.value;render()">')+hint('Última medición disponible hasta cada fecha.')+row('Peso · kg',compare(at))+row('Cintura · cm',compare(waist))+areas.slice(1).map((x,i)=>{let v=compare(d=>m[Object.keys(m).sort().filter(k=>k<=d&&m[k]['m'+(i+1)]).at(-1)]?.['m'+(i+1)]);return v==='— → —'?'':row(x,v)}).join(''))+
 box(title('Fotos de progreso')+hint('Álbum local de este navegador. Sin sincronización ni cifrado adicional. Guardá los originales antes de borrar datos.')+btn('Abrir álbum','album()','prime full'))
}
async function jpeg(file){
 let img=new Image(),url=URL.createObjectURL(file);img.src=url
 try{await img.decode();let c=document.createElement('canvas'),scale=Math.min(1,1100/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}finally{URL.revokeObjectURL(url)}
}
function photos(op,key,val){
 return new Promise((res,rej)=>{
 let open=indexedDB.open('IronLogPhotos',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('album')
 open.onerror=()=>rej(open.error)
 open.onsuccess=()=>{let db=open.result,tx=db.transaction('album','readwrite'),s=tx.objectStore('album'),r=op==='put'?s.put(val,key):op==='delete'?s.delete(key):op==='keys'?s.getAllKeys():s.get(key)
 tx.oncomplete=()=>{db.close();res(r.result)};tx.onabort=()=>rej(tx.error)}
 })
}
async function album(){
 let keys=await photos('keys')
 form('Álbum privado',inp('date','Fecha',today(),'date','required max="'+today()+'"')+select('view','Vista',['Frente','Perfil','Espalda'],'Frente')+'<input required type="file" accept="image/*" name="photo">'+(keys.length?grid(select('first','Antes',keys,keys[0])+select('last','Después',keys,keys.at(-1)))+'<div id="frames"></div><label>Superposición<input type="range" value="0" oninput="overlay(this.value)"></label>'+btn('Borrar foto de después','erasePhoto()'):''),async o=>{
 let key=o.date+' '+o.view;if(keys.includes(key)&&!confirm('¿Reemplazar esta foto?'))return false
 await photos('put',key,await jpeg(o.photo));await album();return false
 },'Guardar foto')
 if(keys.length){
 let f=sheet.querySelector('form').elements
 const show=async()=>{let a=await photos('get',f.first.value),b=await photos('get',f.last.value)
 sheet.querySelector('#frames').innerHTML='<img src="'+a+'"><img src="'+b+'">';sheet.querySelector('[type=range]').value=0}
 f.first.onchange=f.last.onchange=show
 await show()
 }
}
function overlay(n){let f=document.querySelector('#frames');f.classList.toggle('over',+n>0);f.lastChild.style.opacity=+n?n/100:1}
async function erasePhoto(){if(confirm('¿Eliminar esta foto?')){await photos('delete',sheet.querySelector('[name=last]').value);album()}}
