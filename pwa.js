'use strict';
(()=>{let deferred=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
function update(){const b=document.getElementById('installApp');if(b)b.hidden=standalone()}
function dialog(){const panel=document.createElement('div');panel.className='pwa-guide';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','App installieren');panel.innerHTML='<div class="pwa-guide-card"><h2>Bounzy als kostenlose App</h2><p>iPhone und iPad: Öffne das Spiel in Safari, tippe auf Teilen (Quadrat mit Pfeil), dann auf „Zum Home-Bildschirm“ und „Hinzufügen“.</p><p>Android: Öffne das Spiel in Chrome, tippe auf die drei Punkte und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p><p>Beim ersten Online-Start werden die Spieldateien gespeichert. Sobald unter App-Status „Offline bereit“ erscheint, kannst du ohne Internet spielen. Dein Spielstand bleibt auf diesem Gerät.</p><button class="secondary" type="button">Schließen</button></div>';panel.querySelector('button').onclick=()=>panel.remove();document.body.appendChild(panel)}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;update()});
window.addEventListener('appinstalled',()=>{deferred=null;update()});
document.addEventListener('click',async e=>{if(!e.target.closest('#installApp'))return;
 if(deferred){const p=deferred;deferred=null;try{await p.prompt();await p.userChoice;}catch(_){}update();}else dialog();});
new MutationObserver(update).observe(document.getElementById('card'),{childList:true});
let offlineText='Offline-Status noch nicht geprüft.',registration=null,statusSeq=0;
function paintOffline(){const el=document.querySelector('[data-offline-status]');if(el&&el.textContent!==offlineText)el.textContent=offlineText}
function status(text){offlineText=text;paintOffline()}
function reportReady(){const worker=navigator.serviceWorker.controller||registration?.active;if(!worker){status('Offline-Dateien werden vorbereitet …');return;}const seq=++statusSeq,channel=new MessageChannel(),timer=setTimeout(()=>{if(seq===statusSeq)status('Offline-Status noch nicht bestätigt. Weiter online spielen.')},4000);channel.port1.onmessage=e=>{clearTimeout(timer);if(seq!==statusSeq)return;const d=e.data;status(d?.ready&&Number.isInteger(d.files)?'✓ Offline bereit · '+d.files+' Dateien geprüft':'Offline-Dateien nicht vollständig. Deine Spielstände bleiben erhalten.')};try{worker.postMessage({kind:'BOUNZY_OFFLINE_STATUS'},[channel.port2]);}catch(_){clearTimeout(timer);status('Offline-Status nicht bestätigt.');}}
function watch(r){registration=r;const check=()=>{if(r.waiting){status('Update bereit · alle geöffneten Bounzy-Fenster schließen, dann neu öffnen.');return;}if(r.installing){status('Offline-Dateien werden geladen und geprüft …');return;}reportReady()};r.addEventListener('updatefound',()=>{r.installing?.addEventListener('statechange',check);check()});r.installing?.addEventListener('statechange',check);navigator.serviceWorker.addEventListener('controllerchange',check);check()}
new MutationObserver(paintOffline).observe(document.getElementById('card'),{childList:true});
update();paintOffline();if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(watch).catch(()=>{if(navigator.serviceWorker.controller)reportReady();else status('Offline-Installation nicht bestätigt. Spielstände bleiben lokal.')}));}else status('Offline-Installation wird von diesem Browser nicht unterstützt.');
})();
