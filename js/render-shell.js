// ══ RENDER SHELL ══
var _cachedStreak=0;
function render(){
 var app=document.getElementById('app');
 var tab=S.tab,sel=S.sel,data=S.data,modal=S.modal,toast=S.toast;
 var workout=data.workouts[sel]||[];
var _activeEl = document.activeElement;
var _focusSave = null;
if (_activeEl && _activeEl.id &&
    (_activeEl.tagName === 'INPUT' || _activeEl.tagName === 'TEXTAREA')) {
  _focusSave = {
    id: _activeEl.id,
    ss: _activeEl.selectionStart,
    se: _activeEl.selectionEnd
  };
}
var _contentEl = app.querySelector('.content');
var _savedScroll = _contentEl ? _contentEl.scrollTop : 0;
 _cachedStreak=calcStreak(Object.fromEntries(Object.entries(data.workouts).filter(([k,w])=>k<=today()&&w.some(e=>e.sets.some(s=>s.done)))));
 app.innerHTML=
  studioHeader()+ '<div class="content">'+studioContent(tab,workout)+'</div>'+studioNav(tab)+(modal?rModal(modal):'')+(toast?'<div class="toast">'+toast+'</div>':'');
  var _newContent = app.querySelector('.content');
if (_newContent && _savedScroll > 0) {
  _newContent.scrollTop = _savedScroll;
}
  if (_focusSave) {
  var _nel = document.getElementById(_focusSave.id);
  if (_nel) {
    _nel.focus({ preventScroll: true });
    if (_nel.setSelectionRange) {
      try { _nel.setSelectionRange(_focusSave.ss, _focusSave.se); } catch(e) {}
    }
  }
}
 // Wake lock: solo mantener pantalla encendida durante el entreno
 if(typeof window.updateWakeLock==='function')window.updateWakeLock();
}
