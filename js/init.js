// ══ INIT ══
(function(){
 var path=(location.pathname.split('/').pop()||'index.html').toLowerCase();
 var pageMap={
  '': 'home',
  'index.html':'home',
  'entreno.html':'calendar',
  'ejercicios.html':'exercises',
  'progreso.html':'progress',
  'logros.html':'motivation',
  'configuracion.html':'config'
 };
 var titleMap={
  'index.html':'IronLog',
  'entreno.html':'IronLog · Entreno',
  'ejercicios.html':'IronLog · Ejercicios',
  'progreso.html':'IronLog · Progreso',
  'logros.html':'IronLog · Logros',
  'configuracion.html':'IronLog · Configuración'
 };
 S.tab=pageMap[path]||'home';
 if(titleMap[path]) document.title=titleMap[path];
 render();
 var appEl=document.getElementById('app');if(appEl)appEl.removeAttribute('aria-busy');
 window.setupReminders();
 // Chequear backup automático de Google Drive (silencioso si pasaron 7+ días)
 setTimeout(function(){
  try{if(typeof initGoogleAuth==='function'){initGoogleAuth();}if(typeof window.gdriveCheckAutoBackup==='function'){window.gdriveCheckAutoBackup();}}catch(e){console.log('auto-backup check:',e);}
 },3000);
 document.addEventListener('visibilitychange',function(){
  if(!document.hidden){window.setupReminders();}
 });
})();

if(location.protocol!=='file:'&&'serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(function(){});}
if(!GOOGLE_CLIENT_ID.startsWith('REEMPLAZAR')&&navigator.onLine){
 const authScript=document.createElement('script')
 authScript.src='https://accounts.google.com/gsi/client'
 authScript.onload=()=>initGoogleAuth()
 document.head.append(authScript)
}
