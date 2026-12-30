// ══ RENDER PROGRESS ══
function rProg(){
 const d=S.data, w=Object.fromEntries(Object.entries(d.workouts).filter(([k,a])=>k<=today()&&a.some(e=>e.sets.some(s=>s.done))))
 const dates=Object.keys(w),goal=d.goals.weeklySessions||5,all=dates.flatMap(k=>w[k]),week=dates.filter(k=>k>=monday()),ex=week.flatMap(k=>w[k]),sets=a=>sum(a.map(e=>e.sets.filter(valid).length))
 const time=Object.fromEntries(Object.entries(d.workoutTimes||{}).filter(([k])=>w[k])),sessions=getSessionsWithTime(time),total=totalGymTime(time),history=weekVol(w,7)
 const metric=(label,v)=>'<div><strong>'+esc(v)+'</strong><small>'+label+'</small></div>',stats=(...cols)=>'<div class="numbers">'+cols.join('')+'</div>'
 const section=(t,s)=>box('<details><summary>'+t+'</summary>'+s+'</details>')
 const used=getUsed(w),recovery=calcRecovery(w),muscles=weeklyVolumeByMuscle(w,7),mass=weightStats()
 const recent=Object.entries(recovery).filter(([,x])=>x.lastDate!==null).sort((a,b)=>a[1].pct-b[1].pct)
 const distribution={}
 for(const e of all)distribution[e.muscle]=(distribution[e.muscle]||0)+sets([e])
 const stalled=Object.keys(getStagnantExercises(w,3)).filter(k=>!d.stagnationDismissed?.[k])
 const major=used.filter(e=>['Press de Banca Plano','Sentadilla Libre','Peso Muerto','Press Militar con Barra'].includes(e.name)&&e.best.rm)
 return '<div class="progressUI">'+box(row('<div><div class="cap">Esta semana</div><div class="big">'+week.length+' <small>de '+goal+' sesiones</small></div></div>',btn('Editar meta',"oM('editGoals')"))+bar(week.length,goal)+stats(metric('Series',sets(ex)),metric('Ejercicios',new Set(ex.map(e=>e.name)).size),metric('Tiempo',fmtDuration(sum(sessions.filter(s=>week.includes(s.date)).map(s=>s.duration))))),'hero')+
 box(row(title('Constancia'),'<span class="cap">8 semanas</span>')+'<div class="freq">'+history.map((x,i)=>'<div><b>'+x.vol+'</b><i style="height:'+(3+x.vol*9)+'px"></i><small>'+(i===7?'Hoy':short(day((i-7)*7,monday())).split(' ')[0])+'</small></div>').join('')+'</div>'+hint('Sesiones por semana desde el '+short(day(-49,monday())))+stats(metric('Sesiones',dates.length),metric('Series',sets(all)),metric('Racha',_cachedStreak+' d')))+
 box(row(title('Peso corporal'),btn('+ Peso','weigh()'))+row('<b>'+fmt(mass.last)+' kg</b>','Meta · '+plan().goal+' kg')+bar(mass.last-plan().start,plan().goal-plan().start)+hint(mass.eta)+btn('Ver evolución',"gT('body')"))+
 stagePanel(true)+box(row(title('Mis metas'),btn('+ Meta',"oM('addCustomGoal')"))+((d.goals.customGoals||[]).map((g,i)=>row('<b>'+esc(g.name)+'</b>'+hint(fmt(g.current||0)+' / '+fmt(g.target)+' '+esc(g.unit)),btn('Editar','editCustomGoal('+i+')')+' '+btn(IC.trash,'delCustomGoal('+i+')','mini'))+bar(g.current||0,g.target||1)).join('')||hint('Agregá un objetivo de peso, repeticiones o sesiones.')))+
 muscleReport()+
 section('Series por músculo',hint('Últimos 7 días · series de trabajo y equivalentes estimadas según el RIR.')+(Object.entries(muscles).map(([n,x])=>row(esc(n),x.sets+' · '+fmt(x.hardSets)+' efectivas')+bar(x.hardSets,x.target?.mrv||20)+(x.target?hint('Referencia semanal · '+x.target.mav.join('–')):'')).join('')||hint('Todavía no hay series esta semana.')))+
 section('Recuperación estimada',hint('Estimación basada en la carga y el tiempo transcurrido.')+(recent.map(([n,x])=>row(esc(n),x.pct+' %')+bar(x.pct,100,x.pct<50?'#ffac80':'var(--lime)')).join('')||hint('Sin actividad reciente.')))+
 section('Distribución muscular',Object.entries(distribution).sort((a,b)=>b[1]-a[1]).map(([n,x])=>row(esc(n),x+' series')+bar(x,sets(all)||1,'#9cc4ff')).join('')||hint('Sin series registradas.'))+
 section('Tiempo en el gimnasio',row('Total',fmtDuration(total))+row('Media por sesión',fmtDuration(Math.round(total/(sessions.length||1))))+row('Promedio semanal · 4 semanas',fmtDuration(weeklyAvgDuration(time,4)))+sessions.slice(0,5).map(s=>row(short(s.date),fmtDuration(s.duration))).join('')+hint('Tiempo entre la primera y la última serie marcada.'))+
 section('Ejercicios frecuentes',used.slice(0,8).map(e=>row(esc(e.name)+hint(e.count+' sesiones'),e.best.w+' kg × '+e.best.r)).join('')||hint('Completá tu primera sesión para ver el historial.'))+
 (major.length?section('Proyección de fuerza',hint('Escenario ilustrativo de 1RM a 3, 6 y 12 meses con aumentos del 8 %, 16 % y 25 %.')+major.map(e=>row(esc(e.name),[1.08,1.16,1.25].map(k=>Math.round(e.best.rm*k)).join(' / ')+' kg')).join('')):'')+
 (stalled.length?box(title('Revisá tu progreso')+hint('Sin mejora en el 1RM estimado de las últimas tres sesiones.')+stalled.map(n=>row(esc(n),btn('Ocultar','dismissStagnation('+JSON.stringify(n)+')'))).join('')):'')+
 section('Resumen mensual',availableMonths(w).map(k=>{const m=monthlySummary(w,k,time)
 return '<details><summary>'+esc(fmtMonthLabel(k))+'</summary>'+stats(metric('Sesiones',m.sessions),metric('Series',m.totalSets),metric('Tiempo',fmtDuration(m.totalMinutes)))+row('Volumen',fmt(m.totalVolume)+' kg')+m.exercises.map(x=>row(esc(x.name),x.startRm+' → '+x.endRm+' kg')).join('')+'</details>'}).join('')||hint('Tu primer resumen aparecerá cuando termines una serie.'))+
 box(title('Análisis y consejos')+genRecs({...d,workouts:w}).map(x=>'<article><b>'+esc(x.ti)+'</b>'+hint(esc(x.tx))+'</article>').join(''))+'</div>'
}
// ── MOTIVATION TAB ──
