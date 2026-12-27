(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BounzyRecipeAudio=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const CROISSANT=[['01-zutaten-teig','Zutaten: Teig'],['02-zutaten-butter','Zutaten: Butter und Bestreichen'],['03-schritt-1','Schritt 1: Teig kneten'],['04-schritt-2','Schritt 2: Butterplatte'],['05-schritt-3','Schritt 3: Butterschichten'],['06-schritt-4','Schritt 4: Croissants formen'],['07-schritt-5','Schritt 5: Aufgehen und bestreichen'],['08-schritt-6','Schritt 6: Backen'],['09-tipp','Bäckertipp']].map(([id,label])=>Object.freeze({id,label,src:'assets/recipe-audio/croissant-'+id+'.mp3'}));
const PLAYLISTS=Object.freeze({croissant:Object.freeze(CROISSANT)});
function playlist(key){return Object.prototype.hasOwnProperty.call(PLAYLISTS,key)?PLAYLISTS[key]:null;}
let active=null;
function stop(){if(active){active.destroy();active=null;}}
function pause(){if(active)active.pause();}
function mount(host,key,authorized){stop();const tracks=playlist(key);if(!host||!tracks||authorized!==true)return null;
 const doc=host.ownerDocument, panel=doc.createElement('section');panel.className='recipe-audio-panel';panel.setAttribute('aria-label','Rezept anhören');
 const header=doc.createElement('h3');header.textContent='🎧 Rezept anhören';panel.append(header);
 const intro=doc.createElement('p');intro.textContent='Hör die Zutaten und jeden Backschritt einzeln. Drücke auf Abspielen, dann auf Weiter oder Nochmal. Auch ohne Internet.';panel.append(intro);
 const track=doc.createElement('strong');track.className='recipe-audio-track';panel.append(track);
 const progress=doc.createElement('progress');progress.max=1;progress.value=0;progress.setAttribute('aria-label','Abspiel-Fortschritt');panel.append(progress);
 const controls=doc.createElement('div');controls.className='recipe-audio-buttons';panel.append(controls);
 const button=(text,label,cls='')=>{const b=doc.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.setAttribute('aria-label',label);controls.append(b);return b;};
 const play=button('▶ Abspielen','Rezeptabschnitt abspielen','start recipe-audio-play'),prev=button('‹ Zurück','Vorheriger Rezeptabschnitt','secondary'),repeat=button('↻ Nochmal','Rezeptabschnitt von Anfang wiederholen','secondary'),next=button('Weiter ›','Nächster Rezeptabschnitt','secondary');
 const status=doc.createElement('p');status.className='recipe-audio-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');panel.append(status);
 const audio=doc.createElement('audio');audio.preload='none';audio.hidden=true;audio.setAttribute('playsinline','');panel.append(audio);
 let i=0,dead=false,sequence=0,sourceIndex=-1;const update=(message)=>{if(dead)return;const playing=!audio.paused&&!audio.ended;track.textContent=(i+1)+' / '+tracks.length+' · '+tracks[i].label;prev.disabled=i===0;next.disabled=i===tracks.length-1;play.textContent=playing?'⏸ Pause':audio.currentTime>0&&!audio.ended?'▶ Weiterhören':'▶ Abspielen';play.setAttribute('aria-label',playing?'Vorlesen pausieren':audio.currentTime>0&&!audio.ended?'Vorlesen fortsetzen':'Rezeptabschnitt abspielen');progress.value=sourceIndex===i&&Number.isFinite(audio.duration)&&audio.duration>0?Math.min(1,audio.currentTime/audio.duration):0;if(message!==undefined)status.textContent=message;};
 function currentSource(){if(sourceIndex===i)return;audio.pause();audio.src=tracks[i].src;sourceIndex=i;}
 function start(atBeginning=false){if(dead)return;const n=++sequence;currentSource();if(atBeginning||audio.ended){try{audio.currentTime=0;}catch(_){}}let p;try{p=audio.play();}catch(e){update('Vorlesen konnte nicht gestartet werden. Drücke erneut auf Abspielen.');return;}if(p&&typeof p.catch==='function')p.catch(()=>{if(!dead&&n===sequence)update('Vorlesen konnte nicht gestartet werden. Drücke erneut auf Abspielen.');});update('Vorlesen startet …');}
 function halt(message='Pausiert. Du kannst weiterhören.'){sequence++;audio.pause();update(message);}
 function move(delta){const n=i+delta;if(dead||n<0||n>=tracks.length)return;halt();i=n;update();start(true);}
 play.addEventListener('click',()=>{if(!audio.paused&&!audio.ended)halt();else start(false);});prev.addEventListener('click',()=>move(-1));repeat.addEventListener('click',()=>start(true));next.addEventListener('click',()=>move(1));
 audio.addEventListener('playing',()=>update('Wird vorgelesen.'));audio.addEventListener('pause',()=>update());audio.addEventListener('timeupdate',()=>update());audio.addEventListener('loadedmetadata',()=>update());audio.addEventListener('ended',()=>update(i===tracks.length-1?'Rezept fertig. Wiederhole einen beliebigen Abschnitt.':'Abschnitt fertig. Drücke auf Weiter.'));audio.addEventListener('error',()=>{if(!dead)update('Die lokale Sprachdatei konnte nicht abgespielt werden. Drücke erneut auf Abspielen.');});
 const recipe=host.querySelector('.recipe');if(!recipe)return null;host.insertBefore(panel,recipe);update('Bereit. Die Wiedergabe beginnt erst auf deinen Wunsch.');
 active={pause:()=>{if(!dead&&!audio.paused)halt();},destroy:()=>{if(dead)return;dead=true;sequence++;audio.pause();audio.removeAttribute('src');audio.load();panel.remove();}};return panel;
}
return Object.freeze({playlist,mount,pause,stop});
});
