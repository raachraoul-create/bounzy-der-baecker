'use strict';
(()=>{let deferred=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
function update(){const b=document.getElementById('installApp');if(b)b.hidden=standalone()}
function dialog(){const panel=document.createElement('div');panel.className='pwa-guide';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','App installieren');panel.innerHTML='<div class="pwa-guide-card"><h2>Bounzy als kostenlose App</h2><p>iPhone und iPad: Öffne das Spiel in Safari, tippe auf Teilen (Quadrat mit Pfeil), dann auf „Zum Home-Bildschirm“ und „Hinzufügen“.</p><p>Android: Öffne das Spiel in Chrome, tippe auf die drei Punkte und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p><p>Beim ersten Online-Start werden die Spieldateien gespeichert. Danach ist das Spiel auch offline spielbar. Dein Spielstand bleibt auf diesem Gerät.</p><button class="secondary" type="button">Schließen</button></div>';panel.querySelector('button').onclick=()=>panel.remove();document.body.appendChild(panel)}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;update()});
window.addEventListener('appinstalled',()=>{deferred=null;update()});
document.addEventListener('click',async e=>{if(!e.target.closest('#installApp'))return;
 if(deferred){const p=deferred;deferred=null;try{await p.prompt();await p.userChoice;}catch(_){}update();}else dialog();});
new MutationObserver(update).observe(document.getElementById('card'),{childList:true});
update();if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));}
})();
