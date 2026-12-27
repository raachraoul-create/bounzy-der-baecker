'use strict';
(()=>{
const {Game,scaleWeight,scaleStartNear,scaleSelected,scaleAboard,wheelLeverNear,wheelAboard,wheelSide,wheelBoardCandidate,wheelPose,proofNear,proofOn,harvestPose,harvestReach,sortSelected,sortBinX,holdStation,createInputLatch,createGamepadInput,renderSfx,createWarningCue,verticalCameraStep,pressureProgress,LEVELS,NAMES,GROUND,SAVE,isFinal,migrateSave,BOSS_LABELS,dronePose,trayPose,stationPosition,removeTrayGuards,removeCampaignMovement,visibleTileStart,gateBarrierX}=window.BounzyEngine;const FB=window.BounzyFeedback,MR=window.BounzyMaster,SC=window.BounzySchool,PR=window.BounzyProgress,WS=window.BounzyWorkshop,DR=window.BounzyDelivery,PU=window.BounzyPuzzles,RMAP=window.BounzyRouteMap;
const $=id=>document.getElementById(id);
const canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false});let W=1280,H=720,worldOffset=0,portrait=false;let safeTop=160,safeBottom=630,cameraGame=null;
let redrawDirty=true;const art={};const names=['chef-idle','chef-run','chef-jump','chef-run1','chef-run2','chef-run3','chef-air1','chef-air2','chef-win','milk','egg','butter','flour','oven','pastry','ground','crate','sign','flowers','bridge','portal','sugar','salt','yeast','heart','feather','shield','star','stone-depth','brioche','swirl','checkpoint','dough-roll','ferry','village','farm','mill','castle','bakery','chocolate-market','chocolate','butter-lane','chocolate-arena','arena-paving','choco-boss-closed','choco-boss-open','mill-waterwheel','mill-interior','wafer-step','pretzel-medal','tray-guard-closed','tray-guard-open','delivery-station','puzzle-lever','roller-bun','spring-cushion','brioche-hills','brioche-market','water','starch','vanilla','cream','eclair','station-kettle','station-mix','station-finish','eclair-boss-closed','eclair-boss-open','eclair-kettle','eclair-mix','eclair-salon','eclair-arena','eclair-oven-room','eclair-piping-room','eclair-glaze-room','caramel-whole','caramel-cracked','pressure-lift','glaze-roll','hen-house','butter-dairy','castle-grain','croissant-oven-hall','hay-deck','dairy-deck','grain-deck','oven-deck','plum','plum-unripe','tart','branch-deck','sort-crate','tart-rolling','tart-boss-closed','tart-boss-open','quetsch-orchard','quetsch-market','quetsch-kitchen','quetsch-arena','swing-sack','river-surface','proof-cabinet','wheel-rim','baker-scale','late-bakery-yard','late-oven-hall','cinnamon','cinnamonroll','cinnamon-boss-closed','cinnamon-boss-open','cinnamon-market','cinnamon-dough','cinnamon-bake','cinnamon-arena'];
const backgrounds=new Set(['village','farm','mill','castle','bakery','chocolate-market','butter-lane','chocolate-arena','arena-paving','mill-waterwheel','mill-interior','brioche-hills','brioche-market','eclair-kettle','eclair-mix','eclair-salon','eclair-arena','eclair-oven-room','eclair-piping-room','eclair-glaze-room','hen-house','butter-dairy','castle-grain','croissant-oven-hall','quetsch-orchard','quetsch-market','quetsch-kitchen','quetsch-arena','river-surface','late-bakery-yard','late-oven-hall','cinnamon-market','cinnamon-dough','cinnamon-bake','cinnamon-arena']);
// The fourth chapter is cached offline but its large decoded textures do not
// compete with startup of the existing first fourteen worlds.
const laterArt=new Set(['water','starch','vanilla','cream','eclair','station-kettle','station-mix','station-finish','eclair-boss-closed','eclair-boss-open','eclair-kettle','eclair-mix','eclair-salon','eclair-arena','eclair-oven-room','eclair-piping-room','eclair-glaze-room','caramel-whole','caramel-cracked','pressure-lift','glaze-roll']);
// Scenic textures stay compressed in the offline cache until their world is used.
const sceneArt=new Set([...backgrounds].filter(k=>k!=='arena-paving'&&k!=='river-surface'));let loadedChapter='';
const earlyDistricts={1:{at:.66,bg:'hen-house',deck:'hay-deck',sign:'HEUBODEN'},2:{at:.68,bg:'butter-dairy',deck:'dairy-deck',sign:'MOLKEREI'},3:{at:.60,bg:'castle-grain',deck:'grain-deck',sign:'MEHLLAGER'},4:{at:.61,bg:'croissant-oven-hall',deck:'oven-deck',sign:'BACKSTUBE'}};const earlyArt=new Set(Object.values(earlyDistricts).flatMap(d=>[d.bg,d.deck]));const earlyBG=new Set(Object.values(earlyDistricts).map(d=>d.bg));
const scaleArt=new Set(['baker-scale']);const scaleLevels=new Set([7,11,15,19]);const wheelArt=new Set(['wheel-rim']);const wheelLevels=new Set([10,12,14,18]);const pendulumArt=new Set(['swing-sack']);const proofArt=new Set(['proof-cabinet']);const proofArtLevels=new Set([4,6,8,12]);
const cinnamonArt=new Set(['cinnamon','cinnamonroll','cinnamon-boss-closed','cinnamon-boss-open']);
const tartArt=new Set(['plum','plum-unripe','tart','branch-deck','sort-crate','tart-rolling','tart-boss-closed','tart-boss-open','quetsch-orchard','quetsch-market','quetsch-kitchen','quetsch-arena']);
function loadArt(k){if(art[k])return;const im=new Image;art[k]=im;im.onload=()=>{if(art[k]===im)redrawDirty=true};im.onerror=()=>{if(art[k]===im)redrawDirty=true};im.src='assets/'+k+(backgrounds.has(k)?'.webp':'.png');}
function releaseArt(k){const im=art[k];if(!im)return;im.onload=im.onerror=null;delete art[k];}
// Keep the menu backdrop, common sprites, and the river texture. Large scenic
// images and special props are allocated only for the current actual world.
for(const k of names)if((!sceneArt.has(k)||k==='village')&&!laterArt.has(k)&&!earlyArt.has(k)&&!tartArt.has(k)&&!cinnamonArt.has(k)&&!pendulumArt.has(k)&&!proofArt.has(k)&&!wheelArt.has(k)&&!scaleArt.has(k))loadArt(k);
function loadChapterArt(n,w=LEVELS[n]){
 if(!w)return;const key=n+':'+w.theme+':'+(w.lateExtension?'extended':'base');if(key===loadedChapter)return;loadedChapter=key;
 const wanted=new Set(['village',...backdropDistricts(n,w).map(d=>d[1])]);
 for(const k of sceneArt){if(wanted.has(k))loadArt(k);else releaseArt(k);}
 const early=earlyDistricts[n],ew=new Set(early?[early.deck]:[]);
 for(const k of earlyArt){if(sceneArt.has(k))continue;if(ew.has(k))loadArt(k);else releaseArt(k);}
 for(const k of laterArt){if(sceneArt.has(k))continue;if(n>=14)loadArt(k);else releaseArt(k);}
 for(const k of cinnamonArt){if(n>=22)loadArt(k);else releaseArt(k);}
 for(const k of tartArt){if(sceneArt.has(k))continue;if(n>=18)loadArt(k);else releaseArt(k);}
 for(const k of pendulumArt){if([10,11,12,14,15,16,18,19,20].includes(n))loadArt(k);else releaseArt(k);}
 for(const k of scaleArt){if(scaleLevels.has(n))loadArt(k);else releaseArt(k);}for(const k of wheelArt){if(wheelLevels.has(n))loadArt(k);else releaseArt(k);}for(const k of proofArt){if(proofArtLevels.has(n))loadArt(k);else releaseArt(k);}if(proofArtLevels.has(n)||scaleLevels.has(n)||w.lateExtension)loadArt('oven-deck');else if(early?.deck!=='oven-deck')releaseArt('oven-deck');
}
const ready=k=>art[k]&&art[k].complete&&art[k].naturalWidth>0;
const state={left:false,right:false,jump:false,act:false},contacts=new Map(),keysDown=new Set(),inputLatch=createInputLatch(),controller=createGamepadInput(),warningCue=createWarningCue();let padState={left:false,right:false,jump:false,act:false};
let game=new Game(),paused=true,mode='menu',last=performance.now(),accumulator=0,frame=0,lastHUD='',particles=[],messageUntil=0,lastSaved='',audio=null,muted=false,helpReturn='menu',masterRun=null,training=null,workSession=null,workshopReturn='menu',deliveryRun=null,puzzleRun=null;
function readSave(){try{return migrateSave(JSON.parse(localStorage.getItem(SAVE)||'null'));}catch(e){return null}}
const BOOK='bounzy.book.v1';
const bookTips=[
 ['milk','Milch','250 ml kalte Vollmilch','Milch bringt Feuchtigkeit, Geschmack und eine feine goldene Kruste. Kalt verwenden, damit der Teig kühl bleibt.'],
 ['egg','Eier','1 Ei + 1 EL Milch','Ei und Milch werden am Ende verquirlt und vorsichtig auf die aufgegangenen Croissants gestrichen.'],
 ['butter','Butter','40 g im Teig + 250 g Tourierbutter','Butter und Teig sollen ähnlich fest sein. Kalt und biegsam halten, damit die Schichten sauber bleiben.'],
 ['flour','Mehl','500 g Weizenmehl Type 550','Das Mehl gibt dem Croissant seine Struktur. Den Teig glatt kneten, aber beim Tourieren nicht warm werden lassen.'],
 ['yeast','Backzauber','10 g frische Hefe, 60 g Zucker, 10 g Salz','Hefe braucht Zeit. Zucker hilft beim Bräunen, Salz sorgt für ausgewogenen Geschmack.'],
 ['pastry','Ofenfinale','Fertiges Buttercroissant-Rezept','Besiege den Ofenwächter, dann kannst du das vollständige Rezept nachbacken.'],
 ['flour','Brioche – Teigreise','500 g Mehl, 100 ml Milch, 15 g Hefe','Knete den Teig erst glatt, bevor du nach und nach Butter unterarbeitest.'],
 ['butter','Brioche – Butter und Eier','4 Eier, 180 g Butter','Die Eier geben dem Teig Farbe, Butter sorgt für weiche Fasern.'],
 ['sugar','Brioche – Goldene Kruste','60 g Zucker, 10 g Salz, 1 Ei','Bestreiche schöne aufgegangene Teiglinge mit Ei, damit sie goldbraun werden.'],
 ['swirl','Brioche – Meisterprüfung','Fertiges Brioche-Rezept','Bezwinge den Ofenwächter nach allen drei Brioche-Welten.'],
 ['flour','Schoko – Die Teigmühle','500 g Mehl, 250 ml Milch, 15 g Hefe','Lauwarme Milch unterstützt die Hefe. Knete den Teig glatt.'],
 ['butter','Schoko – Buttergasse','75 g Butter, 1 Ei','Weiche Butter in kleinen Portionen einkneten.'],
 ['chocolate','Schoko – Der Kakaomarkt','150 g Schokolade, 60 g Zucker, 9 g Salz','Schokolade erst am Schluss unter den Teig mischen, damit die Stückchen ganz bleiben.'],
 ['chocolate','Der Schokoladenwächter','Fertiges Schokobrötchen-Rezept','Bezwinge den Wächter nach allen drei Schokoladen-Welten.'],
 ['water','Éclairs – Am Kupferkessel','125 ml Wasser, 125 ml Milch, 100 g Butter','Für Brandteig müssen Wasser, Milch und Butter zuerst aufkochen.'],
 ['flour','Éclairs – Das Knetwerk','150 g Weizenmehl Type 550, vier Eier','Mehl auf einmal einrühren und abbrennen, die Eier erst nach kurzem Abkühlen nach und nach zugeben.'],
 ['vanilla','Éclairs – Die Vanillecreme','500 ml Milch, 4 Eigelb, 80 g Zucker, 40 g Stärke, Vanille','Creme rühren und kurz kochen, danach rasch kühlen. Die Schokoladenglasur kommt erst beim fertigen, gefüllten Éclair.'],
 ['eclair','Der Éclairwächter','Fertiges Éclair-Rezept','Schaffe die drei Konditorei-Welten und besiege den Wächter.'],
 ['plum','Quetschentaart – Obstgarten','800–900 g reife Zwetschgen','Reife Zwetschgen sind dunkelviolett und geben auf leichten Druck nach. Waschen und entsteinen.'],
 ['flour','Quetschentaart – Sortierhof','250 g Mehl, 125 g Butter, 60 g Zucker, 1 Ei','Mürbeteig kühl und rasch mischen. Die Sortierkisten halten die Zutaten griffbereit.'],
 ['tart','Quetschentaart – Tartebackstube','12 g Maisstärke, 25–50 g Zucker, optional Zimt','Teig kalt stellen und ausrollen. Zwetschgen dicht kreisförmig auflegen und goldbraun backen.'],
 ['tart','Der Quetschenwächter','Fertiges Quetschentaart-Rezept','Schaffe die Ernte und beide Backwelten, dann besiege den Quetschenwächter.'],
 ['cinnamon','Zimtschnecken – Gewürzmarkt','500 g Mehl, 250 ml Milch, 15 g Hefe, 10 g Zimt','Hefeteig kräftig kneten. Zimt erst in die Füllung geben.'],
 ['butter','Zimtschnecken – Teiggalerie','1 Ei, 75 g Butter, 60 g Zucker, 8 g Salz','Elastischen Teig gehen lassen, gleichmäßig ausrollen.'],
 ['cinnamonroll','Zimtschnecken – Goldene Spiralen','75 g Butter, 90 g brauner Zucker, 10 g Zimt','Füllung aufstreichen, Teig aufrollen und in zwölf Stücke schneiden.'],
 ['cinnamonroll','Der Zimtwirbel-Wächter','Fertiges Zimtschnecken-Rezept','Schaffe die drei Backwelten und besiege den Wächter.']
];
function readBook(){
 const save=readSave();let highest=save?Math.min(5,save.stage):0,unlocked=!!save?.croissant,highest2=save?Math.max(0,Math.min(3,save.stage-6)):0,unlocked2=!!save?.brioche,highest3=save?Math.max(0,Math.min(3,save.stage-10)):0,unlocked3=!!save?.chocolate,highest4=save?Math.max(0,Math.min(3,save.stage-14)):0,unlocked4=!!save?.eclair,highest5=save?Math.max(0,Math.min(3,save.stage-18)):0,unlocked5=!!save?.tart,highest6=save?Math.max(0,Math.min(3,save.stage-22)):0,unlocked6=!!save?.cinnamonroll,stamps={},bestScore=(save?.complete||save?.brioche||save?.croissant)?Math.max(0,Number(save.score)||0):0;
 try{const b=JSON.parse(localStorage.getItem(BOOK)||'null');if(b&&[1,2,3,4,5,6].includes(b.version)){highest=Math.max(highest,Math.min(5,Math.max(0,Number(b.highest)||0)));unlocked=unlocked||!!b.unlocked;highest2=Math.max(highest2,Math.min(3,Math.max(0,Number(b.highest2)||0)));unlocked2=unlocked2||!!b.unlocked2;highest3=Math.max(highest3,Math.min(3,Math.max(0,Number(b.highest3)||0)));unlocked3=unlocked3||!!b.unlocked3;highest4=Math.max(highest4,Math.min(3,Math.max(0,Number(b.highest4)||0)));unlocked4=unlocked4||!!b.unlocked4;highest5=Math.max(highest5,Math.min(3,Math.max(0,Number(b.highest5)||0)));unlocked5=unlocked5||!!b.unlocked5;highest6=Math.max(highest6,Math.min(3,Math.max(0,Number(b.highest6)||0)));unlocked6=unlocked6||!!b.unlocked6;bestScore=Math.max(bestScore,Number(b.bestScore)||0);stamps=b.stamps&&typeof b.stamps==='object'?b.stamps:{};}}catch(e){}
 return {version:6,highest,unlocked,highest2,unlocked2,highest3,unlocked3,highest4,unlocked4,highest5,unlocked5,highest6,unlocked6,stamps,bestScore};
}
function writeBook(highest=game.stage,earned=null,stamp=null){
 if(masterRun||training||deliveryRun||puzzleRun)return;
 try{const b=readBook();b.highest=Math.max(b.highest,Math.min(5,highest));b.highest2=Math.max(b.highest2,Math.max(0,Math.min(3,highest-6)));b.unlocked=b.unlocked||earned==='croissant';b.unlocked2=b.unlocked2||earned==='brioche';b.highest3=Math.max(b.highest3,Math.max(0,Math.min(3,highest-10)));b.unlocked3=b.unlocked3||earned==='chocolate';b.highest4=Math.max(b.highest4,Math.max(0,Math.min(3,highest-14)));b.unlocked4=b.unlocked4||earned==='eclair';b.highest5=Math.max(b.highest5,Math.max(0,Math.min(3,highest-18)));b.unlocked5=b.unlocked5||earned==='tart';b.highest6=Math.max(b.highest6,Math.max(0,Math.min(3,highest-22)));b.unlocked6=b.unlocked6||earned==='cinnamonroll';if(earned)b.bestScore=Math.max(b.bestScore||0,game.score);
 if(stamp&&Number.isInteger(stamp.stage)&&stamp.stage>=0&&stamp.stage<LEVELS.length&&!isFinal(stamp.stage))b.stamps[stamp.stage]=Math.max(Number(b.stamps[stamp.stage])||0,stamp.count);
 localStorage.setItem(BOOK,JSON.stringify(b));}catch(e){}
}
function writeSave(stage=game.stage,complete=false){
 if(masterRun||training||deliveryRun||puzzleRun)return;
 try{const earned=complete?game.world.recipe:null,same=stage===game.stage&&!complete,mid=same&&!game.world.final?game.snapshot():null,book=readBook();
 const nextStage=earned==='croissant'?6:earned==='brioche'?10:earned==='chocolate'?14:earned==='eclair'?18:earned==='tart'?22:stage;
 const data=JSON.stringify({version:nextStage>=22?10:nextStage>=18?9:8,stage:nextStage,score:same&&game.world.final?game.stageStartScore:game.score,complete:earned==='cinnamonroll',croissant:book.unlocked||earned==='croissant'||stage>=6,brioche:book.unlocked2||earned==='brioche'||stage>=10,chocolate:book.unlocked3||earned==='chocolate'||stage>=14,eclair:book.unlocked4||earned==='eclair'||nextStage>=18,...(nextStage>=18?{tart:book.unlocked5||earned==='tart'||nextStage>=22}:{}),...(nextStage>=22?{cinnamonroll:book.unlocked6||earned==='cinnamonroll'}:{}),mid});
 if(data!==lastSaved){localStorage.setItem(SAVE,data);lastSaved=data;}if(stage>game.stage||complete)writeBook(nextStage,earned,game.world.final?null:{stage:game.stage,count:game.tokenCount});}catch(e){}
}
function clearSave(){if(masterRun||training||deliveryRun||puzzleRun)return;try{const book=readBook();localStorage.setItem(BOOK,JSON.stringify(book));localStorage.removeItem(SAVE);lastSaved=''}catch(e){}}
function unlockAudio(){try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch(e){}}
// Small deterministic synthesized effects are decoded lazily, then reused. A
// strict polyphony cap protects low-end phones and prevents repeated overlaps.
const soundBuffers=new Map(),soundVoices=new Set();
function stopEffects(){for(const v of soundVoices){try{v.stop()}catch(_){};}soundVoices.clear();}
function sfx(kind){if(muted||!audio||audio.state!=='running'||document.hidden)return false;try{
 let buf=soundBuffers.get(kind);if(!buf){const data=renderSfx(kind,audio.sampleRate);buf=audio.createBuffer(1,data.length,audio.sampleRate);buf.copyToChannel(data,0);soundBuffers.set(kind,buf);}
 while(soundVoices.size>=4){const old=soundVoices.values().next().value;soundVoices.delete(old);try{old.stop()}catch(_){}}
 const v=audio.createBufferSource(),gain=audio.createGain();v.buffer=buf;gain.gain.value=kind==='warning'?.20:kind==='pulse'?.13:.18;v.connect(gain);gain.connect(audio.destination);soundVoices.add(v);v.onended=()=>{soundVoices.delete(v);try{v.disconnect();gain.disconnect()}catch(_){}};v.start();return true;
 }catch(e){return false;}}
function clearInput(){game?.cancelControls();controller.reset();padState={left:false,right:false,jump:false,act:false};inputLatch.clear();contacts.clear();keysDown.clear();for(const k in state)state[k]=false;for(const b of document.querySelectorAll('.pressed'))b.classList.remove('pressed')}
const workshopHiddenState=new Map();
function workshopA11y(active){for(const id of ['canvas','hud','controls','objective','progress','mission','bossbar','protection']){const el=$(id);if(!el)continue;
 if(active&&!workshopHiddenState.has(id)){workshopHiddenState.set(id,{aria:el.getAttribute('aria-hidden'),inert:el.inert});el.inert=true;el.setAttribute('aria-hidden','true');}
 if(!active&&workshopHiddenState.has(id)){const old=workshopHiddenState.get(id);el.inert=old.inert;if(old.aria===null)el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden',old.aria);workshopHiddenState.delete(id);}
}}
function openCard(html){workshopA11y(mode==='routeMap'||mode==='workshop'||mode==='workshopMenu'||mode==='deliveryMenu'||mode==='deliveryResult'||mode==='deliveryLost'||mode==='puzzleMenu'||mode==='puzzleResult'||mode==='puzzleLost'||!!((deliveryRun||puzzleRun)&&['intro','pause','help'].includes(mode)));redrawDirty=true;$('card').innerHTML=html;$('card').scrollTop=0;$('dialog').hidden=false;clearInput()}
function closeCard(){workshopA11y(false);redrawDirty=true;$('dialog').hidden=true;clearInput()}
const badge=(icon,label)=>'<span class="badge"><img src="assets/'+icon+'.png" alt="">'+label+'</span>';
function menu(){
 if(deliveryRun||puzzleRun){game=new Game(0,0);lastHUD='';}masterRun=null;training=null;workSession=null;deliveryRun=null;puzzleRun=null;mode='menu';paused=true;const save=readSave(),passport=readBook();redrawDirty=true;
 openCard('<div class="eyebrow">EIN KLEINES ABENTEUER IN LUXEMBURG</div><h1>Bounzy der Bäcker</h1><p>Sechs echte Backabenteuer! <span class="version">6.1</span></p><p class="menu-lead"><b>26 Welten · 447 Zutaten · 6 echte Rezepte</b><br>Spiel los, sammle Zutaten und besiege die sechs Ofenwächter.</p><div class="menu-main-action"><button class="start" data-command="start">'+(save&&!save.complete?'Weiterspielen · Level '+(save.stage+1):'Abenteuer starten')+'</button> '+(save?'<button class="secondary" data-command="new">Neues Spiel</button>':'')+'</div><div class="levels">'+badge('milk','1 Milch')+badge('egg','2 Eier')+badge('butter','3 Butter')+badge('flour','4 Mehl')+badge('yeast','5 Backzauber')+badge('pastry','6 Croissants')+badge('flour','7–9 Brioche')+badge('swirl','10 Brioche-Finale')+badge('chocolate','11–14 Schokobrötchen')+badge('eclair','15–18 Éclairs')+badge('tart','19–22 Quetschentaart')+badge('cinnamonroll','23–26 Zimtschnecken')+'</div>'+(passport.unlocked?' <button class="secondary" data-command="recipe">Croissant-Rezept</button>':'')+(passport.unlocked2?' <button class="secondary" data-command="recipe2">Brioche-Rezept</button>':'')+(passport.unlocked3?' <button class="secondary" data-command="recipe3">Schokobrötchen-Rezept</button>':'')+(passport.unlocked4?' <button class="secondary" data-command="recipe4">Éclair-Rezept</button>':'')+(passport.unlocked5?' <button class="secondary" data-command="recipe5">Quetschentaart-Rezept</button>':'')+(passport.unlocked6?' <button class="secondary" data-command="recipe6">Zimtschnecken-Rezept</button>':'')+' <button class="secondary master-entry" data-command="masterMenu">🏅 Meisterlauf</button> <button class="secondary school-entry" data-command="schoolMenu">🎓 Backschule</button> <button class="secondary workshop-entry" data-command="workshopMenu">🥐 Backwerkstatt</button> <button class="secondary delivery-entry" data-command="deliveryMenu">🧺 Lieferdienst</button> <button class="secondary puzzle-entry" data-command="puzzleMenu">🔑 Rätselwerkstatt</button> <button class="secondary progress-entry" data-command="progress">📊 Mein Fortschritt</button> <button class="secondary passport-button" data-command="book">📖 Backpass</button>'+' <button class="secondary" data-command="help">Steuerung</button> <button class="secondary feedback-entry" data-command="feedback">💬 Feedback geben</button> <button class="secondary" id="installApp">App installieren</button><details class="menu-history"><summary>Was ist neu?</summary><p><b>6.1: Sieben steuerbare Backblech-Aufzüge in der Zimtschnecken-Reise.</b> Stelle dich auf das Blech, halte HEBEN und springe bei Grün zur oberen Zutat. Dazu eine interaktive Zimtschnecken-Backwerkstatt mit 17 echten Schritten, zwölf Schnecken auf dem Blech und Spielofen.</p><p><b>6.0: Die Zimtschnecken-Reise.</b> Drei neue sehr lange Welten mit 102 Zutaten, elf echten Backstationen, wechselnden Portionier-Fenstern, Gewürzmarkt, Teiggalerie und Spiralbackstube. Im Finale wartet ein neuer Wächter mit Zimtwirbel: zuerst springen, dann wieder am Boden bleiben. Ein sechstes Hausrezept.</p><p><b>5.8: Streckenkarte in der Pause.</b> Sieh in langen Levels sofort, wo Zutaten oder Backstationen fehlen, welche Richtung du laufen musst und wo dein Speicherpunkt liegt.</p><p>Schon in 5.7: 22 Welten und 345 Zutaten. <b>Neu:</b> Welten 16, 17, 20 und 21 sind jeweils um zwei verpflichtende, große Streckenabschnitte erweitert: neuer Backhof und Ofenhalle, bewegliche Backbleche, hohe Sprungkissen, gut angekündigte Gegner und sichere neue Speicherpunkte. Keine vorhandene Zutat geht verloren. Vier echte Backwaagen mit steigendem Schwierigkeitsgrad: wähle auf einem Höhenpfad die passenden Gramm-Gewichte, betrete das bewegliche Podest und fahre für einen einmaligen Bonus hoch und wieder sicher herunter. Vier drehbare Mühlenräder mit echten beweglichen Backkörben: einschalten, bei Grün aufspringen, mitfahren und am anderen Ufer mit einem Sprung sicher aussteigen. Jede Fahrt bringt einmalig Bonuspunkte; der gewöhnliche Sprungweg bleibt frei. Vier echte Gärkammer-Bonuspfade: Temperatur im grünen Bereich halten, dann auf zwei bis drei neue hohe Podeste springen. Fehler kosten keine Zutaten; jeder Bonus ist einmalig. Lebendige, fein gezeichnete Flüsse mit Lichtreflexen und naturnahen Ufern, plus sichtbare Ein- und Ausstiegshilfe an den Fähren. Die großen Szenenbilder werden passend zur Spielwelt geladen. Schwingende Mehlsack-Pendel mit sichtbarer Ruhe-, Warn- und Schwungphase in neun späten Welten. Backe die Quetschentaart nach dem Freischalten selbst in der Backwerkstatt: Mürbeteig, passende Zutaten und echtes kreisförmiges Belegen. Pflücke reife Zwetschgen im Obstgarten, sortiere Zutaten in echten Kisten, rolle den Mürbeteig aus und weiche dem Zwetschgenregen beim Meisterfinale aus. Vier neue Luxemburger Schauplätze. Gamepad, Kamera und Spielgeräusche bleiben erhalten. Deine bisherigen Rezepte und Fortschritte bleiben erhalten.</p></details><p class="mini">Pfeile/A/D = laufen · Leertaste = Sprung · X = Angriff. Optional: Standard-Gamepad mit Stick/Steuerkreuz, A = Sprung, X/B = Aktion, Start = Pause. Menüs per Touch/Maus.</p>');
}
function start(fresh=false){
 masterRun=null;training=null;deliveryRun=null;puzzleRun=null;const save=fresh?null:readSave();try{localStorage.setItem(BOOK,JSON.stringify(readBook()))}catch(e){}if(fresh)clearSave();
 game=new Game(save&&!save.complete?save.stage:0,save&&!save.complete?save.score:0);if(save?.mid&&game.restore(save.mid)){game.checkpointSave=game.snapshot()}particles=[];lastHUD='';intro();
}
function puzzleMenu(){
 if(puzzleRun||deliveryRun){game=new Game(0,0);lastHUD='';}puzzleRun=null;deliveryRun=null;training=null;masterRun=null;workSession=null;mode='puzzleMenu';paused=true;const records=PU.read(localStorage);const rows=PU.ROOMS.map((d,i)=>{const a=PU.available(records,i),r=records[i];return '<button class="delivery-route puzzle-route '+(a?'':'locked')+'" data-command="puzzleBegin" data-stage="'+i+'" '+(a?'':'disabled')+'><span class="delivery-route-icon"><img src="assets/puzzle-lever.png" alt=""></span><span><b>'+d.name+'</b><small>'+d.levers.length+' Hebel · '+(a?(r?PU.MEDALS[r.medal]+' · Bestzeit '+PU.format(r.fastest):'Rätsel '+(i+1)):'Voriges Rätsel lösen')+'</small></span><strong>'+(a?(r?'✓':'▶'):'🔒')+'</strong></button>';}).join('');
 openCard('<div class="delivery-panel puzzle-panel" role="dialog" aria-modal="true" aria-label="Bounzys Rätselwerkstatt"><div class="eyebrow">BACKSTUBEN-GEHEIMNISSE</div><h2>🔑 Rätselwerkstatt</h2><p>Lege Hebel in der richtigen Reihenfolge um. So öffnen sich echte Brücken und Tore und Aufzüge beginnen zu fahren. <b>Am Hebel ANGRIFF (X) kurz drücken.</b></p><div class="delivery-grid">'+rows+'</div><p class="mini">Drei unabhängige Rätsel. Gold für fehlerfrei und schnell, Silber mit wenigen Fehlern, Bronze für Abschluss. Kein Zeitdruck außer dem kurzen letzten Siegel-Fenster. Nur lokale Rekorde, Kampagne bleibt unverändert.</p><button class="secondary" data-command="menu">Hauptmenü</button></div>');
}
function puzzleBegin(i){
 if(!PU.available(PU.read(localStorage),i))return;training=null;masterRun=null;workSession=null;deliveryRun=null;puzzleRun=PU.create(i);game=puzzleRun.game;particles=[];lastHUD='';mode='intro';paused=true;const d=puzzleRun.def;
 setText($('mission'),PU.instruction(puzzleRun));
 openCard('<div class="delivery-panel puzzle-panel" role="dialog" aria-modal="true" aria-label="Bounzys Rätselwerkstatt"><div class="eyebrow">RÄTSELWERKSTATT · KAMMER '+(i+1)+'/3</div><h2>'+d.name+'</h2><div class="delivery-hero"><img src="assets/puzzle-lever.png" alt=""><div><b>'+d.levers.length+' Hebel · '+d.levers.map(s=>s.label).join(' → ')+'</b><p>'+d.desc+'</p></div></div><div class="delivery-medal-strip"><span>🥇 '+PU.format(d.gold)+' · fehlerfrei</span><span>🥈 '+PU.format(d.silver)+' · bis 2 Fehler</span><span>🥉 Ausgang erreichen</span></div><p>Zum Hebel gehen oder springen, ANGRIFF (X) loslassen und kurz neu drücken. Folge den nummerierten Hebeln. Die Brücke, der Aufzug und die Türen reagieren tatsächlich!</p><button class="start" data-command="play">Rätsel starten</button> <button class="secondary" data-command="puzzleMenu">Zurück</button></div>');
}
function puzzleFinish(){
 if(!puzzleRun?.finished||puzzleRun.resultShown)return;const rt=puzzleRun,res=PU.grade(rt);if(!res)return;rt.resultShown=true;const r=PU.save(localStorage,res),medal=res.medal===3?'🥇':res.medal===2?'🥈':'🥉';mode='puzzleResult';paused=true;
 openCard('<div class="delivery-panel puzzle-panel" role="dialog" aria-modal="true" aria-label="Bounzys Rätselwerkstatt"><div class="eyebrow">RÄTSELWERKSTATT · KAMMER GEÖFFNET</div><h2>'+medal+' '+PU.MEDALS[res.medal]+' gelöst!</h2><div class="delivery-hero"><img src="assets/puzzle-lever.png" alt=""><div><b>'+rt.next+' / '+rt.levers.length+' Hebel aktiviert</b><p>Der echte Ausgang ist erreicht!</p></div></div><div class="master-result"><strong>'+PU.format(res.seconds)+'</strong><span>Aktive Spielzeit</span><span>'+res.errors+' Fehler · '+res.damage+' Herzverlust'+(res.damage===1?'':'e')+'</span></div><p>'+(r.saved?'Dein lokaler Rekord: '+PU.MEDALS[r.best.medal]+' · '+PU.format(r.best.fastest)+'.':'Das Ergebnis ist sichtbar, konnte aber nicht gespeichert werden.')+'</p>'+(r.saved&&rt.index<PU.ROOMS.length-1?'<button class="start" data-command="puzzleNext">Nächstes Rätsel</button> ':'')+'<button class="secondary" data-command="puzzleAgain">Nochmal</button> <button class="secondary" data-command="puzzleMenu">Zur Auswahl</button> <button class="secondary" data-command="menu">Hauptmenü</button></div>');
}
function puzzleLost(){
 if(!puzzleRun||puzzleRun.resultShown)return;puzzleRun.resultShown=true;mode='puzzleLost';paused=true;
 openCard('<div class="delivery-panel puzzle-panel" role="dialog" aria-modal="true" aria-label="Bounzys Rätselwerkstatt"><div class="eyebrow">RÄTSELWERKSTATT · NEUER VERSUCH</div><h2>Alle Herzen verloren</h2><p>'+puzzleRun.next+' / '+puzzleRun.levers.length+' Hebel geschafft. Versuche die Kammer mit drei neuen Herzen erneut. Die Kampagne bleibt unberührt.</p><button class="start" data-command="puzzleAgain">Nochmal versuchen</button> <button class="secondary" data-command="puzzleMenu">Zur Auswahl</button></div>');
}
function deliveryMenu(){
 if(deliveryRun||puzzleRun){game=new Game(0,0);lastHUD='';}deliveryRun=null;puzzleRun=null;training=null;masterRun=null;workSession=null;mode='deliveryMenu';paused=true;const records=DR.read(localStorage);const rows=DR.ROUTES.map((d,i)=>{const a=DR.available(records,i),r=records[i];return '<button class="delivery-route '+(a?'':'locked')+'" data-command="deliveryBegin" data-stage="'+i+'" '+(a?'':'disabled')+'><span class="delivery-route-icon"><img src="assets/'+d.icon+'.png" alt=""></span><span><b>'+d.name+'</b><small>'+d.ids.length+' Bestellungen · '+d.product+' · '+(a?(r?DR.GRADES[r.medal]+' · Bestzeit '+DR.format(r.fastest):'Zeitlimit '+DR.format(d.limit)):'Vorige Tour schaffen')+'</small></span><strong>'+(a?(r?'✓':'▶'):'🔒')+'</strong></button>';}).join('');
 openCard('<div class="delivery-panel" role="dialog" aria-modal="true" aria-label="Bounzys Lieferdienst"><div class="eyebrow">BOUNZYS BACKWAREN AUF TOUR</div><h2>🧺 Lieferdienst</h2><p>Bring die Bestellungen in der richtigen Reihenfolge zu den Abholständen. Springe zu hohen Adressen, benutze Aufzüge und weiche Hindernissen aus. <b>Am leuchtenden Stand kurz stehen bleiben!</b></p><div class="delivery-grid">'+rows+'</div><p class="mini">Zeit läuft nur im Spiel. Treffer kosten ein Herz und 4 Sekunden. Drei Herzen, bei null oder Ablauf endet die Tour. Nur persönliche lokale Rekorde, kein Geld, kein Online-Ranking. Dein Abenteuer bleibt unverändert.</p><button class="secondary" data-command="menu">Hauptmenü</button></div>');
}
function deliveryBegin(i){
 if(!DR.available(DR.read(localStorage),i))return;training=null;masterRun=null;workSession=null;deliveryRun=DR.create(i);game=deliveryRun.game;particles=[];lastHUD='';mode='intro';paused=true;
 const d=deliveryRun.def;setText($('mission'),DR.instruction(deliveryRun));
 openCard('<div class="delivery-panel" role="dialog" aria-modal="true" aria-label="Bounzys Lieferdienst"><div class="eyebrow">LIEFERDIENST · TOUR '+(i+1)+'/3</div><h2>'+d.name+'</h2><div class="delivery-hero"><img src="assets/delivery-station.png" alt=""><div><b>'+d.ids.length+' '+d.product+'-Bestellungen</b><p>'+d.intro+'</p></div></div><div class="delivery-medal-strip"><span>🥇 '+DR.format(d.gold)+' · ohne Herzverlust</span><span>🥈 '+DR.format(d.silver)+' · mindestens 2 Herzen</span><span>🥉 Ziel vor '+DR.format(d.limit)+'</span></div><p>Der Pfeil zeigt zum nächsten Stand. Dort kurz anhalten, bis die Übergabe grün bestätigt wird. Danach zur nächsten Adresse. Ein Treffer: +4 Sekunden. Pause hält die Uhr an.</p><button class="start" data-command="play">Lieferung starten</button> <button class="secondary" data-command="deliveryMenu">Zurück</button></div>');
}
function deliveryFinish(){
 if(!deliveryRun?.finished||deliveryRun.resultShown)return;const rt=deliveryRun,d=rt.def,res=DR.grade(rt);if(!res)return;rt.resultShown=true;const r=DR.save(localStorage,res),medal=res.medal===3?'🥇':res.medal===2?'🥈':'🥉';mode='deliveryResult';paused=true;
 openCard('<div class="delivery-panel" role="dialog" aria-modal="true" aria-label="Bounzys Lieferdienst"><div class="eyebrow">LIEFERDIENST · TOUR ERFOLGREICH</div><h2>'+medal+' '+DR.GRADES[res.medal]+' ausgeliefert!</h2><div class="delivery-hero"><img src="assets/delivery-station.png" alt=""><div><b>'+rt.next+' / '+rt.stations.length+' Bestellungen</b><p>'+d.product+' an alle Adressen geliefert!</p></div></div><div class="master-result"><strong>'+DR.format(res.seconds)+'</strong><span>Spielzeit inklusive Treffer-Strafe</span><span>♥ '+res.hearts+'/3 Herzen · '+res.damage+' Herzverlust'+(res.damage===1?'':'e')+'</span></div><p>'+(r.saved?'Dein lokaler Rekord: '+DR.GRADES[r.best.medal]+' · '+DR.format(r.best.fastest)+'.':'Das Ergebnis ist sichtbar, konnte aber nicht gespeichert werden.')+'</p>'+(r.saved&&rt.index<DR.ROUTES.length-1?'<button class="start" data-command="deliveryNext">Nächste Tour</button> ':'')+'<button class="secondary" data-command="deliveryAgain">Nochmal</button> <button class="secondary" data-command="deliveryMenu">Zur Auswahl</button> <button class="secondary" data-command="menu">Hauptmenü</button></div>');
}
function deliveryLost(){
 if(!deliveryRun||deliveryRun.resultShown)return;deliveryRun.resultShown=true;mode='deliveryLost';paused=true;
 openCard('<div class="delivery-panel" role="dialog" aria-modal="true" aria-label="Bounzys Lieferdienst"><div class="eyebrow">LIEFERDIENST · VERSUCH BEENDET</div><h2>'+(deliveryRun.reason==='time'?'Zeit abgelaufen':'Alle Herzen verloren')+'</h2><p>'+deliveryRun.next+' / '+deliveryRun.stations.length+' Bestellungen geschafft. Kein Problem: Versuche es mit drei Herzen und voller Lieferzeit erneut.</p><p>Das Abenteuer, alle Rezepte und bisherige Rekorde sind unverändert.</p><button class="start" data-command="deliveryAgain">Nochmal versuchen</button> <button class="secondary" data-command="deliveryMenu">Zur Auswahl</button></div>');
}
function masterMenu(){
 training=null;masterRun=null;deliveryRun=null;puzzleRun=null;mode='masterMenu';paused=true;const b=readBook(),records=MR.read(localStorage);const won=Object.keys(records).length;
 const cards=LEVELS.slice(0,14).map((l,i)=>{const a=MR.available(b,i),rec=records[i],label=rec?MR.names[rec.medal]+' · Bestzeit '+MR.format(rec.fastest):a?'Noch kein Ergebnis':'Erst im Abenteuer schaffen';return '<button class="master-world '+(a?'':'locked')+(rec?' medal-'+rec.medal:'')+'" data-command="masterBegin" data-stage="'+i+'" '+(a?'':'disabled')+'><span class="master-badge">'+(rec?(rec.medal===3?'🥇':rec.medal===2?'🥈':'🥉'):a?'⏱':'🔒')+'</span><span><b>Level '+(i+1)+' · '+l.name+'</b><small>'+label+'</small></span></button>';}).join('');
 openCard('<div class="master-panel"><div class="eyebrow">PERSÖNLICHE HERAUSFORDERUNG</div><h2>🏅 Meisterlauf</h2><p>Spiele bereits geschaffte Welten erneut. Die Zeit läuft nur beim Spielen. Bei 0 Herzen beginnst du den Lauf von vorn. Dein Abenteuer und alle Rezepte bleiben unverändert.</p><div class="master-rules"><span>🥉 Bronze: Ziel erreichen</span><span>🥈 Silber: Richtzeit, 2 Herzen'+(true?' + 2 Goldähren (bei Zutatenwelten)':'')+'</span><span>🥇 Gold: Best-Richtzeit, kein Herzverlust + alle Goldähren (bei Zutatenwelten)</span></div><p class="master-small">'+won+' / 14 Welten mit Medaille · Nur deine lokalen Bestzeiten und Medaillen, kein Online-Ranking.</p><div class="master-grid">'+cards+'</div><button class="secondary" data-command="menu">Hauptmenü</button></div>');
}
function masterBegin(stage){
 if(!MR.available(readBook(),stage))return;training=null;game=new Game(stage,0);removeTrayGuards(game.world);removeCampaignMovement(game.world);delete game.world.shutters;delete game.world.winds;delete game.world.crumbs;delete game.world.crumbRoutes;masterRun=MR.create(stage,game.world);particles=[];lastHUD='';mode='intro';paused=true;
 openCard('<div class="eyebrow">🏅 MEISTERLAUF · GETRENNT VOM ABENTEUER</div><h2>Level '+(stage+1)+' · '+game.world.name+'</h2><p><b>Gold-Richtzeit: '+MR.format(masterRun.limits.gold)+' · Silber: '+MR.format(masterRun.limits.silver)+'</b></p><p>'+(game.world.final?'Besiege den Wächter und laufe zum goldenen Ofen. Gold ohne Herzverlust; Silber mit mindestens zwei Herzen.':'Sammle alle Zutaten. Gold: alle drei Goldähren ohne Herzverlust; Silber: zwei Goldähren, zwei Herzen.')+'</p><p>Du hast drei Herzen. Bei Niederlage startet der Lauf neu. Eine Pause hält die Uhr an; es gibt keine Fortsetzung nach Schließen der Seite.</p><button class="start" data-command="play">Meisterlauf starten</button> <button class="secondary" data-command="masterMenu">Zurück</button>');
}
function masterFinish(){
 if(!masterRun||masterRun.finished)return;const result=MR.medal(masterRun,game);if(!result)return;masterRun.finished=true;const r=MR.save(localStorage,result),medal=result.medal===3?'🥇':result.medal===2?'🥈':'🥉';mode='masterResult';paused=true;
 openCard('<div class="eyebrow">MEISTERLAUF · ERGEBNIS</div><h2>'+medal+' '+MR.names[result.medal]+' erreicht!</h2><div class="master-result"><strong>'+MR.format(result.seconds)+'</strong><span>Aktive Spielzeit</span><span>♥ '+result.hearts+'/3 Herzen · '+result.damage+' Herzverlust'+(result.damage===1?'':'e')+(masterRun.final?'':' · ✦ '+result.tokens+'/3 Goldähren')+'</span></div><p>'+(r.saved?'Dein persönlicher Rekord: '+MR.names[r.best.medal]+' · Schnellste Zeit '+MR.format(r.best.fastest)+'.':'Der Browser konnte den Rekord nicht speichern. Dein Ergebnis ist trotzdem sichtbar.')+'</p><p>Deine Kampagne und Rezepte wurden nicht verändert.</p><button class="start" data-command="masterAgain">Nochmal versuchen</button> <button class="secondary" data-command="masterMenu">Zur Welt-Auswahl</button> <button class="secondary" data-command="menu">Hauptmenü</button>');
}
function masterLost(){mode='masterLost';paused=true;openCard('<div class="eyebrow">MEISTERLAUF · VERSUCH BEENDET</div><h2>Alle Herzen verloren</h2><p>Du beginnst diesen Meisterlauf wieder von ganz vorn. Dein Abenteuer, deine Rezepte und bisherige Medaillen sind unverändert.</p><button class="start" data-command="masterAgain">Neu versuchen</button> <button class="secondary" data-command="masterMenu">Zur Welt-Auswahl</button>');}
function schoolMenu(){
 training=null;masterRun=null;deliveryRun=null;puzzleRun=null;mode='schoolMenu';paused=true;const done=PR.readSchool(localStorage),cards=SC.LESSONS.map((l,i)=>'<button class="school-world" data-command="schoolBegin" data-stage="'+i+'"><strong>'+l.icon+'</strong><span><b>'+String(i+1)+'. '+l.name+'</b><small>'+l.goal+(done.includes(i)?' · ✓ geschafft':'')+'</small></span></button>').join('');
 openCard('<div class="eyebrow">OHNE RISIKO AUSPROBIEREN</div><h2>🎓 Bounzys Backschule</h2><p>Vier echte kurze Übungswelten. Du spielst selbst. Dein Abenteuer, deine Rezepte und deine Meister-Medaillen bleiben unverändert.</p><div class="school-grid">'+cards+'</div><button class="secondary" data-command="menu">Hauptmenü</button>');
}
function schoolBegin(i){
 if(!Number.isInteger(i)||i<0||i>=SC.LESSONS.length)return;masterRun=null;training=SC.create(i);game=training.game;particles=[];lastHUD='';mode='intro';paused=true;const l=SC.LESSONS[i];$('mission').textContent=l.goal;
 openCard('<div class="eyebrow">🎓 BACKSCHULE · ÜBUNG '+(i+1)+'/4</div><h2>'+l.name+'</h2><div class="school-symbol">'+l.icon+'</div><p>'+l.detail+'</p><p class="challenge">'+l.goal+'</p><button class="start" data-command="play">Jetzt selbst üben</button> <button class="secondary" data-command="schoolMenu">Zurück</button>');
}
function schoolFinish(){
 if(!training||!training.finished)return;mode='schoolResult';paused=true;$('mission').textContent='✓ Übung geschafft!';if(game.mode==='play')game.mode='clear';const i=training.index,l=SC.LESSONS[i],savedProof=PR.markSchool(localStorage,i);
 openCard('<div class="eyebrow">🎓 BACKSCHULE · ECHT GESCHAFFT</div><h2>✓ Übung '+(i+1)+' geschafft!</h2><div class="school-symbol">✓</div><p>'+l.done+'</p><p>Deine normalen Spielstände wurden nicht verändert. '+(savedProof?'Übung im persönlichen Fortschritt vermerkt.':'Die Übung ist geschafft, konnte aber nicht dauerhaft vermerkt werden.')+'</p>'+(i<3?'<button class="start" data-command="schoolNext">Nächste Übung</button> ':'')+'<button class="secondary" data-command="schoolAgain">Nochmal üben</button> <button class="secondary" data-command="schoolMenu">Alle Übungen</button> <button class="secondary" data-command="menu">Hauptmenü</button>');
}
function schoolLost(){if(!training)return;mode='schoolLost';paused=true;$('mission').textContent='Übung erneut versuchen!';openCard('<div class="eyebrow">BACKSCHULE · PROBIER ES NOCHMAL</div><h2>Kein Problem!</h2><p>Übung macht den Meister. Du beginnst diese Übung wieder mit drei Herzen. Dein Abenteuer und alle Rezepte bleiben unverändert.</p><button class="start" data-command="schoolAgain">Nochmal üben</button> <button class="secondary" data-command="schoolMenu">Alle Übungen</button>');}
let progressReturn='menu';
function showProgress(from=mode){
 progressReturn=from==='pause'?'pause':'menu';mode='progress';paused=true;
 const b=readBook(),save=readSave(),world=save&&Number.isInteger(save.stage)?new Game(save.stage,0).world:null;
 const a=PR.derive(b,save,MR.read(localStorage),PR.readSchool(localStorage),world);
 const meter=(n,max,label)=>'<div class="progress-meter" role="progressbar" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+n+'"><i style="width:'+(max?100*n/max:0)+'%"></i></div>';
 const metric=(icon,n,max,label)=>'<section class="progress-metric"><span class="progress-symbol">'+icon+'</span><strong>'+n+' / '+max+'</strong><span>'+label+'</span>'+meter(n,max,label)+'</section>';
 const chapter=a.chapters.map(x=>'<section class="progress-chapter"><img src="assets/'+x.icon+'.png" alt=""><div><b>'+x.name+'</b><small>'+x.done+' / '+x.total+' Welten · '+(x.earned?'✓ Rezept frei':'Rezept noch gesperrt')+'</small>'+meter(x.done,x.total,x.name+' Welten')+'<small>✦ '+x.wheat+' / '+x.wheatMax+' Goldähren</small></div></section>').join('');
 const now=a.current?'<section class="progress-current"><small>DEIN AKTUELLES ABENTEUER</small><b>Level '+(a.current.stage+1)+' · '+a.current.title+'</b><span>'+(a.current.final?'Finale · Wächter besiegen':a.current.taken+' / '+a.current.total+' Zutaten gespeichert')+(a.current.stations?' · '+a.current.stations.done+'/'+a.current.stations.total+' Backstationen':'')+' · '+a.current.score.toLocaleString('de-DE')+' Punkte</span>'+(!a.current.final?meter(a.current.taken,a.current.total,'Gespeicherte Zutaten'):'')+'</section>':'<section class="progress-current"><small>DEIN AKTUELLES ABENTEUER</small><b>'+(a.recipes===6?'Alle sechs Rezepte geschafft!':'Starte dein erstes Abenteuer!')+'</b></section>';
 openCard('<div class="progress-panel"><div class="progress-top"><button class="secondary" data-command="progressBack">← Zurück</button><span class="eyebrow">NUR AUF DIESEM GERÄT</span></div><h2>📊 Mein Fortschritt</h2>'+now+'<div class="progress-metrics">'+metric('🏁',a.worlds,LEVELS.length,'Welten geschafft')+metric('📖',a.recipes,6,'Rezepte frei')+metric('✦',a.wheat,a.wheatMax,'Goldähren in geschafften Welten')+metric('🏅',a.medalCount,14,'Meisterlauf-Medaillen')+metric('🎓',a.schoolDone.length,4,'Backschule geschafft')+'</div><h3>Dein Backabenteuer</h3><div class="progress-chapters">'+chapter+'</div><div class="progress-summary"><b>🏅 Meisterlauf: </b>🥇 '+a.medals[3]+' Gold · 🥈 '+a.medals[2]+' Silber · 🥉 '+a.medals[1]+' Bronze</div><div class="progress-summary"><b>🎓 Backschule: </b>'+SC.LESSONS.map((l,i)=>(a.schoolDone.includes(i)?'✓ ':'○ ')+l.name).join(' · ')+'<small>Übungen werden seit Version 2.5 separat vermerkt.</small></div><p class="mini">Nur lokal gespeicherte Ergebnisse. Keine Namen, keine Internet-Rangliste, keine Datenübertragung.</p><button class="start" data-command="progressBack">Zurück</button></div>');
}
function progressBack(){if(progressReturn==='pause'){mode='play';pause();}else menu();}
let bookReturn='menu';
function showBook(from=mode){
 bookReturn=from;mode='book';paused=true;const b=readBook(),save=readSave(),active=save?.complete?25:save?.stage??0;
 let cards=bookTips.map((v,i)=>{const done=i<5?i<b.highest:i===5?b.unlocked:i<9?i-6<b.highest2:i===9?b.unlocked2:i<13?i-10<b.highest3:i===13?b.unlocked3:i<17?i-14<b.highest4:i===17?b.unlocked4:i<21?i-18<b.highest5:i===21?b.unlocked5:i<25?i-22<b.highest6:b.unlocked6,here=!done&&i===active,locked=!done&&!here;
  const stamp=Number(b.stamps[i])||0;
  return '<section class="book-page '+(done?'done':here?'current':'locked')+'"><img src="assets/'+v[0]+'.png" alt=""><div><small>WELT '+(i+1)+' · '+(done?'GESCHAFFT':here?'DEINE MISSION':'NOCH GESPERRT')+'</small><h3>'+v[1]+'</h3><span>'+(done&&!isFinal(i)?v[2]:(isFinal(i)?(done?'Geschafft! Das Rezept ist frei.':'Das Rezept wartet beim Ofenwächter.'):'Sammle die Zutaten in dieser Welt.'))+'</span>'+(done&&!isFinal(i)?'<p>'+v[3]+'</p><strong class="stamp">✦ '+stamp+'/3 Goldähren</strong>':'')+'</div></section>';
 }).join('');
 openCard('<div class="book-nav"><button class="secondary" data-command="bookBack">← Zurück</button><span>BOUNZYS BACKPASS</span></div><h2>Dein Rezeptbuch</h2><p>'+b.highest+' / 5 Croissant-Welten · '+b.highest2+' / 3 Brioche-Welten · '+b.highest3+' / 3 Schoko-Welten · '+b.highest4+' / 3 Éclair-Welten · '+b.highest5+' / 3 Quetschentaart-Welten · '+b.highest6+' / 3 Zimtschnecken-Welten · '+(b.unlocked6?'Alle sechs Rezepte freigeschaltet!':b.unlocked5?'Fünf Rezepte freigeschaltet!':b.unlocked4?'Vier Rezepte freigeschaltet!':b.unlocked3?'Drei Rezepte freigeschaltet!':b.unlocked2?'Zwei Rezepte freigeschaltet!':b.unlocked?'Croissant-Rezept freigeschaltet!':'Rezepte gibt es erst nach dem jeweiligen Finale.')+'</p><div class="book-grid">'+cards+'</div>'+(b.unlocked?'<button class="start" data-command="recipe">Croissant-Rezept</button> ':'')+(b.unlocked2?'<button class="secondary" data-command="recipe2">Brioche-Rezept</button> ':'')+(b.unlocked3?'<button class="secondary" data-command="recipe3">Schokobrötchen-Rezept</button> ':'')+(b.unlocked4?'<button class="secondary" data-command="recipe4">Éclair-Rezept</button> ':'')+(b.unlocked5?'<button class="secondary" data-command="recipe5">Quetschentaart-Rezept</button> ':'')+(b.unlocked6?'<button class="secondary" data-command="recipe6">Zimtschnecken-Rezept</button> ':'')+'<button class="secondary" data-command="bookBack">Zurück</button>');
}
function bookBack(){
 const from=bookReturn;if(from==='play'){play()}else if(from==='pause'){mode='play';pause()}else if(from==='intro'){intro()}else if(from==='clear')clear();else menu();
}
function intro(){mode='intro';paused=true;const l=game.world;loadChapterArt(game.stage,game.world);
 $('mission').textContent=l.final?'Das große Ofenfinale – Zutaten gesichert!':'Sammle '+game.total+' Zutaten!';
 const controls='<div class="guide-grid"><div><strong>◀ ▶</strong><p><b>Laufen</b><br>Pfeile / A D / Stick</p></div><div><strong>▲</strong><p><b>Springen</b><br>Touch / Leertaste / A</p></div><div><strong>✦</strong><p><b>Angriff</b><br>Halten: Mehl / X oder B</p></div><div><img src="assets/feather.png" alt=""><p><b>Doppelsprung</b><br>Feder holen, zweimal springen</p></div></div>';
 const action='<button data-command="play" class="start">Los geht’s!</button> <button data-command="help" class="secondary">Steuerung</button>';
 const cues=[];
 if(l.final){if(l.boss?.cinnamon)cues.push('Zimtwirbel: erst über die gelbe Bodenrolle springen, danach wieder am Boden bleiben. Die blaue Luftrolle folgt mit Verzögerung.');if(l.boss?.tart)cues.push('Zwetschgenregen: violette Fallmarkierung verlassen. Bei zwei Früchten auf die freie Seite laufen.');cues.push('Gelbe Bodenrolle: springen. Blaues Fluggebäck: am Boden bleiben. Dampf: raus aus der Markierung.',l.boss?.eclair?'Den Wächter nur in der goldenen Öffnung treffen. Zutaten bleiben bei einer Niederlage gespeichert.':'Nur im goldenen Konterfenster Mehl-Angriff halten. Zutaten bleiben bei einer Niederlage gespeichert.');if(l.boss?.eclair)cues.push('Doppeldampf: beide gelb markierten Säulen zur freien Seite verlassen. Türkise Glasurwalzen: SPRUNG oder am Boden zum Wächter richten und ANGRIFF (X). Bei wenig Gegnerenergie kommen zwei. Goldene Öffnung: Wächter angreifen.');}
 else{
  cues.push('Sammle alle Zutaten. Goldener Pfeil zeigt den Weg. Leuchtende Wegmarken speichern den Fortschritt. In der Pause zeigt die Streckenkarte fehlende Zutaten und Speicherpunkte.');
  if(l.lateExtension)cues.push('Zwei neue Pflichtabschnitte am Ende: bewegliches Backblech im Backhof, hohes Sprungkissen in der Ofenhalle und vier zusätzliche Zutaten. Neue Speicherpunkte schützen deinen Fortschritt.');
  if(l.scaleRoutes?.length)cues.push('Backwaage: Oben die Waage einschalten. Zur Waage springen und auf den passenden Gewichten X tippen (erneut = entfernen). Genau '+l.scaleRoutes[0].target+' g einstellen, dann rechts auf das Podest gehen und stehen bleiben.');
  if(l.wheelRoutes?.length)cues.push('Mühlenrad: freiwillig am Ufer stehen, RAD STARTEN tippen. Bei GRÜN aufspringen und stehen bleiben. Am anderen Ufer nur SPRUNG tippen; zum sicheren Land. Andere Richtung bleibt frei. Bis zu '+l.wheelRoutes[0].reward+' Bonuspunkte!');
  if(l.proofChambers?.length)cues.push('Gärkammer-Bonus: auf dem oberen Podest stehen bleiben. HEIZEN (X) halten und loslassen, Temperatur im Grünfeld halten. Dann die neuen Podeste 1 → 2'+(l.proofChambers[0].steps.length===3?' → 3':'')+' in der Zeit erreichen. Freiwillig, Spielzeit ist keine echte Gehzeit.');
  if(l.pendulums?.length)cues.push('Mehlsack-Pendel: markierten Schwungbereich bei GELB/ROT freihalten. GRÜN = am Boden vorbeilaufen; grüner Balken zeigt die verbleibende Zeit.');
  if(l.earlyRoof)cues.push(l.earlyRoof.name+': freiwillig über zusätzliche Podeste zur dritten Goldähre springen. Bewegte Decks tragen dich mit. Alle Zutaten findest du weiterhin wie zuvor.');
  if(l.pressureLifts?.length)cues.push('Kupferaufzug: aufsteigen, HEBEN (Angriff/X) halten und oben loslassen, dann SPRUNG zum Podest. Loslassen senkt dich langsam ab.');
  if(l.caramelPlatforms?.length)cues.push('Karamell-Waffeln: nach dem Landen sofort weiter SPRINGEN. Die Waffel bricht wirklich, kommt aber nach gut zwei Sekunden zurück. Sicher auf dem unteren Weg neu versuchen.');
  if(l.harvest?.length)cues.push('Pflückweg: auf den Ast springen, auf VIOLETT / REIF warten und ANGRIFF (X/B) kurz tippen. Unreife Früchte bleiben am Baum.');
  if(l.stations?.some(q=>q.type==='sort'))cues.push('Sortierhof: Das Symbol zeigt die gewünschte Zutat. Zur passenden Kiste gehen, stehen bleiben und ANGRIFF tippen. Falsche Kiste verliert keine Zutaten.');
  if(l.stations?.some(q=>q.type==='rollDough'))cues.push('Mürbeteig ausrollen: ANGRIFF halten, dann im grünen Feld loslassen. Nicht zu dünn rollen.');
  if(l.stations?.length)cues.push((l.chapter===6?'Zimtschnecken: ':l.chapter===5?'Quetschentaart: ':'Konditorei: ')+l.stations.length+' echte Backstationen. Zutaten davor sammeln und am Tisch anhalten. '+(l.stations.some(q=>holdStation(q))?'ANGRIFF halten und bei Grün loslassen. ':'')+(l.stations.some(q=>q.type==='rhythm')?'Bei Grün kurz ANGRIFF tippen. ':'')+(l.stations.some(q=>q.type==='portion')?'Bei jeder Portion wechselt das grüne Feld. ':'')+'Das Tor öffnet wirklich nach der Aufgabe.');
  if(l.springs?.length)cues.push('↑ Sprungkissen: erst auf dem Kissen landen, dann SPRUNG drücken, um die besonders hohe Zutat zu erreichen.');
  if(l.gliders?.length)cues.push('↔ Backblech: auf den bewegten Schlitten springen und zum nächsten Steinpodest mitfahren.');
  if(l.enemies.some(e=>e.roller))cues.push('Teigroller: GELB = Warnung, ROT = rollen, GRÜN = sicher vorbei. Sprung oder Mehl hilft.');
  if(l.enemies.some(e=>e.trayGuard))cues.push('Blech-Brioche: GRÜN = Mehl, von hinten oder oben klappt es auch.');
  if(l.shutters?.length)cues.push('Mehlsperren: ANGRIFF/X auf das Schloss oder oben herum.');
  if(l.winds?.length)cues.push('Mühlenwind: GELB warnt; er bewegt dich nur in der Luft.');
  if(l.crumbRoutes?.length)cues.push('Freiwillig: 3 Waffeln in Reihenfolge in '+l.crumbRoutes[0].limit+' s, dann +200 Punkte.');
  if(game.stage===0)cues.push('Fahre mit der Fähre und sammle freiwillig drei Goldähren für Herz oder Bonus.');
  else if(l.vents.length||l.drones.length)cues.push('Bei GELB aufpassen, ROT ausweichen, GRÜN weiter.');
 }
 openCard('<div class="eyebrow">'+l.area+'</div><h2>Level '+(game.stage+1)+' · '+l.name+'</h2><div class="levels">'+(l.final?badge('pastry','Endgegner · '+l.boss.max+' Treffer'):l.target.map(([k,n])=>badge(k,n+' '+NAMES[k])).join(''))+'</div>'+(l.expansion?'<p class="challenge">'+l.expansion+' verlängerte Streckenabschnitte · '+game.total+' Zutaten</p>':'')+'<div class="intro-actions">'+action+'</div><p class="quick-controls"><strong>◀ ▶ Laufen &nbsp; ▲ Springen &nbsp; ✦ Mehl-Angriff</strong></p><div class="intro-cues">'+cues.map(c=>'<p>'+c+'</p>').join('')+'</div>'+(game.stage===0||l.final?controls:''));}

function play(){mode='play';paused=false;closeCard();if(puzzleRun){showMessage(PU.instruction(puzzleRun),2);unlockAudio();return;}if(deliveryRun){showMessage(DR.instruction(deliveryRun),2);unlockAudio();return;}if(training){showMessage(SC.instruction(training),2);unlockAudio();return;}showMessage(game.world.final?'Finale: Warnung lesen und im goldenen Fenster angreifen!':game.stage===0?'Sammle fünf Milchflaschen – auch hoch oben!':'Sammle die Zutaten und finde den goldenen Ofen!',3);unlockAudio()}
function pause(){if(mode!=='play')return;if(puzzleRun){mode='pause';paused=true;openCard('<div class="eyebrow">RÄTSELWERKSTATT · PAUSE</div><h2>Pause · '+PU.format(game.clock)+'</h2><p>'+puzzleRun.next+' / '+puzzleRun.levers.length+' Hebel. Auch das kurze Zeitfenster steht still. Das Abenteuer bleibt unverändert.</p><button data-command="resume" class="start">Weiterspielen</button> <button data-command="help" class="secondary">Steuerung</button> <button data-command="puzzleAgain" class="secondary">Rätsel neu beginnen</button> <button data-command="puzzleMenu" class="secondary">Rätsel verlassen</button>');return;}if(deliveryRun){mode='pause';paused=true;openCard('<div class="eyebrow">LIEFERDIENST · PAUSE</div><h2>'+DR.format(DR.remain(deliveryRun))+' übrig</h2><p>'+deliveryRun.next+' / '+deliveryRun.stations.length+' Bestellungen · Die Uhr steht still. Dein Abenteuer bleibt unverändert.</p><button data-command="resume" class="start">Weiterspielen</button> <button data-command="help" class="secondary">Steuerung</button> <button data-command="deliveryAgain" class="secondary">Tour neu beginnen</button> <button data-command="deliveryMenu" class="secondary">Tour verlassen</button>');return;}if(training){mode='pause';paused=true;openCard('<div class="eyebrow">BACKSCHULE · PAUSE</div><h2>Übung '+(training.index+1)+' pausiert</h2><p>Deine normalen Spielstände bleiben unverändert.</p><button data-command="resume" class="start">Weiter üben</button> <button data-command="schoolAgain" class="secondary">Übung neu beginnen</button> <button data-command="schoolMenu" class="secondary">Übung verlassen</button>');return;}if(masterRun){mode='pause';paused=true;openCard('<div class="eyebrow">MEISTERLAUF · PAUSE</div><h2>Pause · '+MR.format(game.clock)+'</h2><p>Die Uhr steht still. Dein Abenteuer-Spielstand bleibt unverändert.</p><button data-command="resume" class="start">Weiterspielen</button> <button data-command="help" class="secondary">Steuerung</button> <button data-command="masterAgain" class="secondary">Lauf neu beginnen</button> <button data-command="masterMenu" class="secondary">Lauf verlassen</button>');return;}writeSave();renderCampaignPause()}
function renderCampaignPause(){mode='pause';paused=true;openCard('<div class="eyebrow">KLEINE BACKPAUSE</div><h2>Pause</h2><p>'+(game.world.final?'Finale · Zutaten gesichert':('Level '+(game.stage+1)+' · '+game.world.name+' · '+game.amount+' / '+game.total+' Zutaten'+(game.world.stations?' · '+game.world.stations.filter(q=>q.done).length+'/'+game.world.stations.length+' Backstationen':'')))+'</p><button data-command="resume" class="start">Weiterspielen</button> '+(!game.world.final?'<button data-command="routeMap" class="secondary route-entry">🗺 Streckenkarte</button> ':'')+'<button data-command="help" class="secondary">Steuerung</button> <button data-command="restart" class="secondary">Level neu beginnen</button> <button data-command="book" class="secondary passport-button">📖 Backpass</button> <button data-command="progress" class="secondary progress-entry">📊 Mein Fortschritt</button> <button data-command="feedback" class="secondary feedback-entry">💬 Feedback geben</button> <button data-command="mute" class="secondary">'+(muted?'Ton an':'Ton aus')+'</button>')}
function routeBack(){if(mode==='routeMap')renderCampaignPause();}
function showRouteMap(){
 if(mode!=='pause'||training||masterRun||deliveryRun||puzzleRun||game.world.final)return;
 const objective=game.nextObjective;if(objective?.type==='sort'&&objective.available){const wanted=objective.queue[objective.progress];if(Number.isInteger(wanted)){const mapped={...objective,mapX:sortBinX(objective,wanted),mapLabel:NAMES[objective.bins[wanted]]+' sortieren'};return renderRouteMap(RMAP.derive(game.world,game.player,game.lastCheckpoint,mapped));}}
 renderRouteMap(RMAP.derive(game.world,game.player,game.lastCheckpoint,objective));
}
function renderRouteMap(map){if(!map)return;
 paused=true;mode='routeMap';const target=map.rows[map.targetIndex],here=map.rows[map.current],saved=map.rows[map.savedIndex],arrow={left:'←',right:'→',here:'◆'}[map.direction];
 const objectiveLabel=map.target.kind==='station'?map.target.label:map.target.kind==='ingredient'?(map.target.harvest?'Reife Zwetschge pflücken':NAMES[map.target.key])+(map.target.high?' · oben':''):'Goldener Ofen';
 const dir=map.direction==='left'?'Nach links zurück':map.direction==='right'?'Nach rechts weiter':'Direkt hier';
 const strip=map.rows.map(r=>'<span class="route-segment '+(r.done?'complete':'')+(r.current?' current':'')+(r.target?' target':'')+'" style="left:'+100*r.from/map.length+'%;width:'+100*r.width/map.length+'%" title="'+r.label+' · '+r.taken+'/'+r.total+'"></span>').join('');
 const rows=map.rows.map(r=>'<section class="route-row '+(r.done?'complete':'')+(r.current?' current':'')+(r.target?' target':'')+'"><div class="route-number">'+(r.current?'●':r.done?'✓':r.index+1)+'</div><div class="route-info"><div class="route-title"><strong>'+r.label+'</strong><span>'+(r.total?r.taken+' / '+r.total+' '+(r.total===1?'Zutat':'Zutaten'):'Keine Zutaten')+'</span></div><div class="route-tags">'+(r.current?'<span class="route-here">Hier '+(map.inGap?'in der Nähe':'bist du')+'</span>':'')+(r.target?'<span class="route-next">Nächstes Ziel</span>':'')+(r.saved?'<span class="route-save">⚑ Speicherpunkt</span>':r.visited&&r.checkpointIds.length?'<span>⚑ erreicht</span>':'')+(r.done?'<span>✓ erledigt</span>':r.high?'<span>▲ '+r.high+' oben</span>':'')+'</div><div class="route-items">'+(r.missing.length?r.missing.map(q=>'<span title="'+NAMES[q.key]+(q.high?' · '+q.high+' oben':'')+'"><img src="assets/'+q.key+'.png" alt=""><b>'+q.count+'</b><small>'+NAMES[q.key]+(q.high?' ↑':'')+'</small></span>').join(''):'')+(r.stations?'<span class="route-stations">♨ '+r.stationsDone+'/'+r.stations+' '+(r.pendingStations.length?r.pendingStations.join(' · '):'Backstationen')+'</span>':'')+'</div></div></section>').join('');
 openCard('<div class="route-panel" role="dialog" aria-modal="true" aria-label="Streckenkarte"><div class="route-head"><div><div class="eyebrow">WELT '+(game.stage+1)+' · '+map.rows.length+' ABSCHNITTE</div><h2>🗺 Streckenkarte</h2></div><button class="start" data-command="resume">▶ Weiterspielen</button></div><div class="route-focus"><span class="route-direction">'+arrow+'</span><div><b>'+dir+' · '+objectiveLabel+'</b><small>'+(target?target.label+' · ':'')+map.taken+'/'+map.total+' Zutaten gesammelt · '+(map.missing===1?'1 fehlt':map.missing+' fehlen')+'</small></div></div><div class="route-overview" role="img" aria-label="Dein Standort '+here.label+'. '+(saved?'Letzter Speicherpunkt '+saved.label+'. ':'Noch am Start. ')+'Nächstes Ziel '+(target?.label||'Ofen')+'"><div class="route-strip">'+strip+'<span class="route-player" style="left:'+100*map.position+'%">●</span></div><div class="route-legend"><span>● Du bist '+(map.inGap?'zwischen zwei Abschnitten':here.kind==='yard'?'im Backhof':here.kind==='hall'?'in der Ofenhalle':'in '+here.label)+'</span><span>'+(saved?'⚑ Gesichert: '+saved.label:'⚑ Noch kein Speicherpunkt')+'</span></div></div><div class="route-list">'+rows+'</div><p class="mini">Grün = erledigt · Gold = nächstes Ziel · ▲ = oben. Die Karte zeigt nur den Weg; du läufst selbst.</p><button class="secondary" data-command="routeBack">← Zurück zur Pause</button></div>'); const list=$('card').querySelector('.route-list'),focus=list?.querySelector(map.direction==='left'?'.route-row.target':'.route-row.current');if(list&&focus)list.scrollTop=Math.max(0,focus.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop-3);
}

let feedbackReturn='menu';
const feedbackValue=()=>({category:$('feedbackCategory').value,message:$('feedbackMessage').value});
const feedbackStatus=(message,error=false)=>{const el=$('feedbackStatus');if(el){el.textContent=message;el.classList.toggle('error',error);}};
function showFeedback(){
 if(mode==='play'){writeSave();feedbackReturn='pause';}else feedbackReturn=mode==='pause'?'pause':'menu';
 mode='feedback';paused=true;
 let draft;try{draft=FB.read(localStorage)}catch(_){draft=FB.normalize(null);}
 const form=FB.formUrl();
 const options=FB.CATEGORIES.map(v=>'<option>'+v+'</option>').join('');
 openCard('<div class="feedback-panel"><div class="eyebrow">DEINE IDEEN SIND WICHTIG</div><h2>💬 Feedback geben</h2><p>Was können wir besser machen?</p><p class="feedback-privacy">Keine Namen, Kontaktdaten oder andere persönliche Daten. Kinder: Frag einen Erwachsenen.</p>'+
 (form?'<div class="feedback-online"><strong>Feedback direkt abgeben</strong><p>Internet nötig. Google Forms: kein Login, keine E-Mail. Versand erst dort. Entwurf bleibt lokal.</p><a id="feedbackOnline" class="start" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Zum Feedback-Formular</a></div>':'<div class="feedback-online"><strong>Online-Empfang noch nicht verfügbar</strong><p>Es wird nichts automatisch versendet. Du kannst einen Entwurf auf diesem Gerät speichern, kopieren oder selbst teilen.</p></div>')+
 '<section class="feedback-draft"><h3>Entwurf auf diesem Gerät</h3><label for="feedbackCategory">Worum geht es?</label><select id="feedbackCategory"><option value="">Bitte auswählen</option>'+options+'</select><label for="feedbackMessage">Dein Vorschlag</label><textarea id="feedbackMessage" maxlength="500" rows="3" placeholder="Was sollen wir verbessern?"></textarea><div id="feedbackCount" class="feedback-count">0/500 Zeichen</div><p class="feedback-small">Der Entwurf bleibt nur auf diesem Gerät, bis du ihn selbst löschst oder teilst.</p><div class="feedback-actions"><button class="secondary" data-command="feedbackSave">Entwurf speichern</button><button class="secondary" data-command="feedbackCopy">Text kopieren</button><button class="secondary" data-command="feedbackShare">Teilen…</button><button class="secondary feedback-delete" data-command="feedbackDelete">Entwurf löschen</button></div><p id="feedbackStatus" class="feedback-status" role="status" aria-live="polite"></p><textarea id="feedbackManualCopy" class="feedback-copy" hidden readonly aria-label="Text zum manuellen Kopieren"></textarea></section><button id="feedbackBackBtn" data-command="feedbackBack" class="start">Zurück zum Spiel</button></div>');
 if(form){const link=$('feedbackOnline');link.href=form;if(location.hostname==='appassets.androidplatform.net')link.target='_self';}
 $('feedbackCategory').value=draft.category;$('feedbackMessage').value=draft.message;
 $('feedbackCount').textContent=draft.message.length+'/500 Zeichen';
 if(draft.category||draft.message)feedbackStatus('Gespeicherter Entwurf geladen. Noch nicht versendet.');
 const edit=()=>{$('feedbackCount').textContent=$('feedbackMessage').value.length+'/500 Zeichen';$('feedbackManualCopy').hidden=true;feedbackStatus('Entwurf geändert – noch nicht gespeichert.');};
 $('feedbackMessage').addEventListener('input',edit);$('feedbackCategory').addEventListener('change',edit);
}
function feedbackBack(){if(feedbackReturn==='pause'){mode='play';pause()}else menu();}
function feedbackSave(){let ok=false;try{ok=FB.save(localStorage,feedbackValue());}catch(_){}feedbackStatus(ok?'Entwurf auf diesem Gerät gespeichert. Noch nicht versendet.':'Speichern nicht möglich. Der Text ist noch sichtbar.',!ok);}
function feedbackDelete(){let ok=false;try{ok=FB.clear(localStorage);}catch(_){}if(ok){$('feedbackCategory').value='';$('feedbackMessage').value='';$('feedbackCount').textContent='0/500 Zeichen';$('feedbackManualCopy').value='';$('feedbackManualCopy').hidden=true;}feedbackStatus(ok?'Entwurf gelöscht.':'Löschen nicht möglich. Bitte versuche es erneut.',!ok);}
function manualCopy(text){const t=$('feedbackManualCopy');if(!t)return;t.value=text;t.hidden=false;t.focus();t.select();feedbackStatus('Text markiert. Du kannst ihn manuell kopieren. Noch nicht versendet.');}
async function feedbackCopy(){const data=feedbackValue(),err=FB.validate(data);if(err){feedbackStatus(err,true);return;}const text=FB.format(data);
 try{if(!navigator.clipboard?.writeText)throw Error('unavailable');await navigator.clipboard.writeText(text);feedbackStatus('Text kopiert. Noch nicht versendet.');}catch(_){manualCopy(text);}}
async function feedbackShare(){const data=feedbackValue(),err=FB.validate(data);if(err){feedbackStatus(err,true);return;}const text=FB.format(data);
 try{if(!navigator.share)throw Error('unavailable');await navigator.share({title:'Bounzy der Bäcker – Feedback',text});feedbackStatus('Teilen abgeschlossen. Eine Zustellung wurde nicht bestätigt.');}
 catch(e){if(e?.name==='AbortError'){feedbackStatus('Teilen abgebrochen. Noch nicht versendet.');return;}manualCopy(text);}}
function help(){
 helpReturn=mode;if(mode==='play'){paused=true;helpReturn='play'}mode='help';
 openCard('<div class="eyebrow">SPIELHILFE · SO STEUERST DU BOUNZY</div><h2>Deine Fähigkeiten</h2><div class="guide-grid"><div><strong>◀ ▶</strong><p>Laufen: linke Tasten, Pfeile oder A/D. Gamepad: linker Stick oder Steuerkreuz.</p></div><div><strong>▲</strong><p>Springen: SPRUNG, Leertaste oder Gamepad A (unten). Mit Feder nochmal drücken.</p></div><div><strong>✦</strong><p>Mehl-Angriff: ANGRIFF, Tastatur X oder Gamepad X/B (links/rechts) halten. Harmloser Mehlpuff gegen Gebäckgegner.</p></div><div><img src="assets/heart.png" alt=""><p>Herz: füllt ein verlorenes Herz auf.</p></div><div><img src="assets/feather.png" alt=""><p>Feder: ein zusätzlicher Sprung in der Luft.</p></div><div><img src="assets/shield.png" alt=""><p>Schild: schützt vor dem nächsten Treffer.</p></div><div><img src="assets/star.png" alt=""><p>Sternmehl: stärkerer, weiterer Mehlpuff.</p></div><div><img src="assets/portal.png" alt=""><p>Goldener Ofen: weiter, sobald alle Zutaten da sind. Endgegner nur im Finale.</p></div><div><strong>⏸</strong><p>Gamepad: erst eine Taste drücken und loslassen. Start pausiert oder setzt fort. Menüwahl per Touch/Maus. Bei Verbindungsverlust pausiert das Spiel sicher.</p></div><div><strong>✦</strong><p>Goldähren: optional sammeln. Drei geben ein Herz oder Bonuspunkte. Nach einem Treffer schützt dich kurz der blinkende Ring. Flugofen und Sprunggebäck: gelbe Warnung, dann Angriff; warte oder halte Angriff. Dampf-Fallen: gelbe Vorwarnung, roter Dampf, grün = sicher. Aufzüge: unten aufspringen, oben abspringen. Förderbänder schieben nur beim Bodenkontakt. In den späten Schokowelten: goldene Mehlsperren mit ANGRIFF/X öffnen oder über den hohen Weg umgehen. Teigmühle: Windpfeile beschleunigen dich nur in der Luft; auf festen Plattformen bist du sicher. Knusperpfad: Waffel 1, 2 und 3 in 7–10 Sekunden; spring weiter, bevor sie bricht. Die Waffeln kehren zurück.</p></div><div><img src="assets/ferry.png" alt=""><p>Backkorb-Fähre: Aufspringen, warten, dann ans andere Ufer. Du bekommst einmalig 75 Punkte pro Fähre.</p></div></div><button data-command="helpBack" class="start">Zurück</button>');
}
function lost(){paused=true;mode='lost';openCard('<div class="eyebrow">DAS WAR KNAPP!</div><h2>Du schaffst das, Bounzy!</h2><p>'+(game.world.final?'Deine bisherigen Zutatenwelten und Rezepte sind gesichert. Nur das Finale wiederholen. Lies die Warnung: Rolle überspringen, Fluggebäck am Boden meiden, Dampfmarkierung verlassen. Greife in der goldenen Öffnung an.'+(game.world.boss?.eclair?' Türkise Glasurwalzen darfst du jederzeit mit Mehl kontern oder überspringen.':game.world.boss?.tart?' Violette Zwetschgen-Fallmarkierungen rechtzeitig verlassen.':''):'Deine Zutaten und Fähigkeiten bleiben gespeichert. Starte an der letzten leuchtenden Wegmarke mit drei Herzen.')+'</p><button data-command="retry" class="start">'+(game.world.final?'Finale erneut versuchen':'Vom Speicherpunkt weiter')+'</button> <button data-command="help" class="secondary">Steuerung</button> <button data-command="menu" class="secondary">Hauptmenü</button>')}
function clear(){paused=true;mode='clear';writeSave(game.stage+1);let finalNext=isFinal(game.stage+1);openCard('<div class="eyebrow">'+(finalNext?'ALLE ZUTATEN GESICHERT':'ZUTATEN GESAMMELT')+'</div><h2>'+game.world.name+' gemeistert!</h2><div class="levels">'+game.world.target.map(([k,n])=>badge(k,'✓ '+n+' '+NAMES[k])).join('')+'</div><p>📖 Backpass aktualisiert · ✦ '+game.tokenCount+'/'+game.tokenTotal+' Goldähren</p><p>+ 500 Punkte · '+(finalNext?'Das große Ofenfinale wartet. Du musst keine Zutaten mehr sammeln.':'Das nächste Zutaten-Level wird schwieriger!')+'</p><button data-command="next" class="start">'+(finalNext?'Zum Endgegner':'Level '+(game.stage+2)+' starten')+'</button> <button data-command="book" class="secondary passport-button">📖 Backpass</button>')}
function recipe(){
 mode='recipe';paused=true;const score=readBook().bestScore||readSave()?.score||game.score;openCard('<div class="eyebrow">DEIN REZEPTBUCH · CROISSANT-ABENTEUER GESCHAFFT</div><h2>Buttercroissants zum Nachbacken</h2><p>Herzlichen Glückwunsch! '+String(score).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' Punkte · Ergibt 12 Croissants.</p><div class="recipe"><section><h3>Zutaten</h3><ul><li>500 g Weizenmehl Type 550</li><li>250 ml kalte Vollmilch</li><li>10 g Frischhefe (oder 4 g Trockenhefe)</li><li>60 g Zucker</li><li>10 g Salz</li><li>40 g weiche Butter für den Teig</li><li>250 g kalte Butter zum Tourieren</li><li>1 Ei + 1 EL Milch zum Bestreichen</li></ul></section><section><h3>Anleitung</h3><ol><li>Mehl, Milch, Hefe, Zucker, Salz und 40 g Butter zu einem glatten Teig kneten. Flach drücken, abdecken, 1 Stunde kühlen.</li><li>250 g Butter zwischen Backpapier zu ca. 20 × 20 cm formen. Kalt, aber biegsam halten.</li><li>Teig ausrollen, Butter darin einschließen. Zu ca. 20 × 60 cm ausrollen und in Drittel falten. Dreimal diese einfache Tour machen; dazwischen je 30–45 Minuten kühlen.</li><li>Teig auf ca. 4 mm Dicke ausrollen, 12 Dreiecke schneiden, von der breiten Seite aufrollen.</li><li>Abgedeckt 2–3 Stunden bei ca. 23–24 °C gehen lassen, bis sichtbar luftig. Ei und Milch verquirlen und vorsichtig bestreichen.</li><li>Im vorgeheizten Ofen bei 200 °C Ober-/Unterhitze etwa 16–20 Minuten goldbraun backen.</li></ol></section><section class="full"><p><b>Bäcker-Tipp:</b> Butter und Teig sollen ähnlich fest sein. Immer wieder kühlen, damit die Butterschichten erhalten bleiben. Das ist ein Hausrezept, keine Betriebsrezeptur.</p></section></div><button data-command="print" class="secondary">Rezept drucken</button> <button data-command="workshopBegin" data-stage="0" class="secondary">In der Backwerkstatt üben</button> <button data-command="continueBrioche" class="start">Weiter zum Brioche-Abenteuer!</button> <button data-command="menu" class="secondary">Hauptmenü</button>');
}
function recipe2(){
 mode='recipe';paused=true;openCard('<div class="eyebrow">DEIN REZEPTBUCH · BRIOCHE-ABENTEUER GESCHAFFT</div><h2>Butterbrioche zum Nachbacken</h2><p>Herzlichen Glückwunsch! Dein zweites echtes Rezept · 10 kleine Brioches.</p><div class="recipe"><section><h3>Zutaten</h3><ul><li>500 g Weizenmehl Type 550</li><li>100 ml lauwarme Vollmilch</li><li>15 g Frischhefe (oder 5 g Trockenhefe)</li><li>60 g Zucker</li><li>10 g Salz</li><li>4 Eier (ca. 200 g ohne Schale)</li><li>180 g weiche Butter</li><li>1 Ei zum Bestreichen</li></ul></section><section><h3>Anleitung</h3><ol><li>Mehl, Hefe, Milch, Zucker, Salz und die vier Eier zu einem glatten Teig kneten.</li><li>Butter in kleinen Stücken nach und nach einarbeiten; etwa 10 Minuten weiterkneten, bis der Teig elastisch ist.</li><li>Abgedeckt 60–90 Minuten anspringen lassen, dann flach abgedeckt über Nacht im Kühlschrank kühlen.</li><li>In zehn gleich große Stücke teilen, rund formen und auf ein Backblech setzen.</li><li>Abgedeckt etwa 90–150 Minuten gehen lassen, bis sichtbar luftig. Mit verquirltem Ei bestreichen.</li><li>Bei 180 °C Ober-/Unterhitze etwa 18–23 Minuten goldbraun backen. Auf einem Gitter auskühlen lassen.</li></ol></section><section class="full"><p><b>Bäcker-Tipp:</b> Butter erst nach dem ersten Kneten einarbeiten. Kinder backen mit Hilfe eines Erwachsenen. Hausrezept, keine Betriebsrezeptur.</p></section></div><button data-command="print" class="secondary">Rezept drucken</button> <button data-command="workshopBegin" data-stage="1" class="secondary">In der Backwerkstatt üben</button> <button data-command="continueChocolate" class="start">Weiter zum Schoko-Abenteuer!</button> <button data-command="menu" class="secondary">Hauptmenü</button>');}
function recipe3(){
 mode='recipe';paused=true;openCard('<div class="eyebrow">DEIN REZEPTBUCH · SCHOKO-ABENTEUER GESCHAFFT</div><h2>Schokobrötchen zum Nachbacken</h2><p>Meisterbäcker! Dein drittes echtes Rezept. Ergibt 12 weiche Schokobrötchen.</p><div class="recipe"><section><h3>Zutaten</h3><ul><li>500 g Weizenmehl Type 550</li><li>250 ml lauwarme Vollmilch</li><li>15 g Frischhefe (oder 5 g Trockenhefe)</li><li>60 g Zucker</li><li>9 g Salz</li><li>1 Ei für den Teig</li><li>75 g weiche Butter</li><li>150 g backfeste Schokostückchen</li><li>1 Ei + 1 EL Milch zum Bestreichen</li></ul></section><section><h3>Anleitung</h3><ol><li>Mehl, Milch, Hefe, Zucker, Salz und das Ei zu einem glatten Teig kneten. Butter nach und nach unterkneten, bis er elastisch ist.</li><li>Schokostückchen kurz unterkneten. Abgedeckt 60–90 Minuten gehen lassen, bis das Volumen sichtbar zugenommen hat.</li><li>Den Teig in 12 gleich große Stücke teilen (etwa 90 g). Rund formen und mit Abstand auf ein Backblech legen.</li><li>45–60 Minuten abgedeckt gehen lassen, bis die Brötchen luftig sind. Mit verquirltem Ei und Milch bestreichen.</li><li>Im vorgeheizten Ofen bei 180 °C Ober-/Unterhitze etwa 18–22 Minuten goldbraun backen. Auf einem Gitter auskühlen lassen.</li></ol></section><section class="full"><p><b>Bäcker-Tipp:</b> Die Schokolade erst zum Schluss einkneten. Gehzeiten hängen von der Raumtemperatur ab. Kinder backen mit Hilfe eines Erwachsenen. Hausrezept, keine Betriebsrezeptur.</p></section></div><button data-command="print" class="secondary">Rezept drucken</button> <button data-command="workshopBegin" data-stage="2" class="secondary">In der Backwerkstatt üben</button> <button data-command="continueEclair" class="start">Weiter zur Konditorei!</button> <button data-command="menu" class="secondary">Hauptmenü</button>');}
function recipe4(){
 mode='recipe';paused=true;openCard('<div class="eyebrow">DEIN REZEPTBUCH · KONDITOREI GESCHAFFT</div><h2>Schokoladen-Éclairs mit Vanillecreme</h2><p>Dein viertes echtes Rezept! Ergibt etwa 12 mittelgroße Éclairs.</p><div class="recipe"><section><h3>Brandteig</h3><ul><li>125 ml Wasser + 125 ml Vollmilch</li><li>100 g Butter</li><li>2 g Salz + 5 g Zucker</li><li>150 g Weizenmehl Type 550</li><li>4 Eier, verquirlt (ca. 200 g ohne Schale; nach Bedarf)</li></ul></section><section><h3>Vanillecreme und Glasur</h3><ul><li>500 ml Vollmilch</li><li>4 Eigelb, 80 g Zucker</li><li>40 g Maisstärke</li><li>Mark einer Vanilleschote oder 1 TL Vanilleextrakt</li><li>120 g Zartbitterschokolade</li><li>80 g Sahne</li></ul></section><section class="full"><h3>Anleitung</h3><ol><li>Wasser, Milch, Butter, Salz und Zucker in einem Topf aufkochen. Mehl auf einmal einrühren, auf mittlerer Hitze etwa 1–2 Minuten kräftig rühren, bis ein glatter Teigball und ein dünner Belag am Topfboden entstehen.</li><li>Teig in eine Schüssel geben, etwa 5–10 Minuten abkühlen lassen. Eier nach und nach einarbeiten. Nur so viel Ei zugeben, bis der Teig glänzt und in einem dicken V vom Löffel fällt.</li><li>Mit einer großen Sterntülle zwölf Stangen von etwa 10–12 cm auf ein Backblech spritzen. Im vorgeheizten Ofen bei 190 °C Ober-/Unterhitze 15 Minuten backen, dann auf 170 °C reduzieren und weitere 20–25 Minuten goldbraun und stabil backen. Den Ofen die ersten 25 Minuten nicht öffnen. Auf einem Gitter auskühlen lassen.</li><li>Für die Creme Milch und Vanille erhitzen. Eigelb, Zucker und Stärke glattrühren. Heiße Milch langsam einrühren, alles zurück in den Topf geben. Unter ständigem Rühren aufkochen und etwa eine Minute kochen. In eine flache Schale füllen, direkt abdecken, rasch abkühlen und kalt stellen.</li><li>Die vollständig abgekühlten Éclairs mit der kalten Creme füllen. Schokolade fein hacken, Sahne erhitzen, über die Schokolade gießen und glattrühren. Oberseite eintauchen, Glasur kurz fest werden lassen.</li></ol><p><b>Bäcker-Tipp:</b> Brandteig braucht genug Dampf zum Aufgehen; Ofentür nicht früh öffnen. Gefüllte Éclairs im Kühlschrank lagern und am selben Tag genießen. Kinder backen mit Hilfe eines Erwachsenen. Hausrezept, keine Betriebsrezeptur.</p></section></div><button data-command="print" class="secondary">Rezept drucken</button> <button data-command="workshopBegin" data-stage="3" class="secondary">Éclairs in der Backwerkstatt backen</button> <button data-command="continueTart" class="start">Weiter zur Quetschentaart!</button> <button data-command="menu" class="secondary">Hauptmenü</button>');}
function recipe5(){
 mode='recipe';paused=true;openCard('<div class="eyebrow">DEIN REZEPTBUCH · LËTZEBUERGER QUETSCHENTAART</div><h2>Quetschentaart zum Nachbacken</h2><p>Fünf echte Backabenteuer geschafft! 🇱🇺 Eine offene Luxemburger Zwetschgentarte mit Mürbeteig · Ø 26 cm · etwa 8–10 Stücke.</p><div class="recipe"><section><h3>Mürbeteig</h3><ul><li>250 g Weizenmehl Type 405 oder 550</li><li>125 g kalte Butter, gewürfelt</li><li>60 g Zucker</li><li>1 Ei (ca. 50 g ohne Schale)</li><li>2 g Salz</li></ul></section><section><h3>Zwetschgenbelag</h3><ul><li>800–900 g reife Zwetschgen, gewaschen</li><li>25–50 g Zucker (nach Säure und Reife)</li><li>12 g Maisstärke</li><li>½ TL Zimt nach Wunsch</li><li>Butter für die Tarteform</li></ul></section><section class="full"><h3>So geht’s</h3><ol><li>Mehl, Zucker und Salz mischen. Kalte Butter rasch mit den Fingern einarbeiten, bis feine Streusel entstehen. Das Ei dazugeben und alles nur so lange zusammenfügen, bis ein glatter Teig entsteht. Flach drücken, abdecken und 30–45 Minuten kalt stellen.</li><li>Zwetschgen halbieren, Steine entfernen. Besonders dicke Früchte vierteln. Zucker, Stärke und auf Wunsch Zimt erst kurz vor dem Belegen unter die Früchte mischen.</li><li>Backofen auf 180 °C Ober-/Unterhitze vorheizen. Eine Tarteform mit 26 cm Durchmesser dünn fetten. Mürbeteig etwa 3–4 mm dick ausrollen, Boden und einen 2 cm hohen Rand auslegen. Boden mit einer Gabel einstechen, nochmals 10 Minuten kühlen.</li><li>Die Zwetschgen mit der Schnittseite nach oben dicht im Kreis auf dem Boden anordnen. In der Mitte des Ofens 40–45 Minuten backen, bis der Rand goldbraun und das Obst weich ist. Wird der Rand zu dunkel, am Ende locker mit Folie schützen.</li><li>In der Form etwa 15 Minuten abkühlen lassen. Lauwarm oder kalt servieren. Wer mag, mit etwas Puderzucker oder ungesüßter Schlagsahne genießen.</li></ol><p><b>Bäcker-Tipp:</b> Reife, feste Zwetschgen nehmen, den Teig kalt und kurz verarbeiten, und die Feuchtigkeit mit Stärke binden. Regionale Tradition, eigene Hausversion mit Mürbeteig, keine Betriebsrezeptur. Kinder nutzen Messer und heißen Ofen nur mit einem Erwachsenen.</p></section></div><button data-command="print" class="secondary">Rezept drucken</button> <button data-command="workshopBegin" data-stage="4" class="start">Quetschentaart in der Backwerkstatt backen</button> <button data-command="continueCinnamon" class="start">Weiter zu den Zimtschnecken!</button> <button data-command="book" class="secondary">Zur Rezeptsammlung</button> <button data-command="menu" class="secondary">Hauptmenü</button>');
}
function recipe6(){
 mode='recipe';paused=true;openCard('<div class="eyebrow">DEIN REZEPTBUCH · ZIMTSCHNECKEN-ABENTEUER GESCHAFFT</div><h2>Fluffige Zimtschnecken zum Nachbacken</h2><p>Sechs echte Backabenteuer geschafft! Ergibt zwölf Zimtschnecken.</p><div class="recipe"><section><h3>Hefeteig</h3><ul><li>500 g Weizenmehl Type 550</li><li>250 ml lauwarme Vollmilch</li><li>15 g Frischhefe oder 5 g Trockenhefe</li><li>60 g Zucker</li><li>8 g Salz</li><li>1 Ei (50 g)</li><li>75 g weiche Butter</li></ul></section><section><h3>Füllung und Glasur</h3><ul><li>75 g weiche Butter</li><li>90 g brauner Zucker</li><li>10 g gemahlener Zimt</li><li>100 g Puderzucker</li><li>15–20 ml Milch</li></ul></section><section class="full"><h3>Anleitung</h3><ol><li>Mehl, Milch, Hefe, Zucker, Salz und Ei zu einem glatten Teig kneten. Die weiche Butter in Portionen einkneten, bis der Teig elastisch und geschmeidig ist.</li><li>Abgedeckt 60–90 Minuten bei Raumtemperatur gehen lassen, bis sichtbar luftig.</li><li>Teig auf einer leicht bemehlten Fläche zu etwa 40 × 32 cm ausrollen. Mit Butter bestreichen, braunen Zucker und Zimt mischen und darüber verteilen. Von der langen Seite eng aufrollen und in zwölf gleich große Schnecken schneiden.</li><li>Mit Abstand in eine gefettete Backform legen und abgedeckt weitere 45–60 Minuten aufgehen lassen.</li><li>Im vorgeheizten Ofen bei 180 °C Ober-/Unterhitze etwa 22–26 Minuten goldbraun backen. Auf einem Gitter oder in der Form etwa 10 Minuten abkühlen lassen.</li><li>Puderzucker mit Milch dickflüssig glatt rühren und über die lauwarmen Schnecken geben.</li></ol><p><b>Bäcker-Tipp:</b> Die Füllung nicht schmelzen. Dadurch läuft sie weniger heraus und die Spiralen bleiben klar. Gehzeiten hängen von der Raumtemperatur ab. Kinder backen mit Hilfe eines Erwachsenen. Hausrezept, keine Betriebsrezeptur.</p></section></div><button data-command="print" class="secondary">Rezept drucken</button> <button data-command="workshopBegin" data-stage="5" class="start">Zimtschnecken in der Backwerkstatt backen</button> <button data-command="book" class="secondary">Zur Rezeptsammlung</button> <button data-command="menu" class="start">Hauptmenü</button>');
}

// The bakery workshop is a separate, optional game. It never writes campaign,
// medal, recipe or school records. Actual real-life recipes remain in the book.
function workshopMenu(){
 workSession=null;workshopReturn='menu';training=null;masterRun=null;mode='workshopMenu';paused=true;
 const book=readBook(),cards=WS.RECIPES.map((r,i)=>{
  const unlocked=WS.available(book,i);
  return '<button class="ws-recipe '+(unlocked?'':'locked')+'" data-command="workshopBegin" data-stage="'+i+'" '+(!unlocked?'disabled':'')+'><img src="assets/'+r.baked+'.png" alt=""><b>'+r.name+'</b><small>'+(unlocked?'Jetzt selbst backen':'Erst das Rezept im Abenteuer freischalten')+'</small></button>';
 }).join('');
 openCard('<div class="workshop-panel ws-select" role="dialog" aria-modal="true" aria-label="Bounzys Backwerkstatt"><div class="ws-titlebar"><div><div class="eyebrow">BOUNZYS MEISTERBÄCKEREI</div><h2>🥐 Backwerkstatt</h2></div><button class="secondary" data-command="menu">← Hauptmenü</button></div><div class="ws-cover"></div><p>Backe deine freigeschalteten Rezepte selbst im Spiel: Zutaten auswählen, im Rhythmus arbeiten, Teig formen, bei Éclairs die Temperatur im geschlossenen Ofen senken und bei Quetschentaart die Früchte dicht im Kreis anordnen und zwölf Zimtschnecken mit Abstand aufs Blech legen. Danach rechtzeitig aus dem Ofen holen.</p><div class="ws-recipes">'+cards+'</div><p class="ws-note">Alles freiwillig. Deine Rezepte und dein Abenteuer bleiben unverändert.</p></div>');
}
function workshopBegin(i){
 if(!WS.available(readBook(),i))return;
 if(mode==='recipe')workshopReturn=['recipe','recipe2','recipe3','recipe4','recipe5','recipe6'][i];
 else if(mode!=='workshop')workshopReturn='menu';
 workSession=WS.create(i);training=null;masterRun=null;mode='workshop';paused=true;renderWorkshop();
}
function workshopExit(){const back=workshopReturn;workSession=null;workshopReturn='menu';
 if(back==='recipe'&&readBook().unlocked)recipe();else if(back==='recipe2'&&readBook().unlocked2)recipe2();else if(back==='recipe3'&&readBook().unlocked3)recipe3();else if(back==='recipe4'&&readBook().unlocked4)recipe4();else if(back==='recipe5'&&readBook().unlocked5)recipe5();else if(back==='recipe6'&&readBook().unlocked6)recipe6();else workshopMenu();
}
function workshopRecipe(){const i=workSession?.index;workSession=null;workshopReturn='menu';if(i===0&&readBook().unlocked)recipe();else if(i===1&&readBook().unlocked2)recipe2();else if(i===2&&readBook().unlocked3)recipe3();else if(i===3&&readBook().unlocked4)recipe4();else if(i===4&&readBook().unlocked5)recipe5();else if(i===5&&readBook().unlocked6)recipe6();else workshopMenu();}
function wsVisual(s,st){
 const r=WS.RECIPES[s.index];let scene=s.done?'result':st.scene;
 if(s.index===5){
  const q={bowl:['workshop-bowl','Zutaten für Hefeteig'],dough:['workshop-dough','Elastischer Hefeteig'],laminate:['tart-rolling','Teigplatte ausrollen'],'cinnamon-fill':['ws-cinnamon-fill','Zimtbutter und Zucker auf der Teigplatte'],'cinnamon-cut':['ws-cinnamon-raw','Frisch abgeteilte Schnecke'],tray:['ws-cinnamon-tray','Backform'],oven:['ws-cinnamon-tray','Schnecken im Spielofen'],'cinnamon-baked':['ws-cinnamon-baked','Goldbraune Schnecken'],result:['ws-cinnamon-baked','Zwölf fertige Zimtschnecken']}[scene]||['ws-cinnamon-baked','Zimtschnecken'];
  if(scene==='cinnamon-arrange')return cinnamonBoard(s,st);
  let prop='<img class="ws-prop" src="assets/'+q[0]+'.png" alt="'+q[1]+'">';
  if(st?.type==='collect'&&s.correct.length)prop+='<div class="ws-eclair-picked">'+st.options.filter(o=>s.correct.includes(o.id)).map(o=>'<img src="assets/'+o.icon+'.png" alt="">').join('')+'</div>';
  if(st?.type==='collect'&&s.flash)prop+='<img class="ws-drop" src="assets/'+s.flash+'.png" alt="">';
  if(st?.type==='rhythm'&&s.tone==='good')prop='<div class="ws-moved">'+prop+'</div>';
  if(scene==='oven')prop='<div class="ws-oven-glow" id="wsOvenGlow"></div><div class="ws-oven-prop" id="wsOvenProp">'+cinnamonBoard({placed:Array.from({length:12},(_,i)=>i)},{slots:12},true)+'</div>';
  return '<div class="ws-visual ws-cinnamon-visual '+(scene==='oven'?'ws-oven':'')+'" role="img" aria-label="'+q[1]+'"><img class="ws-chef" src="assets/'+(s.done?'chef-win':'chef-idle')+'.png" alt="">'+prop+'<div class="ws-scene-caption">'+q[1]+'</div></div>';
 }
 if(s.index===4){
  const q={"tart-bowl":['workshop-bowl','Trockene Zutaten für den Mürbeteig'],"tart-dough":['tart-rolling','Kalter Mürbeteig mit Nudelholz'],"tart-fruit":['plum','Reife Zwetschgen'],"tart-cut":['ws-plum-half','Halbierte und entsteinte Zwetschgen'],"tart-shell":['ws-tart-shell','Ausgelegte Tarteform'],"tart-arrange":['ws-tart-shell','Zwetschgen im Kreis einlegen'],oven:['tart','Belegte Tarte im Spielofen'],"tart-finished":['tart','Goldbraune Quetschentaart'],result:['tart','Fertige Luxemburger Quetschentaart']}[scene]||['tart','Quetschentaart'];
  if(scene==='tart-arrange')return tartBoard(s,st);
  let prop='<img class="ws-prop" src="assets/'+q[0]+'.png" alt="'+q[1]+'">';
  if(st?.type==='collect'&&s.correct.length){prop+='<div class="ws-eclair-picked">'+st.options.filter(o=>s.correct.includes(o.id)).map(o=>'<img src="assets/'+o.icon+'.png" alt="">').join('')+'</div>'}
  if(st?.type==='collect'&&s.flash)prop+='<img class="ws-drop" src="assets/'+s.flash+'.png" alt="">';
  if(st?.type==='rhythm'&&s.tone==='good')prop='<div class="ws-moved">'+prop+'</div>';
  if(scene==='oven')prop='<div class="ws-oven-glow" id="wsOvenGlow"></div><div class="ws-oven-prop" id="wsOvenProp">'+tartBoard({placed:Array.from({length:16},(_,i)=>i)},{slots:16,outer:12,inner:4},true)+'</div>';
  return '<div class="ws-visual ws-tart-visual ws-tart-scene-'+scene+' '+(scene==='oven'?'ws-oven':'')+'" role="img" aria-label="'+q[1]+'"><img class="ws-chef" src="assets/'+(s.done?'chef-win':'chef-idle')+'.png" alt="">'+prop+'<div class="ws-scene-caption">'+q[1]+'</div></div>';
 }
 if(s.index===3){
  const ovenScene=scene==='eclair-oven',bakingSecond=ovenScene&&s.ovenPhase===1;
  const scenes={kettle:['ws-eclair-kettle','Milch und Wasser im Kupferkessel'],brandteig:['ws-eclair-brandteig','Brandteig im Topf'],'eclair-raw':['ws-eclair-raw','Frisch gespritzte Brandteig-Stangen'],'eclair-oven':[bakingSecond?'ws-eclair-shells':'ws-eclair-raw','Ofen '+(bakingSecond?'170 °C – Tür bleibt zu':'190 °C – Tür bleibt zu')],shells:['ws-eclair-shells','Gebäckschalen kühlen auf dem Gitter'],creme:['ws-eclair-creme','Vanillecreme in der Rührschüssel'],fill:['ws-eclair-creme','Kalte Creme in abgekühlte Schalen füllen'],glaze:['ws-eclair-finished','Éclairs mit Schokoladenglasur'],'eclair-finished':['ws-eclair-finished','Fertige Éclairs'],result:['ws-eclair-finished','Goldbraune, gefüllte und glasierte Éclairs']};
  const q=scenes[scene]||scenes.brandteig;
  let prop='<img class="ws-prop" id="wsProp" src="assets/'+q[0]+'.png" alt="'+q[1]+'">';
  if(scene==='fill')prop='<img class="ws-prop ws-shell-under" src="assets/ws-eclair-shells.png" alt="">'+prop;
  if(st?.type==='collect'&&s.correct.length){const icons=st.options.filter(o=>s.correct.includes(o.id)).map(o=>'<img src="assets/'+o.icon+'.png" alt="">').join('');prop+='<div class="ws-eclair-picked">'+icons+'</div>'}
  if(st?.type==='collect'&&s.flash)prop+='<img class="ws-drop" src="assets/'+s.flash+'.png" alt="">';
  if(st?.type==='rhythm'&&s.tone==='good')prop='<div class="ws-moved">'+prop+'</div>';
  if(ovenScene)prop='<div class="ws-oven-glow" id="wsOvenGlow"></div><div class="ws-oven-prop" id="wsOvenProp">'+prop+'</div>';
  return '<div class="ws-visual ws-eclair-visual ws-scene-'+scene+' '+(ovenScene?'ws-oven':'')+'" role="img" aria-label="'+q[1]+'"><img class="ws-chef" src="assets/'+(s.done?'chef-win':'chef-idle')+'.png" alt="">'+prop+'<div class="ws-scene-caption">'+q[1]+'</div></div>';
 }
 if(scene==='tray'&&s.index!==0)scene='rolls';
 const rawRolls='<div class="ws-raw-rolls"><img src="assets/workshop-dough.png" alt=""><img src="assets/workshop-dough.png" alt=""><img src="assets/workshop-dough.png" alt=""></div>';
 const image=(name,alt)=>'<img class="ws-prop" id="wsProp" src="assets/'+name+'.png" alt="'+alt+'">';
 const sceneName=scene==='result'?'Goldbraunes Gebäck':scene==='bowl'?'Zutaten in der Schüssel':scene==='dough'?'Teig auf der Arbeitsfläche':scene==='laminate'?'Tourierte Teigplatte':scene==='oven'?'Spielofen':scene==='rolls'?'Geformte Teiglinge':'Croissants auf dem Blech';
 let prop=scene==='result'?image(r.baked,'Fertig gebackene '+r.name):scene==='bowl'?image('workshop-bowl','Rührschüssel'):scene==='dough'?image('workshop-dough','Teig'):scene==='laminate'?image('workshop-laminate','Teigplatte mit Nudelholz'):scene==='rolls'||(scene==='oven'&&s.index!==0)?rawRolls:image('workshop-croissant-tray','Rohlinge auf dem Backblech');
 if(scene==='bowl'&&s.correct.length){const icons=st.options.filter(o=>s.correct.includes(o.id)).map(o=>'<img src="assets/'+o.icon+'.png" alt="">').join('');prop+='<div class="ws-in-bowl">'+icons+'</div>'}
 if(scene==='bowl'&&s.flash)prop+='<img class="ws-drop" src="assets/'+s.flash+'.png" alt="">';
 if((scene==='dough'||scene==='laminate'||scene==='rolls')&&s.tone==='good')prop='<div class="ws-moved">'+prop+'</div>';
 if(scene==='oven')prop='<div class="ws-oven-glow" id="wsOvenGlow"></div><div class="ws-oven-prop" id="wsOvenProp">'+prop+'</div>';
 return '<div class="ws-visual '+(scene==='oven'?'ws-oven':'')+'" role="img" aria-label="'+sceneName+'"><img class="ws-chef" src="assets/'+(s.done?'chef-win':'chef-idle')+'.png" alt="">'+prop+'<div class="ws-scene-caption">'+sceneName+'</div></div>';
}
function cinnamonBoard(s,st,staticBoard=false){
 const slots=Array.from({length:12},(_,i)=>{const x=19+(i%4)*20.67,y=22+Math.floor(i/4)*28,done=s.placed.includes(i),next=i===s.placed.length,label='Schnecke '+(i+1)+' · Reihe '+(Math.floor(i/4)+1),style='left:'+x.toFixed(2)+'%;top:'+y+'%';
 if(staticBoard)return '<span class="ws-tart-slot ws-cinnamon-slot placed" style="'+style+'"><img src="assets/ws-cinnamon-raw.png" alt=""></span>';
 return '<button class="ws-tart-slot ws-cinnamon-slot '+(done?'placed':next?'next':'')+'" style="'+style+'" aria-label="'+label+(done?', belegt':next?', jetzt belegen':'')+'" data-command="workshopPlace" data-option="'+i+'" '+(done||s.paused?'disabled':'')+'>'+(done?'<img src="assets/ws-cinnamon-raw.png" alt="">':'<span>'+(i+1)+'</span>')+'</button>';}).join('');
 const base='<img class="ws-cinnamon-pan" src="assets/ws-cinnamon-tray.png" alt="Backblech mit Papier">';
 if(staticBoard)return '<div class="ws-cinnamon-board ws-cinnamon-board-static" aria-hidden="true">'+base+slots+'</div>';
 return '<div class="ws-tart-board-frame ws-cinnamon-frame"><div class="ws-cinnamon-board" role="group" aria-label="Zwölf Schnecken mit Abstand auf dem Blech anordnen">'+base+slots+'</div></div>';
}
function tartBoard(s,st,staticBoard=false){
 const slots=Array.from({length:st.slots},(_,i)=>{const inner=i>=st.outer,angle=(inner?45+(i-st.outer)*360/st.inner:i*360/st.outer),rad=angle*Math.PI/180,r=inner?13:34,x=50+Math.sin(rad)*r,y=50-Math.cos(rad)*r,done=s.placed.includes(i),next=i===s.placed.length,where=inner?'innen':'außen';if(staticBoard)return '<span class="ws-tart-slot placed" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--fruit-angle:'+angle+'deg"><img src="assets/ws-plum-half.png" alt=""></span>';return '<button class="ws-tart-slot '+(done?'placed':next?'next':'')+'" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--fruit-angle:'+angle+'deg" aria-label="Zwetschgenplatz '+(i+1)+' '+where+(done?', belegt':next?', jetzt belegen':'')+'" data-command="workshopPlace" data-option="'+i+'" '+(done||s.paused?'disabled':'')+'>'+(done?'<img src="assets/ws-plum-half.png" alt="">':'<span>'+(i+1)+'</span>')+'</button>'}).join('');
 if(staticBoard)return '<div class="ws-tart-board ws-tart-oven-raw" aria-hidden="true"><img class="ws-tart-pan" src="assets/ws-tart-shell.png" alt="">'+slots+'</div>';
 return '<div class="ws-tart-board-frame"><div class="ws-tart-board" role="group" aria-label="Tarteform: Zwetschgen im Kreis anordnen"><img class="ws-tart-pan" src="assets/ws-tart-shell.png" alt="Roher Mürbeteig in der runden Tarteform">'+slots+'</div></div>';
}
function renderWorkshop(){
 const s=workSession;if(!s)return;const r=WS.RECIPES[s.index],st=WS.current(s),n=r.steps.length;
 const header='<div class="ws-titlebar"><div><div class="eyebrow">MEISTERBÄCKEREI · '+(s.done?'FERTIG':'SCHRITT '+(s.step+1)+' / '+n)+'</div><h2>'+r.name+'</h2></div><div class="ws-top-actions">'+(!s.done?'<button class="secondary" data-command="workshopPause">'+(s.paused?'Weiter':'Pause')+'</button>':'')+' <button class="secondary" data-command="workshopExit">Verlassen</button></div></div>';
 if(s.done){const grade=WS.grade(s),medal=grade==='Gold'?'🥇':grade==='Silber'?'🥈':'🥉';openCard('<div class="workshop-panel" role="dialog" aria-modal="true" aria-label="Bounzys Backwerkstatt">'+header+'<div class="ws-layout">'+wsVisual(s,null)+'<section class="ws-task"><div class="ws-medal">'+medal+'</div><h3>'+grade+' · Fertig gebacken!</h3><p>'+r.pieces+' '+(['Buttercroissants','Butterbrioches','Schokobrötchen','Schokoladen-Éclairs','Stücke Luxemburger Quetschentaart','Zimtschnecken'][s.index])+' nach deinem Spielrezept. '+(s.errors===0?'Alle Schritte beim ersten Versuch!':s.errors===1?'Einen kleinen Fehler korrigiert – gut gemacht!':s.errors+' kleine Fehler korrigiert – gut gemacht!')+'</p><p>Das ist dein Ergebnis aus diesem Versuch. Dein Abenteuer und alle echten Rezepte sind unverändert.</p><button class="start" data-command="workshopRecipe">Echtes Rezept ansehen</button> <button class="secondary" data-command="workshopAgain">Noch einmal backen</button></section></div><p class="ws-note">Für echtes Backen gelten die Mengen, Temperaturen und Zeiten im Rezept. Kinder backen mit Hilfe eines Erwachsenen.</p></div>');sfx('win');return;}
 let action='';
 if(st.type==='collect'||st.type==='choice'){
  const cards=st.options.map(o=>'<button class="ws-choice '+(s.correct.includes(o.id)?'ws-taken':'')+'" data-command="workshopChoose" data-option="'+o.id+'" '+(s.correct.includes(o.id)||s.paused?'disabled':'')+'><img src="assets/'+o.icon+'.png" alt=""><b>'+o.label+'</b><small>'+o.amount+'</small>'+(s.correct.includes(o.id)?'<span class="ws-check">✓</span>':'')+'</button>').join('');
  action=(st.type==='collect'?'<div class="ws-amount">'+(s.index>=3?'Zutaten bereit':'Schüssel')+': <b>'+s.correct.length+' / '+st.correct.length+'</b></div>':'')+'<div class="ws-choices">'+cards+'</div>';
 }else if(st.type==='arrange'){
  action='<div class="ws-tart-guide"><strong>'+(s.index===5?'Reihe '+(Math.floor(s.placed.length/4)+1)+' von 3':s.placed.length<st.outer?'Außen beginnen':'Jetzt den inneren Kreis füllen')+'</strong><div class="ws-tart-meter"><i style="width:'+(s.placed.length/st.slots*100)+'%"></i></div><b>'+s.placed.length+' / '+st.slots+(s.index===5?' Schnecken':' Zwetschgen')+'</b><p>Tippe auf Platz '+(s.placed.length+1)+'. Der goldene Kreis zeigt dir die richtige Stelle. '+(s.index===5?'Die Schnecken':'Die Früchte')+' bleiben liegen, auch wenn du dich vertippst.</p></div>';
 }else{
  const t=WS.timing(s),dual=st.type==='dualBake' ,baking=st.type!=='rhythm';
  const label=baking?(dual?'Spielofen bei '+t.temp+' °C starten':'Backvorgang starten'):'Rhythmus starten';
  const phase=dual?'<div class="ws-oven-phases"><span class="'+(s.ovenPhase===0?'ws-phase-active':'ws-phase-done')+'">'+(s.ovenPhase===0?'1':'✓')+' · 190 °C<br>15 Min.</span><span class="'+(s.ovenPhase===1?'ws-phase-active':'')+'">2 · 170 °C<br>20–25 Min.</span></div><div class="ws-phase-cue">'+t.cue+'</div>':'';
  action='<div class="ws-timing">'+phase+'<div class="ws-zone-label">'+(baking?(dual?'Warte bis GOLD – dann '+(s.ovenPhase===0?'Temperatur senken':'Blech herausnehmen'):'Goldbraun im goldenen Bereich'):'Im grünen Feld antippen')+'</div><div class="ws-track" aria-hidden="true"><div class="ws-target '+(baking?'ws-gold':'')+'" style="left:'+(t.lo*100)+'%;width:'+((t.hi-t.lo)*100)+'%"></div><i id="wsMarker"></i></div><div class="ws-clock-row"><span id="wsNow">'+(s.paused?'PAUSE':s.active?'Warte …':'Bereit')+'</span><span id="wsHits">'+(st.type==='rhythm'?s.hits+' / '+st.hits:dual?'Abschnitt '+(s.ovenPhase+1)+' / 2':'Spielofen')+'</span></div><button class="start ws-action" data-command="workshopAction" '+(s.paused?'disabled':'')+'>'+(s.active?t.verb:label)+'</button><div class="ws-timing-tip">Tippen oder Leertaste · beliebig oft versuchen</div></div>';
 }
 openCard('<div class="workshop-panel" role="dialog" aria-modal="true" aria-label="Bounzys Backwerkstatt">'+header+'<div class="ws-layout">'+wsVisual(s,st)+'<section class="ws-task"><h3>'+st.title+'</h3><p>'+st.body+'</p>'+action+'<div class="ws-feedback '+s.tone+'" role="status">'+(s.paused?'Pausiert – mit Weiter fortsetzen.':s.message||'')+'</div><small class="ws-errors">Fehler: '+s.errors+' · bisher nichts verloren</small></section></div><p class="ws-note">Lernspiel mit verkürzter Spielzeit. Das echte Rezept bleibt in deinem Rezeptbuch.</p></div>');
 updateWorkshop();
}
function updateWorkshop(){
 if(mode!=='workshop'||!workSession||workSession.done)return;
 const s=workSession,st=WS.current(s);if(!st||!['rhythm','bake','dualBake'].includes(st.type))return;
 const mark=$('wsMarker'),now=$('wsNow');if(!mark||!now)return;
 const pos=WS.position(s),on=WS.inZone(s);mark.style.left=(pos*100)+'%';mark.classList.toggle('ws-on',on);
 const prompt=s.paused?'PAUSE':!s.active?'Bereit':on?(st.type!=='rhythm'?'✓ GOLD! JETZT!':'✓ GRÜN! JETZT!'):'Warte …';
 if(now.textContent!==prompt)now.textContent=prompt;now.classList.toggle('ws-on',on);
 if(st.type==='bake'||st.type==='dualBake'){$('wsOvenGlow')?.style.setProperty('opacity',s.active?String(.18+pos*.65):'.12');const raw=$('wsOvenProp');if(raw)raw.style.filter='sepia('+(pos*.65)+') saturate('+(1+pos*.75)+') brightness('+(1-pos*.10)+')'}
}
function workshopAction(){if(WS.action(workSession)){if(workSession.tone==='good')sfx('collect');renderWorkshop();}}
function workshopPlace(id){const st=WS.current(workSession);if(!st||st.type!=='arrange')return;const fromKeyboard=document.activeElement?.classList.contains('ws-tart-slot'),oldTop=$('card').scrollTop;if(WS.place(workSession,id)){if(workSession.tone==='good')sfx('collect');renderWorkshop();if(WS.current(workSession)?.type==='arrange'){$('card').scrollTop=oldTop;if(fromKeyboard)$('card').querySelector('.ws-tart-slot.next')?.focus({preventScroll:true});}}}
function workshopChoose(id){if(WS.choose(workSession,id)){if(workSession.tone==='good')sfx('collect');renderWorkshop();}}
function workshopPause(){if(!workSession||workSession.done)return;WS.pause(workSession,!workSession.paused);renderWorkshop();}
function continueEclair(){if(!readBook().unlocked3)return;const save=readSave();if(save?.complete){menu();return;}if(save?.stage>=14){start(false);return;}game=new Game(14,readBook().bestScore||game.score);writeSave();particles=[];intro();}
function continueCinnamon(){if(!readBook().unlocked5)return;const save=readSave();if(save?.complete){menu();return;}if(save?.stage>=22){start(false);return;}game=new Game(22,readBook().bestScore||game.score);writeSave();particles=[];intro();}
function continueTart(){if(!readBook().unlocked4)return;const save=readSave();if(save?.complete){menu();return;}if(save?.stage>=18){start(false);return;}game=new Game(18,readBook().bestScore||game.score);writeSave();particles=[];intro();}
function continueChocolate(){
 if(!readBook().unlocked2)return;const save=readSave();if(save?.complete){menu();return;}if(save?.stage>=10){start(false);return;}game=new Game(10,readBook().bestScore||game.score);writeSave();particles=[];intro();
}
function continueBrioche(){
 if(!readBook().unlocked)return;
 const save=readSave();
 if(save?.stage>=6&&!save.complete){start(false);return;}
 if(save?.complete){menu();return;}
 game=new Game(6,readBook().bestScore||game.score);writeSave();particles=[];intro();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-command]');if(!b)return;unlockAudio();switch(b.dataset.command){
case 'puzzleMenu':puzzleMenu();break;case 'puzzleBegin':puzzleBegin(Number(b.dataset.stage));break;case 'puzzleAgain':if(puzzleRun)puzzleBegin(puzzleRun.index);break;case 'puzzleNext':if(puzzleRun?.finished)puzzleBegin(puzzleRun.index+1);break;case 'deliveryMenu':deliveryMenu();break;case 'deliveryBegin':deliveryBegin(Number(b.dataset.stage));break;case 'deliveryAgain':if(deliveryRun)deliveryBegin(deliveryRun.index);break;case 'deliveryNext':if(deliveryRun?.finished)deliveryBegin(deliveryRun.index+1);break;case 'workshopMenu':workshopMenu();break;case 'workshopBegin':workshopBegin(Number(b.dataset.stage));break;case 'workshopChoose':if(mode==='workshop')workshopChoose(b.dataset.option);break;case 'workshopPlace':if(mode==='workshop')workshopPlace(Number(b.dataset.option));break;case 'workshopAction':if(mode==='workshop')workshopAction();break;case 'workshopPause':if(mode==='workshop')workshopPause();break;case 'workshopAgain':if(workSession)workshopBegin(workSession.index);break;case 'workshopExit':workshopExit();break;case 'workshopRecipe':workshopRecipe();break;case 'progress':showProgress();break;case 'progressBack':progressBack();break;case 'schoolMenu':schoolMenu();break;case 'schoolBegin':schoolBegin(Number(b.dataset.stage));break;case 'schoolAgain':if(training)schoolBegin(training.index);break;case 'schoolNext':if(training)schoolBegin(training.index+1);break;case 'masterMenu':masterMenu();break;case 'masterBegin':masterBegin(Number(b.dataset.stage));break;case 'masterAgain':if(masterRun)masterBegin(masterRun.stage);break;case 'routeMap':showRouteMap();break;case 'routeBack':routeBack();break;case 'start':start(false);break;case 'new':start(true);break;case 'play':play();break;case 'resume':play();break;case 'help':help();break;case 'helpBack':if(helpReturn==='play')play();else if(helpReturn==='intro'){if(puzzleRun)puzzleBegin(puzzleRun.index);else if(deliveryRun)deliveryBegin(deliveryRun.index);else if(training)schoolBegin(training.index);else if(masterRun)masterBegin(masterRun.stage);else intro();}else if(helpReturn==='pause'){mode='play';pause()}else if(helpReturn==='lost'){if(training)schoolLost();else lost();}else menu();break;
case 'feedback':showFeedback();break;case 'feedbackBack':feedbackBack();break;case 'feedbackSave':feedbackSave();break;case 'feedbackCopy':feedbackCopy();break;case 'feedbackShare':feedbackShare();break;case 'feedbackDelete':feedbackDelete();break;case 'book':showBook();break;case 'bookBack':bookBack();break;case 'retry':game.retryCheckpoint();writeSave();particles=[];intro();break;
case 'restart':if(puzzleRun){puzzleBegin(puzzleRun.index);break;}if(deliveryRun){deliveryBegin(deliveryRun.index);break;}if(training){schoolBegin(training.index);break;}if(masterRun){masterBegin(masterRun.stage);break;}game.restart();writeSave();particles=[];intro();break;case 'next':if(game.next()){particles=[];intro()}break;case 'menu':menu();break;
case 'mute':muted=!muted;if(muted)stopEffects();b.textContent=muted?'Ton an':'Ton aus';break;case 'recipe':if(readBook().unlocked)recipe();break;case 'recipe2':if(readBook().unlocked2)recipe2();break;case 'continueBrioche':continueBrioche();break;case 'recipe3':if(readBook().unlocked3)recipe3();break;case 'continueChocolate':continueChocolate();break;case 'continueEclair':continueEclair();break;case 'recipe4':if(readBook().unlocked4)recipe4();break;case 'continueTart':continueTart();break;case 'recipe5':if(readBook().unlocked5)recipe5();break;case 'continueCinnamon':continueCinnamon();break;case 'recipe6':if(readBook().unlocked6)recipe6();break;
case 'print':window.print();break;}});
$('help').addEventListener('click',()=>{if(mode!=='help')help()});$('pause').addEventListener('click',()=>{if(mode==='play')pause();else if(mode==='pause')play();else if(mode==='routeMap')routeBack()});
const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyX:'act',KeyF:'act'};
function syncInput(){
 for(const k in state){state[k]=[...keysDown].some(code=>keymap[code]===k)||[...contacts.values()].includes(k)||!!padState[k];document.querySelector('[data-key="'+k+'"]').classList.toggle('pressed',state[k]);}
 inputLatch.update(state);
}
// Poll only the documented browser Gamepad API. Standard digital or analog
// movement joins the existing keyboard/pointer latch, rather than replacing it.
function pollController(){let pads=[];try{pads=navigator.getGamepads?.()||[]}catch(_){}const q=controller.sample(pads,!document.hidden&&document.hasFocus());
 if(q.disconnected){padState={left:false,right:false,jump:false,act:false};syncInput();if(mode==='play'){pause();}return;}
 if(q.start){if(mode==='play'){pause();return;}if(mode==='pause'||mode==='intro'){play();return;}if(mode==='routeMap'){routeBack();return;}if(mode==='workshop'){workshopPause();return;}}
 if(mode==='intro'&&q.jumpEdge){play();return;}
 if(mode==='workshop'&&(q.jumpEdge||q.actEdge)&&['rhythm','bake','dualBake'].includes(WS.current(workSession)?.type)){workshopAction();return;}
 if(mode==='play'&&q.changed){padState={left:q.left,right:q.right,jump:q.jump,act:q.act};syncInput();}
}
window.addEventListener('keydown',e=>{const k=keymap[e.code];if(k&&mode==='play'){e.preventDefault();keysDown.add(e.code);syncInput();}if(mode==='workshop'&&e.code==='Space'&&!e.repeat&&['rhythm','bake','dualBake'].includes(WS.current(workSession)?.type)){e.preventDefault();workshopAction();return;}if(e.code==='Escape'){e.preventDefault();if(mode==='workshop')workshopPause();else if(mode==='workshopMenu'||mode==='deliveryMenu'||mode==='puzzleMenu')menu();else if(mode==='play')pause();else if(mode==='pause')play();else if(mode==='feedback')feedbackBack();else if(mode==='progress')progressBack();else if(mode==='routeMap')routeBack()}if(e.code==='Enter'&&mode==='intro'){e.preventDefault();play()}});
window.addEventListener('keyup',e=>{const k=keymap[e.code];if(k&&mode==='play'){keysDown.delete(e.code);syncInput();e.preventDefault()}});
const controls=$('controls');
for(const button of controls.querySelectorAll('[data-key]')){
 button.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='play')return;try{button.setPointerCapture(e.pointerId)}catch(_){};contacts.set(e.pointerId,button.dataset.key);syncInput();unlockAudio()});
 button.addEventListener('pointermove',e=>{if(!contacts.has(e.pointerId)||mode!=='play')return;const active=contacts.get(e.pointerId);
  // Slide between the two direction pads with the same thumb, while independently
  // holding jump/attack with another finger. Do not reinterpret action contacts.
  if(active==='left'||active==='right'){
   const hover=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');const k=hover?.dataset.key;
   if(k==='left'||k==='right'){contacts.set(e.pointerId,k);syncInput();}
  }
 });
 const end=e=>{const k=contacts.get(e.pointerId);contacts.delete(e.pointerId);syncInput();if(k&&!state[k]&&(e.type==='pointercancel'||e.type==='lostpointercapture')){inputLatch.cancel(k);if(k==='act')game.cancelStationInput();if(k==='jump'){game.prevJump=false;game.jumpBuffer=0;}}if(e?.cancelable)e.preventDefault()};
 button.addEventListener('pointerup',end);button.addEventListener('pointercancel',end);button.addEventListener('lostpointercapture',end);
}
window.addEventListener('blur',()=>{stopEffects();warningCue.reset();clearInput();if(mode==='play')pause();else if(mode==='workshop'&&workSession?.active&&!workSession.paused)workshopPause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopEffects();warningCue.reset();clearInput();}if(document.hidden&&mode==='play')pause();else if(document.hidden&&mode==='workshop'&&workSession?.active&&!workSession.paused)workshopPause()});
function showMessage(s,seconds=3){$('mission').textContent=s;messageUntil=game.clock+seconds}
function burst(x,y,c='#fbd17b',n=15){for(let i=0;i<n;i++){let ang=Math.random()*Math.PI*2,v=40+Math.random()*180;particles.push({x,y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v-40,life:.45+Math.random()*.38,color:c,r:2+Math.random()*5})}}
function process(input=state){
 let needsSave=false;
 for(const e of game.events.splice(0)){
  if(masterRun&&e.type==='hurt')masterRun.damage++;if(training)SC.observe(training,e);if(deliveryRun)DR.observe(deliveryRun,e);if(puzzleRun)PU.observe(puzzleRun,e);
  if(e.type==='message')showMessage(e.text,3.8);
  if(e.type==='token'){needsSave=true;sfx('token');burst(e.x,e.y,'#ffdb68',15);showMessage('Goldähre '+e.count+'/'+e.total+'! +50 Punkte',2.2)}
  if(e.type==='tokenBonus'){needsSave=true;sfx(e.heart?'heart':'token');burst(e.x,e.y,'#ffe79d',25);showMessage(e.heart?'3 Goldähren! +1 Herz':'3 Goldähren! +125 Bonuspunkte',3.3)}
  if(e.type==='ferryRide'){needsSave=true;sfx('collect');burst(e.x,e.y-16,'#ffe19b',16);showMessage('Backkorb-Fähre geschafft! +75 Punkte',3)}if(e.type==='liftRide'){needsSave=true;sfx('collect');burst(e.x,e.y-18,'#ffe19b',20);showMessage(e.pressure?'Kupferaufzug oben! +75 Punkte · Jetzt springen!':'Backkorb-Aufzug geschafft! +75 Punkte',3)}
  if(e.type==='crumbCrack'){sfx('crumb');burst(e.x,e.y,'#f1bb64',5);}
  if(e.type==='crumbBreak'){sfx('crumb');burst(e.x,e.y,'#d68a3a',17);}
  if(e.type==='crumbStep')showMessage('Knusperpfad '+e.step+'/3 · Schnell weiter!',1.7);
  if(e.type==='crumbOrder')showMessage('Reihenfolge: zuerst Waffel '+Math.min(3,e.step)+'!',2.3);
  if(e.type==='crumbReset')showMessage('Zeit vorbei – der Knusperpfad ist wieder startklar.',2.6);
  if(e.type==='scaleStart'){sfx('token');showMessage('Backwaage geöffnet! Auf die hohe Wiegefläche springen.',3);}
  if(e.type==='scaleWeight'){sfx('token');if(e.total===e.target)showMessage('✓ Genau '+e.target+' g! Rechts auf das Podest gehen.',3);}
  if(e.type==='scaleRise'){sfx('collect');showMessage('Waage stimmt! Stehen bleiben – das Podest trägt dich.',3);}
  if(e.type==='scaleReward'){needsSave=true;sfx('win');burst(e.x,e.y-16,'#ffe19b',30);showMessage('Backwaage geschafft! +'+e.score+' Bonuspunkte',3.8);}
  if(e.type==='wheelStart'){sfx('token');showMessage('Mühlenrad läuft! Warte auf das grüne Sprungsignal.',3);}
  if(e.type==='wheelReward'){needsSave=true;sfx('win');burst(e.x,e.y-16,'#ffe19b',28);showMessage('Mühlenrad geschafft! +'+e.score+' Bonuspunkte',3.5);}
  if(e.type==='proofOpen'){sfx('collect');burst(e.x,e.y-16,'#a9efb6',18);showMessage('Gärkammer bereit! '+e.count+' Podeste · '+e.seconds.toFixed(1)+' s',3.3);}
  if(e.type==='proofStep'){sfx('token');burst(e.x,e.y,'#ffe19b',8);showMessage('Gärkammer-Pfad '+e.step+'/'+e.total+' · weiter!',1.8);}
  if(e.type==='proofOrder')showMessage('Erst Podest '+e.next+' erreichen.',1.9);
  if(e.type==='proofTimeout'){let q=game.world.proofChambers?.find(x=>x.id===e.id);if(q&&Math.abs(game.player.x-q.center)<770){sfx('miss');showMessage('Zeit vorbei. Die Podeste bleiben sicher, bis du wieder unten bist.',3);}}
  if(e.type==='proofReward'){needsSave=true;sfx('win');burst(e.x,e.y,'#ffecaa',35);showMessage('Gärkammer-Pfad geschafft! +'+e.score+' Bonuspunkte',4);}
  if(e.type==='crumbReward'){needsSave=true;sfx('win');burst(e.x,e.y,'#ffe7a0',32);showMessage('Knusperpfad geschafft! Goldene Brezel +200 Punkte',4)}
  if(e.type==='shutterOpen'){needsSave=true;sfx('collect');burst(e.x,e.y,'#ffde72',22);showMessage('Mehlsperre geöffnet! +75 Punkte',3)}
  if(e.type==='checkpoint'){needsSave=true;sfx('collect');burst(e.x,e.y,'#ffe19b',23);showMessage(masterRun||deliveryRun||puzzleRun?'Wegmarke erreicht!':'Speicherpunkt erreicht! +75 Punkte',3)}
  if(e.type==='collect'){needsSave=true;sfx(e.harvest?'token':'collect');burst(e.x,e.y,e.harvest?'#dca5ff':'#fbd17b');showMessage(e.harvest?'✓ Reife Zwetschge gepflückt! +100 Punkte':NAMES[e.key]+' gesammelt! +100 Punkte',1.8)}
  if(e.type==='harvestWait'){sfx('miss');showMessage('Diese Zwetschge ist noch grün. Warte auf REIF und tippe erneut!',2.0);}
  if(e.type==='heart'){sfx('heart');burst(e.x,e.y,'#ff746d',14);showMessage('Zutatenbonus: +1 Herz!',2.7)}if(e.type==='power'){needsSave=true;sfx(e.key==='heart'?'heart':e.key==='shield'?'shield':'collect');burst(e.x,e.y,e.key==='heart'?'#ff746d':'#ffdd8f',18);showMessage(e.key==='heart'?'Herz aufgefüllt!':e.key==='feather'?'Doppelsprung: in der Luft nochmal SPRUNG!':e.key==='shield'?'Schild aktiv: schützt vor einem Treffer!':'Sternmehl: weiter und schneller angreifen!',3.6)}if(e.type==='shieldUsed'){needsSave=true;sfx('shield');burst(e.x,e.y,'#9ee9ff',20);showMessage('SCHILD HÄLT! Kein Herz verloren.',2.6)}if(e.type==='hurt'){needsSave=true;burst(e.x,e.y,'#ff746d',24);showMessage('−1 HERZ · '+e.hearts+'/3 · '+(e.reason==='fall'?'Vorsicht am Fluss!':e.reason==='steam'?'Heißer Dampf!':e.reason==='glaze'?'Glasurwalze – springen oder Mehl!':e.reason==='fruitDrop'?'Aus der Zwetschgen-Fallmarkierung laufen!':e.reason==='pendulum'?'Pendel getroffen – aus dem Schwungbereich!':'Kurz geschützt!'),2.6)}if(e.type==='doubleJump'){burst(e.x,e.y,'#b1e6ff',18);sfx('doubleJump')}if(e.type==='springLaunch'){burst(e.x,e.y-8,'#ffe9a7',22);sfx('spring');showMessage('FEDERKRAFT! Lenke zur hohen Zutat.',2.2)}if(e.type==='jump'||e.type==='pulse'||e.type==='hurt')sfx(e.type);
  if(e.type==='glazeCounter'){sfx('counter');burst(e.x,e.y,'#fff5d5',22);burst(e.x,e.y,'#85eee8',11);showMessage('✦ GLASURWALZE GEKONTERT!',1.15);}
  if(e.type==='bossShot')sfx('bossShot');
  if(e.type==='bossHit'){sfx('bossHit');burst(e.x+65,e.y,'#ffb968',22)}
  if(e.type==='bossWin'){sfx('win');burst(game.world.boss.x+75,GROUND-125,'#ffd77b',34)}
  if(e.type==='stun'){burst(e.x+30,e.y+30,'#f9e3b2',9);if(e.guard){sfx('collect');showMessage('Blech-Brioche gestoppt! Jetzt vorbei.',2.0)}}
  if(e.type==='caramelCrack'){sfx('crumb');burst(e.x,e.y,'#ffcb71',11);showMessage('Karamell knackt! Jetzt weiter springen!',1.35);}
  if(e.type==='caramelBreak'){sfx('crumb');burst(e.x,e.y,'#ffbf68',17);if(e.fell)showMessage('Waffel kommt gleich zurück. Auf sicherem Boden neu versuchen!',2.25);}
  if(e.type==='stationComplete'){needsSave=true;sfx('win');burst(e.x,e.y,'#b2f6aa',28);showMessage('✓ '+e.title+' fertig! +160 Punkte',3);}
  if(e.type==='stationBeat'){sfx('station');showMessage('✓ '+e.title+' · '+e.progress+'/'+e.total,1.8);}
  if(e.type==='stationMiss'){sfx('miss');showMessage(e.reason,2.1);}
  if(e.type==='trayBlock'){burst(e.x,e.y,'#ffb869',14);sfx('tray');showMessage('BLECH SCHÜTZT! Auf GRÜN warten oder von hinten.',1.8)}
  if(e.type==='shield')burst(e.x,e.y,'#a4d5e0',6);
  if(e.type==='lost'){if(puzzleRun)puzzleLost();else if(deliveryRun)deliveryLost();else if(training)schoolLost();else if(masterRun)masterLost();else{if(!game.world.final){game.checkpointSave=game.snapshot();writeSave()}lost()}}if(e.type==='clear'){if(puzzleRun){/* Puzzle goals separate. */}else if(deliveryRun){/* Delivery goals handled separately. */}else if(training){/* Tutorial goal is checked from real control events. */}else if(masterRun)masterFinish();else clear()}if(e.type==='recipe'){if(puzzleRun){/* No campaign recipe in this mode. */}else if(deliveryRun){/* No campaign recipe in this mode. */}else if(training){/* Tutorial victory handled at end of event loop. */}else if(masterRun)masterFinish();else{writeSave(game.stage,true);if(e.recipe==='cinnamonroll')recipe6();else if(e.recipe==='tart')recipe5();else if(e.recipe==='eclair')recipe4();else if(e.recipe==='chocolate')recipe3();else if(e.recipe==='brioche')recipe2();else recipe()}}
 }
 if(puzzleRun&&mode==='play'){PU.update(puzzleRun,input);for(const d of puzzleRun.events.splice(0)){if(d.type==='wrong'){sfx('tray');burst(d.x,d.y-30,'#ffd3a0',10);showMessage('Falscher Hebel. Zuerst '+d.wanted+'!',2.4);}if(d.type==='lever'){sfx('collect');burst(d.x,d.y-40,'#b2f6aa',25);showMessage('✓ '+d.label+' aktiv · '+d.next+'/'+d.total+' Hebel',2.2);}if(d.type==='timerReset'){sfx('tray');showMessage('Zeitfenster vorbei. Hefe erneut betätigen; Brücke und Aufzug bleiben offen.',3.7);}}if(puzzleRun.failed){puzzleLost();return;}if(puzzleRun.finished){sfx('win');puzzleFinish();return;}}if(deliveryRun&&mode==='play'){DR.update(deliveryRun,1/60);for(const d of deliveryRun.events.splice(0)){if(d.type==='penalty')showMessage('−1 Herz · +4 Sekunden',2);if(d.type==='drop'){sfx('collect');burst(d.station.x,d.station.y-48,'#a9f6ad',28);showMessage('✓ Bestellung '+d.done+'/'+deliveryRun.stations.length+' ausgeliefert!',1.8);}}if(deliveryRun.failed){deliveryLost();return;}if(deliveryRun.finished){sfx('win');deliveryFinish();return;}}if(training&&training.finished&&mode==='play'){schoolFinish();return;}if(needsSave&&game.mode==='play')writeSave();
}
// Stable HUD fields do not need to be rewritten each animation frame. This
// also avoids repeating live-region announcements on assistive devices.
const setText=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value;};
const setHidden=(el,value)=>{if(el&&el.hidden!==!!value)el.hidden=!!value;};
const setWidth=(el,value)=>{if(!el)return;const text=(Math.round((Number.isFinite(value)?value:0)*100)/100)+'%';if(el.style.width!==text)el.style.width=text;};
// A visual boarding guide uses the same eased ferry position formula as the
// engine and predicts the deck at the height of a normal stationary landing.
function ferryVisualCue(f,p,clock){
 const near=f.x>=f.right-16||f.x<=f.left+16,aboard=p.ground&&Math.abs(p.y+p.h-f.y)<2&&p.x+p.w-5>f.x&&p.x+5<f.x+f.w,frac=clamp((f.x-f.left)/Math.max(1,f.right-f.left),0,1);
 if(aboard){const arrived=f.ridingFrom==='left'&&f.x>=f.right-3||f.ridingFrom==='right'&&f.x<=f.left+3||f.ridingFrom==='mid'&&near;return {phase:arrived?'ferryArrive':'ferryRide',text:arrived?'✓ UFER · ABSPRINGEN!':'✓ AN BORD · MITFAHREN',hint:arrived?'Zur sicheren Seite springen':'Stehen bleiben – der Korb trägt dich',ready:true,frac,aboard:true};}
 const predict=offset=>{const t=((clock+offset)/f.period+f.phase)%1,edge=.13,travel=.37,u=t<edge?0:t<edge+travel?(t-edge)/travel:t<edge+travel+edge?1:1-(t-edge-travel-edge)/travel;return f.left+(f.right-f.left)*u*u*(3-2*u);};const pred=predict(.97),late=predict(1.11),dock=pred<=f.left+12&&late<=f.left+12||pred>=f.right-12&&late>=f.right-12,can=p.ground&&Math.abs(p.y+p.h-GROUND)<4&&dock&&[pred,late].every(x=>p.x+p.w-9>x&&p.x+9<x+f.w);
 return {phase:can?'ferryBoard':'ferryWait',text:can?'▲ JETZT AUFSPRINGEN!':p.ground?'↔ FÄHRE · WARTEN':'↔ ZUM KORB LANDEN',hint:can?'Springen antippen und stehen bleiben':'Nahe an der Uferkante warten',ready:can,frac,aboard:false};
}
function updateStationTiming(){
 const hud=$('stationTiming'),playing=mode==='play'&&!masterRun&&!training&&!deliveryRun&&!puzzleRun,p=game.player,scale=playing?game.world.scaleRoutes?.find(q=>scaleAboard(p,q)||p.x+p.w/2>=q.center-105&&p.x+p.w/2<=q.deck.x+q.deck.w+60&&p.y+p.h<=q.support.y+24):null,scaleStart=scale&&scaleStartNear(p,scale),scalePad=scale&&scaleSelected(p,scale),rider=playing&&!scale?game.world.wheelRoutes?.find(q=>wheelAboard(p,q)):null,s=playing&&!rider&&!scale?game.world.stations?.find(q=>q.near&&q.available&&!q.done):null;
 const harvest=!s&&!rider&&!scale&&playing?game.world.harvest?.find(q=>harvestReach(p,q)):null;
 const wafer=!s&&!harvest&&!rider&&!scale&&playing&&p.ground?game.world.caramelPlatforms?.find(q=>q.caramelState==='cracking'&&Math.abs(p.y+p.h-q.y)<3&&p.x+p.w-5>q.x&&p.x+5<q.x+q.w):null;
 const lift=!s&&!harvest&&!wafer&&!rider&&!scale&&playing&&p.ground?game.world.pressureLifts?.find(l=>Math.abs(p.y+p.h-l.y)<3&&p.x+p.w/2>=l.x&&p.x+p.w/2<=l.x+l.w):null;
 const pendulum=!s&&!harvest&&!wafer&&!lift&&!rider&&!scale&&playing&&p.y+p.h>GROUND-195?game.world.pendulums?.find(q=>p.x+p.w/2>=q.lo-122&&p.x+p.w/2<=q.hi+122):null;
 const proof=!s&&!harvest&&!wafer&&!lift&&!pendulum&&!rider&&!scale&&playing?game.world.proofChambers?.find(q=>!q.done&&(proofNear(p,q)||q.open&&p.x+p.w/2>=q.center-90&&p.x+p.w/2<=q.steps.at(-1).x+q.steps.at(-1).w+100)):null;const proofHeating=proof&&!proof.open&&proofNear(p,proof);
 const wheel=rider||(!s&&!harvest&&!wafer&&!lift&&!pendulum&&!proof&&!scale&&playing?game.world.wheelRoutes?.find(q=>p.x+p.w/2>=q.a-166&&p.x+p.w/2<=q.b+166):null);const wheelStart=wheel&&!wheel.active&&wheelLeverNear(p,wheel);
 const ferryGuide=!s&&!harvest&&!wafer&&!lift&&!pendulum&&!proof&&!wheel&&!scale&&playing&&p.y+p.h>GROUND-275?game.world.ferries.find(f=>p.x+p.w/2>=f.left-60&&p.x+p.w/2<=f.right+f.w+40):null;
 const act=document.querySelector('[data-key="act"]'),actLabel=scaleStart?'Backwaage starten, tippen':scalePad?(scalePad.chosen?'Gewicht '+scalePad.grams+' Gramm entfernen':'Gewicht '+scalePad.grams+' Gramm hinzufügen'):wheelStart?'Mühlenrad starten, tippen':proofHeating?'Gärkammer heizen, halten':lift?'Aufzug heben, halten':harvest?'Reife Zwetschge pflücken':s?.type==='sort'?'Zutat sortieren':s?.type==='portion'?'Portion formen, halten':s?.type==='rollDough'?'Mürbeteig ausrollen, halten':'Mehl-Angriff';if(act){if(act.getAttribute('aria-label')!==actLabel)act.setAttribute('aria-label',actLabel);setText(act.querySelector('span'),scaleStart?'WAAGE':scalePad?(scalePad.chosen?'−':'＋')+scalePad.grams+' G':wheelStart?'RAD STARTEN':proofHeating?'HEIZEN':lift?'HEBEN':harvest?'PFLÜCKEN':s?.type==='sort'?'SORTIEREN':s?.type==='portion'?'FORMEN':s?.type==='rollDough'?'ROLLEN':'ANGRIFF');act.classList.toggle('lift-act',!!lift||!!proofHeating||!!wheelStart||!!scaleStart||!!scalePad);}
 setHidden(hud,!s&&!harvest&&!wafer&&!lift&&!pendulum&&!ferryGuide&&!proof&&!wheel&&!scale);hud.classList.toggle('caramel',!!wafer);hud.classList.toggle('pressure-lift-hud',!!lift);if(!s&&!harvest&&!wafer&&!lift&&!pendulum&&!ferryGuide&&!proof&&!wheel&&!scale)return;
 if(scale){const q=scale,total=scaleWeight(q),exact=total===q.target,aboard=scaleAboard(p,q),moving=aboard&&['rise','hold','return','rest'].includes(q.phase),phase=!q.active?'scaleStart':moving?'scaleRide':exact?'scaleExact':total>q.target?'scaleHeavy':'scaleChoose';hud.classList.toggle('ready',moving||exact||!!scaleStart);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;
 setText($('stationCue'),!q.active?scaleStart?'✦ WAAGE STARTEN':'↗ ZUR BACKWAAGE':moving?q.phase==='rise'?'↑ WAAGE STIMMT · MITFAHREN':q.phase==='hold'?'✓ BONUS GEHOLT!':q.phase==='return'?'↓ SANFT NACH UNTEN':'✓ UNTEN · LINKS ZURÜCK':exact?'✓ '+total+' / '+q.target+' g · GENAU!':total>q.target?'⚠ '+total+' / '+q.target+' g · ZU VIEL':total+' / '+q.target+' g · GEWICHTE');
 setText($('stationHint'),!q.active?'Freiwillig · X kurz tippen · +'+q.reward+' Punkte':moving?q.phase==='rest'?'Links zur Wiegefläche laufen':'Stehen bleiben – das Podest trägt dich':exact?'Rechts auf das Podest laufen und stehen bleiben':scalePad?(scalePad.chosen?'− '+scalePad.grams+' g entfernen':'＋ '+scalePad.grams+' g hinzufügen')+' · X kurz tippen':'Auf ein Gewicht laufen, dort X tippen');
 const field=$('stationGreen'),mark=$('stationMarker'),ratio=moving?clamp((q.low-q.deck.y)/(q.low-q.high),0,1):clamp(total/q.target,0,1);field.style.left='0%';field.style.width=(ratio*100).toFixed(2)+'%';mark.style.left=(ratio*100).toFixed(2)+'%';return;}
 if(wheel){const q=wheel,b=wheelAboard(p,q),side=b&&wheelSide(q,b.x+b.w/2),arrived=side&&b.ridingFrom&&side!==b.ridingFrom,clear=wheelStart||q.active&&(b||wheelBoardCandidate(q,p,game.clock)&&wheelBoardCandidate(q,p,game.clock,.14)),phase=!q.active?'wheelStart':arrived?'wheelArrive':b?'wheelRide':clear?'wheelBoard':'wheelWait';hud.classList.toggle('ready',!!clear);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;
 setText($('stationCue'),!q.active?wheelStart?'✦ RAD STARTEN':'↔ ZUM HEBEL AM UFER':arrived?(side==='left'?'◀ SPRUNG · AUSSTEIGEN!':'SPRUNG · AUSSTEIGEN! ▶'):b?'✓ AN BORD · MITFAHREN':clear?'▲ JETZT AUFSPRINGEN!':'↔ MÜHLENRAD · WARTEN');
 setText($('stationHint'),!q.active?'Freiwillig · X kurz tippen · +'+q.reward+' Punkte':arrived?'Nur SPRUNG tippen – zum sicheren Ufer':b?'Stehen bleiben – das Rad trägt dich':clear?'SPRUNG kurz tippen, dann stehen bleiben':'Nahe am Hebel am Ufer stehen bleiben');const field=$('stationGreen'),mark=$('stationMarker'),frac=q.active?((game.clock-q.start)/q.period)%1:0;field.style.left='0%';field.style.width=(frac*100).toFixed(2)+'%';mark.style.left=(frac*100).toFixed(2)+'%';return;}
 if(proof){const q=proof,field=$('stationGreen'),mark=$('stationMarker');if(q.open){const rem=Math.max(0,q.until-game.clock),phase=q.expired?'proofExpired':rem<1.6?'proofHurry':'proofRoute';hud.classList.toggle('ready',!q.expired&&rem>=1.6);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;setText($('stationCue'),q.expired?'↻ ZEIT VORBEI · NEU VERSUCHEN':'▲ PODEST '+(q.next+1)+' / '+q.steps.length+' · '+Math.max(.1,rem).toFixed(1)+' s');setText($('stationHint'),q.expired?'Sicher zurück zum Gärschrank':'In der Reihenfolge springen · +'+q.reward+' Punkte');field.style.left='0%';field.style.width=(Math.max(0,rem/q.limit)*100).toFixed(2)+'%';mark.style.left=(Math.max(0,rem/q.limit)*100).toFixed(2)+'%';return;}
  const green=q.temp>=q.lo&&q.temp<=q.hi,mid=(q.lo+q.hi)/2,warm=q.temp<mid,phase=q.temp<q.lo?'proofCold':q.temp>q.hi?'proofHot':warm?'proofHold':'proofRelease';hud.classList.toggle('ready',green);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;setText($('stationCue'),(warm?'♨ HEIZEN HALTEN':q.temp>q.hi?'⚠ ZU WARM · LOSLASSEN':'✓ LOSLASSEN · KÜHLEN')+' · '+q.temp.toFixed(1).replace('.',',')+'°C');setText($('stationHint'),String(q.lo).replace('.',',')+'–'+String(q.hi).replace('.',',')+'° · '+q.stable.toFixed(1).replace('.',',')+' / '+q.hold.toFixed(1).replace('.',',')+' s im Grünfeld');const toPct=v=>(v-q.ambient)/(34.5-q.ambient)*100;field.style.left=toPct(q.lo).toFixed(2)+'%';field.style.width=(toPct(q.hi)-toPct(q.lo)).toFixed(2)+'%';mark.style.left=toPct(q.temp).toFixed(2)+'%';return;}
 if(ferryGuide){const q=ferryVisualCue(ferryGuide,p,game.clock);hud.classList.toggle('ready',q.ready);if(hud.dataset.phase!==q.phase)hud.dataset.phase=q.phase;setText($('stationCue'),q.text);setText($('stationHint'),q.hint);const field=$('stationGreen'),mark=$('stationMarker');field.style.left='0%';field.style.width=(q.frac*100).toFixed(2)+'%';mark.style.left=(q.frac*100).toFixed(2)+'%';return;}
 if(pendulum){const pose=pendulum.pose,cx=p.x+p.w/2,inside=cx>=pendulum.lo-27&&cx<=pendulum.hi+27,green=pose.phase==='rest'||pose.phase==='recover',go=green&&(inside||pose.safeFor>=1.82),phase=pose.phase==='swing'?'pendulumRed':go?'pendulumGreen':'pendulumWait';hud.classList.toggle('ready',go);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;setText($('stationCue'),phase==='pendulumRed'?'⚠ ROT · SCHWUNG!':go?'✓ GRÜN · JETZT VORBEI!':'● GELB · WARTEN');setText($('stationHint'),green?'Mehlsack-Pendel · '+Math.ceil(pose.safeFor)+' s bis zur Warnung':'Mehlsack-Pendel · Schwungbereich freihalten');const field=$('stationGreen'),mark=$('stationMarker');field.style.left='0%';field.style.width=(pose.progress*100).toFixed(2)+'%';mark.style.left=(pose.progress*100).toFixed(2)+'%';return;}
 if(harvest){const q=harvestPose(harvest,game.clock),phase=q.ripe?'harvestRipe':'harvestWait';hud.classList.toggle('ready',q.ripe);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;setText($('stationCue'),q.ripe?'✓ REIF · JETZT PFLÜCKEN!':'● NOCH GRÜN · WARTEN');setText($('stationHint'),'Zwetschgen-Ernte · bei Violett PFLÜCKEN kurz tippen');const field=$('stationGreen'),mark=$('stationMarker');field.style.left=(harvest.harvest.lo*100).toFixed(2)+'%';field.style.width=((harvest.harvest.hi-harvest.harvest.lo)*100).toFixed(2)+'%';mark.style.left=(q.value*100).toFixed(2)+'%';return;}
 if(s?.type==='sort'){const want=s.queue[s.progress],selected=sortSelected(s,p),correct=selected===want,phase=correct?'sortCorrect':'sortMove';hud.classList.toggle('ready',correct);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;setText($('stationCue'),(correct?'✓ SORTIEREN: ':'→ ZUR KISTE: ')+NAMES[s.bins[want]].toUpperCase());setText($('stationHint'),s.progress+' / '+s.hits+' · '+(s.limit&&s.deadline!==null?Math.max(0,s.deadline-game.clock).toFixed(1)+' s · ':'')+'stehen bleiben, kurz tippen');const field=$('stationGreen'),mark=$('stationMarker');field.style.left='0%';field.style.width=(s.progress/s.hits*100).toFixed(2)+'%';mark.style.left=((s.limit&&s.deadline!==null?stationPosition(s,game.clock).value:s.progress/s.hits)*100).toFixed(2)+'%';return;}
 if(lift){
  const progress=pressureProgress(lift),top=progress>=.99,phase=top?'pressureTop':lift.pressureState==='raising'?'pressureUp':lift.pressureState==='holding'?'pressureHold':lift.pressureState==='lowering'?'pressureDown':'pressureStart';
  hud.classList.toggle('ready',top);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;
  setText($('stationCue'),top?'▲ OBEN · JETZT SPRINGEN!':phase==='pressureUp'?'↑ HEBEN HALTEN':phase==='pressureHold'?'✦ KURZ GEHALTEN':phase==='pressureDown'?'↓ SANFT ABWÄRTS':'✦ HEBEN HALTEN (X)');
  setText($('stationHint'),'Kupferaufzug · '+Math.round(progress*100)+' % · '+(top?'Loslassen & zum Podest springen':'Halten hebt, loslassen senkt'));
  const field=$('stationGreen'),mark=$('stationMarker'),pos=(progress*100).toFixed(2)+'%';if(field.style.left!=='0%')field.style.left='0%';if(field.style.width!==pos)field.style.width=pos;if(mark.style.left!==pos)mark.style.left=pos;return;
 }
 if(wafer){const left=Math.max(0,wafer.caramelUntil-game.clock);hud.classList.remove('ready');if(hud.dataset.phase!=='caramel')hud.dataset.phase='caramel';setText($('stationCue'),'⚠ JETZT SPRINGEN!');setText($('stationHint'),(wafer.type==='spring'?'Karamell-Sprungkissen':'Karamell-Waffel')+' · '+Math.max(.1,left).toFixed(1)+' s');const field=$('stationGreen'),mark=$('stationMarker');if(field.style.left!=='0%')field.style.left='0%';if(field.style.width!=='100%')field.style.width='100%';const pos=(clamp(left/wafer.caramelHold,0,1)*100).toFixed(2)+'%';if(mark.style.left!==pos)mark.style.left=pos;return;}
 const q=stationPosition(s,game.clock),green=q.inside&&(holdStation(s)?s.heating:q.beat!==s.lastBeat),phase=holdStation(s)?(green?'release':s.heating?'hold':'start'):(green?'tap':'wait');
 const cue=phase==='release'?'✓ JETZT LOSLASSEN!':phase==='hold'?'✦ WEITER HALTEN':phase==='start'?'✦ ANGRIFF HALTEN':phase==='tap'?'✓ JETZT TIPPEN!':'● WARTE AUF GRÜN';
 setText($('stationCue'),cue);setText($('stationHint'),s.title+' · '+(holdStation(s)?(s.type==='portion'?'Portion '+(s.progress+1)+'/'+s.hits+' · bei Grün loslassen':s.type==='rollDough'?'Teigdicke im grünen Feld loslassen':'Im grünen Feld loslassen'):s.progress+' / '+s.hits+' Treffer · ANGRIFF'));
 hud.classList.toggle('ready',green);if(hud.dataset.phase!==phase)hud.dataset.phase=phase;
 const field=$('stationGreen'),mark=$('stationMarker');const left=(s.lo*100).toFixed(2)+'%',width=((s.hi-s.lo)*100).toFixed(2)+'%',pos=(clamp(q.value,0,1)*100).toFixed(2)+'%';
 if(field.style.left!==left)field.style.left=left;if(field.style.width!==width)field.style.width=width;if(mark.style.left!==pos)mark.style.left=pos;
}
function updateHUD(){
 updateStationTiming();
 const b=game.world.boss,p=game.player,amount=game.amount,total=game.total,tokens=game.tokenCount;
 const protection=$('protection');setHidden(protection,mode!=='play'||p.inv<=0);setText(protection,'Kurz geschützt · '+Math.ceil(p.inv)+' s');
 const progress=$('progressfill'),objective=$('objective'),target=game.nextObjective;
 if(puzzleRun){const r=puzzleRun,t=PU.target(r);setWidth(progress,100*r.next/r.levers.length);
  setText($('modeLabel'),'RÄTSEL');setText($('stageNum'),(r.index+1)+'/3');setText($('stageName'),r.def.name);setText($('hearts'),'♥ '.repeat(p.hearts)+'♡ '.repeat(3-p.hearts));
  setText($('count'),r.next+' / '+r.levers.length);setText($('ingredientName'),'Hebel');if($('ingredientIcon').getAttribute('src')!=='assets/puzzle-lever.png')$('ingredientIcon').src='assets/puzzle-lever.png';
  setText($('scoreLabel'),r.deadline===null?'SPIELZEIT':'SIEGEL-ZEIT');setText($('points'),r.deadline===null?PU.format(game.clock):PU.format(r.deadline-game.clock));setHidden($('tokenHud'),true);setHidden($('bossbar'),true);
  $('pFeather').classList.toggle('active',p.powers.feather);$('pShield').classList.toggle('active',p.powers.shield);$('pStar').classList.toggle('active',p.powers.star);$('game').classList.remove('boss-active');
  setHidden(objective,mode!=='play');if(!objective.hidden){const dx=(t?.x??r.def.exit)-p.x-p.w/2,above=t&&t.y<p.y+p.h-50;setText(objective,(Math.abs(dx)<88?above?'↑':'◆':dx<0?'←':'→')+' '+(t?.label||'Ausgang')+(above?' · oben':''));}
  if(mode==='play'&&(r.deadline!==null||game.clock>messageUntil))setText($('mission'),PU.instruction(r));lastHUD='';return null;
 }
 if(deliveryRun){const r=deliveryRun,t=DR.target(r);setWidth(progress,100*r.next/r.stations.length);
  setText($('modeLabel'),'TOUR');setText($('stageNum'),(r.index+1)+'/3');setText($('stageName'),r.def.name);
  setText($('hearts'),'♥ '.repeat(p.hearts)+'♡ '.repeat(3-p.hearts));setText($('count'),r.next+' / '+r.stations.length);setText($('ingredientName'),'Lieferungen');
  const src='assets/'+r.def.icon+'.png';if($('ingredientIcon').getAttribute('src')!==src)$('ingredientIcon').src=src;
  setText($('scoreLabel'),'RESTZEIT');setText($('points'),DR.format(DR.remain(r)));setHidden($('tokenHud'),true);setHidden($('bossbar'),true);
  $('pFeather').classList.toggle('active',p.powers.feather);$('pShield').classList.toggle('active',p.powers.shield);$('pStar').classList.toggle('active',p.powers.star);
  $('game').classList.remove('boss-active');
  setHidden(objective,mode!=='play'||!t);
  if(t&&!objective.hidden){const dx=t.x-p.x-p.w/2,above=t.support.y<p.y+p.h-50;setText(objective,(Math.abs(dx)<88?above?'↑':'◆':dx<0?'←':'→')+' '+t.label+(above?' · oben':''));}
  if(mode==='play'&&(r.hold>0||game.clock>messageUntil))setText($('mission'),DR.instruction(r));
  lastHUD='';return null;
 }
 setWidth(progress,(game.world.final?((b?.max-b?.hp)/b?.max):(amount/total))*100||0);
 if(objective){const targetX=target?.type==='sort'&&target.available?sortBinX(target,target.queue[target.progress]):target?.x??game.world.gate,dx=targetX-p.x,vertical=target&&target.y+80<p.y;
  setHidden(objective,mode!=='play'||!!(b?.active&&!b?.done)||!!(training&&!target));
  if(!objective.hidden){const label=target?(target.key==='station'?(target.type==='sort'&&target.available?NAMES[target.bins[target.queue[target.progress]]]:target.title):target.harvest?'Zwetschge pflücken':NAMES[target.key]):(game.world.final?'Ofenwächter':'Goldener Ofen');const text=(Math.abs(dx)<88?vertical?'↑':'◆':dx<0?'←':'→')+' '+label+(vertical?' · oben':'');setText(objective,text);}}
 const key=[portrait,training?training.index+1:0,!!masterRun,masterRun?Math.floor(game.clock):0,game.stage,p.hearts,amount,tokens,game.score,game.mode,b?.hp,b?.phase,p.powers.feather,p.powers.shield,p.powers.star].join('/');
 if(lastHUD!==key){
  lastHUD=key;$('modeLabel').textContent=training?'ÜBUNG':'WELT';$('stageNum').textContent=training?(training.index+1)+'/4':(game.stage+1)+'/'+LEVELS.length;$('stageName').textContent=(portrait||game.world.name.length>26)?game.world.name.replace(/^(Éclairs|Schoko|Brioche|Quetschentaart) – /,''):game.world.name;$('stageName').title=game.world.name;$('hearts').textContent='♥ '.repeat(p.hearts)+'♡ '.repeat(3-p.hearts);$('count').textContent=training&&training.index===1?(training.stunned?'✓':'0 / 1'):game.world.final?'✓':amount+' / '+total;
  const next=game.world.target.find(([k,n])=>game.gathered[k]<n)?.[0]??game.world.target[0]?.[0]??'flour';$('ingredientName').textContent=training&&training.index===1?'Mehl-Treffer':game.world.final?'Zutaten gesichert':game.world.target.length>1?'Backzutaten':NAMES[next];$('ingredientIcon').src='assets/'+next+'.png';$('scoreLabel').textContent=training?'BACKSCHULE':masterRun?'MEISTERZEIT':'PUNKTE';$('points').textContent=training?(training.finished?'✓':'ÜBEN'):masterRun?MR.format(game.clock):String(game.score).padStart(6,'0');$('tokenHud').hidden=game.world.final||!!training;$('tokenHud').textContent='✦ '+tokens+'/'+game.tokenTotal;
  $('pFeather').classList.toggle('active',p.powers.feather);$('pShield').classList.toggle('active',p.powers.shield);$('pStar').classList.toggle('active',p.powers.star);
 }
 const bossCue=b?(b.attackKind==='glaze'&&b.hp<=5?'2 GLASURWALZEN · MEHL / SPRUNG':b.attackKind==='fruitDrop'&&b.hp<=6?'2 ZWETSCHGEN · ZUR FREIEN SEITE':BOSS_LABELS[b.attackKind]):'';const bossbar=$('bossbar'),active=!!(b&&b.active&&!b.done);setHidden(bossbar,!active);const root=$('game');if(root.classList.contains('boss-active')!==active)root.classList.toggle('boss-active',active);
 if(b){setWidth($('bossfill'),b.hp/b.max*100);setText($('bosslabel'),b.phase==='warning'?'⚠ '+(bossCue||'WARNUNG'):b.phase==='attack'?(bossCue||'AUSWEICHEN!'):b.open?'OFFEN · ANGRIFF! '+(b.openCap-b.openHits)+' TREFFER':b.phase==='open'?'ABWEHR · WARTE AUF LICHT':'WÄCHTER · WARTE AUF LICHT');}
 if(mode==='play'&&game.clock>messageUntil)setText($('mission'),training?SC.instruction(training):b?(b.done?'Geschafft! Zur goldenen Backofen-Tür.':b.active?(b.phase==='warning'||b.phase==='attack'?bossCue:b.open?'Jetzt ANGRIFF drücken (X)!':'Warte auf die goldene Öffnung.'): 'Sammle Fähigkeiten und laufe zum Endgegner.'):game.ready?'Alle Zutaten da! Zum goldenen Ofen!':amount===total&&game.world.stations?'Alle Zutaten da! Backstation abschließen.':'Sammle '+(total-amount===1?'1 weitere Zutat':(total-amount)+' weitere Zutaten')+'.');
 return target;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function sprite(k,x,y,h,opts={}){
 if(!ready(k))return;const im=art[k],w=opts.w??h*im.naturalWidth/im.naturalHeight;
 ctx.save();ctx.translate(x,y);if(opts.flip)ctx.scale(-1,1);if(opts.alpha!==undefined)ctx.globalAlpha=opts.alpha;if(opts.filter)ctx.filter=opts.filter;
 ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
}
function shadow(x,y,w=90,a=.27){ctx.save();ctx.fillStyle='rgba(20,33,19,'+a+')';ctx.beginPath();ctx.ellipse(x,y,w*.55,Math.max(4,w*.11),0,0,Math.PI*2);ctx.fill();ctx.restore()}
// Late chapters travel through distinct districts without changing any physics.
function backdropDistricts(stage,w){const old=({morning:'village',sunny:'farm',river:'mill',castle:'castle',golden:'bakery',final:'bakery',chocolate:'chocolate-market',kettle:'eclair-kettle',mix:'eclair-mix',salon:'eclair-salon',orchard:'quetsch-orchard',market:'quetsch-market','tart-kitchen':'quetsch-kitchen','tart-arena':'quetsch-arena','cinnamon-market':'cinnamon-market','cinnamon-dough':'cinnamon-dough','cinnamon-bake':'cinnamon-bake','cinnamon-arena':'cinnamon-arena'})[w.theme]||'village';if(stage===13)return [[0,'chocolate-arena']];if(stage===17)return [[0,'eclair-arena']];if(stage===22)return [[0,'cinnamon-market'],[.56,'cinnamon-dough']];if(stage===23)return [[0,'cinnamon-dough'],[.53,'cinnamon-bake']];if(stage===24)return [[0,'cinnamon-bake'],[.70,'cinnamon-arena']];
 const early=earlyDistricts[stage],districts=early?[[0,old],[early.at,early.bg]]:stage===7?[[0,'brioche-hills'],[.60,'castle']]:stage===8?[[0,'brioche-market'],[.48,'butter-lane'],[.73,'brioche-market']]:stage===10?[[0,'mill-waterwheel'],[.30,'mill-interior'],[.58,'mill-waterwheel']]:stage===11?[[0,'butter-lane'],[.47,'farm'],[.72,'butter-lane']]:stage===12?[[0,'chocolate-market'],[.45,'castle'],[.73,'chocolate-market']]:stage===14?[[0,'eclair-kettle'],[.50,'eclair-oven-room']]:stage===15?[[0,'eclair-mix'],[.47,'eclair-piping-room']]:stage===16?[[0,'eclair-salon'],[.43,'eclair-glaze-room']]:null;const base=districts||[[0,old]];if(w.lateExtension){const original=w.lateExtension.oldLength,second=w.lateExtension.banks[1].gap[0];return [...base.map(([at,k])=>[at*original/w.length,k]),[original/w.length,'late-bakery-yard'],[second/w.length,'late-oven-hall']];}return base;
}
function backdropChoice(stage,x,w){const districts=backdropDistricts(stage,w);
 const progress=clamp(x/w.length,0,1),fade=420/w.length;let i=0;while(i+1<districts.length&&progress>=districts[i+1][0])i++;if(i>0&&progress<districts[i][0]+fade){const u=clamp((progress-districts[i][0])/fade,0,1);return[districts[i-1][1],districts[i][1],u*u*(3-2*u)];}return[districts[i][1],null,0];
}
function paintBackdrop(k,alpha=1){k=ready(k)?k:'village';if(!ready(k))return;
 const im=art[k];if(earlyBG.has(k)||game.stage>=10||game.stage===7||game.stage===8){const height=Math.max(H,W*1.24*im.naturalHeight/im.naturalWidth),width=height*im.naturalWidth/im.naturalHeight,u=clamp(game.camera/Math.max(1,game.world.length-W),0,1);ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(im,-(width-W)*u,-Math.max(0,(height-H)*.30),width,height);ctx.restore();return;}const height=Math.max(H,W*im.naturalHeight/im.naturalWidth),width=height*im.naturalWidth/im.naturalHeight,shift=(game.camera*.12)%(width*2),idx=Math.floor(shift/width),dx=shift%width;
 ctx.save();ctx.globalAlpha=alpha;for(let j=0;j<3;j++){ctx.save();const x=j*width-dx;if(x+width<=0||x>=W){ctx.restore();continue;}ctx.translate(x,0);if((idx+j)%2===1){ctx.translate(width,0);ctx.scale(-1,1)}ctx.drawImage(im,0,-Math.max(0,(height-H)*.24),width,height);ctx.restore()}ctx.restore();
}
function background(){
 loadChapterArt(game.stage,game.world); // Also covers Backschule, Meisterlauf, delivery and menu world swaps.
 const [a,b,u]=backdropChoice(game.stage,game.player.x,game.world);ctx.fillStyle=game.stage===13?'#96764b':'#73b3df';ctx.fillRect(0,0,W,H);paintBackdrop(a);if(b&&ready(b))paintBackdrop(b,u);
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(9,46,74,.12)');g.addColorStop(.40,'rgba(16,54,39,0)');g.addColorStop(1,'rgba(5,32,28,.25)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(game.stage===4){ctx.fillStyle='rgba(255,173,77,.10)';ctx.fillRect(0,0,W,H)}
}
function viewBottom(){return H-worldOffset+game.cameraY;}
function water(gap,camera){
 const [a,b]=gap,x=a-camera,ww=b-a,y=GROUND+12,depth=Math.max(155,viewBottom()-y+35);if(b-camera<0||x>W||y>=viewBottom())return;
 ctx.save();ctx.beginPath();ctx.rect(x,y,ww,depth);ctx.clip();
 const base=ctx.createLinearGradient(0,y,0,y+depth);base.addColorStop(0,'#83cfc6');base.addColorStop(.18,'#338f85');base.addColorStop(.58,'#24696d');base.addColorStop(1,'#153f56');ctx.fillStyle=base;ctx.fillRect(x,y,ww,depth);
 // The original painted texture moves continuously in world space. Alternate
 // mirrored tiles meet on identical edges, including through camera motion.
 if(ready('river-surface')){
  const im=art['river-surface'],tw=490,th=tw*im.naturalHeight/im.naturalWidth,flow=a*.37+game.clock*12,first=Math.floor(flow/tw),offset=flow-first*tw;
  ctx.globalAlpha=.93;
  for(let col=0;col*tw-offset<ww;col++)for(let row=0;row*th<depth;row++){
   ctx.save();ctx.translate(x+col*tw-offset,y+row*th);if((first+col)%2){ctx.translate(tw,0);ctx.scale(-1,1);}if(row%2){ctx.translate(0,th);ctx.scale(1,-1);}ctx.drawImage(im,0,0,tw+.3,th+.3);ctx.restore();
  }
  ctx.globalAlpha=1;
 }
 // Deepen the river under the surface. Shadows at the real edges tie the
 // water into grass and stone rather than appearing as a blue screen panel.
 const shade=ctx.createLinearGradient(0,y,0,y+depth);shade.addColorStop(0,'rgba(240,255,220,.13)');shade.addColorStop(.20,'rgba(4,44,44,0)');shade.addColorStop(.7,'rgba(5,35,48,.25)');shade.addColorStop(1,'rgba(4,27,42,.61)');ctx.fillStyle=shade;ctx.fillRect(x,y,ww,depth);
 const banks=ctx.createLinearGradient(x,y,x+ww,y);banks.addColorStop(0,'rgba(19,43,33,.58)');banks.addColorStop(.075,'rgba(19,43,33,.22)');banks.addColorStop(.18,'rgba(19,43,33,0)');banks.addColorStop(.82,'rgba(19,43,33,0)');banks.addColorStop(.925,'rgba(19,43,33,.22)');banks.addColorStop(1,'rgba(19,43,33,.58)');ctx.fillStyle=banks;ctx.fillRect(x,y,ww,depth);
 // A few restrained luminous ripples give movement without dozens of path
 // strokes per gap per frame. Lower highlights fade naturally with depth.
 for(let i=0;i<7;i++){const t=game.clock*(i%2?.63:1.04)+i*2.7,yy=y+8+(i*i*13)%Math.max(62,Math.min(depth-8,231)),xx=x+((a*.13+i*71+game.clock*(8+i%3*3))%(ww+70))-35,len=Math.min(ww*.36,26+i%3*15),alpha=(.08+.14*(.5+.5*Math.sin(t)))*(1-Math.min(.7,(yy-y)/depth));ctx.strokeStyle='rgba(233,255,216,'+alpha+')';ctx.lineWidth=i<2?2:1.3;ctx.beginPath();ctx.moveTo(xx,yy);ctx.bezierCurveTo(xx+len*.28,yy-3.2,xx+len*.66,yy+2.6,xx+len,yy-.7);ctx.stroke();}
 // Short, broken contact-foam lines follow the actual upper banks and stream
 // edges. All detail is clipped to the water's physical width, not the platform.
 for(const side of [0,1]){const xx=side?x+ww:x,dir=side?-1:1;ctx.strokeStyle='rgba(219,248,213,.38)';ctx.lineWidth=1.5;for(let i=0;i<5;i++){const yy=y+9+i*19+Math.sin(game.clock+i*1.7)*2;ctx.beginPath();ctx.moveTo(xx+dir*2,yy);ctx.quadraticCurveTo(xx+dir*(6+i%3*3),yy+2,xx+dir*(14+i%2*4),yy+1);ctx.stroke();}}
 ctx.strokeStyle='rgba(225,252,205,.36)';ctx.lineWidth=1.25;ctx.beginPath();for(let i=0;i<=ww;i+=8){const yy=y+2+Math.sin(i*.046+game.clock)*1.6;i?ctx.lineTo(x+i,yy):ctx.moveTo(x,yy);}ctx.stroke();ctx.restore();
}
function ferry(f,cam){
 const x=f.x-cam,y=f.y;
 if(x+f.w<-60||x>W+60)return;
 ctx.save();
 // Gold-trimmed wooden deck, softly moving water reflection and wake.
 const stream=game.world.gaps.find(g=>f.x+f.w>g[0]&&f.x<g[1]);if(stream){ctx.save();ctx.beginPath();ctx.rect(stream[0]-cam,GROUND+12,stream[1]-stream[0],Math.max(155,viewBottom()-GROUND+25));ctx.clip();const wakeY=Math.max(GROUND+15,y+f.h+9);ctx.strokeStyle='rgba(214,246,209,.36)';for(let i=0;i<4;i++){const u=(game.clock*1.2+i*.23)%1;ctx.globalAlpha=(1-u)*.74;ctx.lineWidth=1.2+u*.8;ctx.beginPath();ctx.ellipse(x+f.w/2,wakeY+u*26,f.w*(.47+u*.33),2.7+u*2.2,0,0,Math.PI*2);ctx.stroke();}ctx.restore();}
 if(ready('ferry')){ctx.drawImage(art.ferry,x-2,y-2,f.w+4,f.h+4)}else{ctx.fillStyle='#ab7046';ctx.fillRect(x,y,f.w,f.h);ctx.fillStyle='#e3b56c';ctx.fillRect(x,y,f.w,5)}
 ctx.fillStyle='rgba(255,229,153,.75)';ctx.fillRect(x+6,y-2,f.w-12,2);
 const near=Math.abs(game.player.x+32-f.x-f.w/2)<185;
 if(near){ctx.textAlign='center';ctx.font='800 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#214539';ctx.fillStyle='#fff0c0';ctx.strokeText(f.used?'✓ BACKKORB':'↔ BACKKORB-FÄHRE',x+f.w/2,y-14);ctx.fillText(f.used?'✓ BACKKORB':'↔ BACKKORB-FÄHRE',x+f.w/2,y-14);}
 ctx.restore();
}
function drawPressureLift(l,cam){
 const x=l.x-cam,y=l.y,cx=x+l.w/2;if(x+l.w<-80||x>W+80)return;const top=l.high,bottom=l.low,progress=pressureProgress(l),active=l.pressureState==='raising',atTop=progress>=.99;
 ctx.save();ctx.lineCap='round';
 // Fixed decorative brass guide rails behind the collision-matched deck.
 const rails=[x-13,x+l.w+13];for(const rx of rails){
  ctx.strokeStyle='#352b26';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(rx,GROUND);ctx.lineTo(rx,top-5);ctx.stroke();ctx.strokeStyle='#bc8a50';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#f8c989';ctx.lineWidth=1.5;ctx.stroke();
  for(let yy=top+25;yy<bottom+20;yy+=69){ctx.fillStyle='#59422c';ctx.fillRect(rx-6,yy,12,8);ctx.fillStyle='#d5a25e';ctx.fillRect(rx-4,yy+1,8,2);}
 }
 // Piston follows physical movement and the visible high / low ends.
 ctx.strokeStyle='#302b27';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(cx,GROUND);ctx.lineTo(cx,bottom-5);ctx.stroke();ctx.strokeStyle='#9a693c';ctx.lineWidth=11;ctx.stroke();
 ctx.strokeStyle='#cfae79';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(cx,bottom);ctx.lineTo(cx,y+18);ctx.stroke();ctx.strokeStyle='#f6d69d';ctx.lineWidth=2;ctx.stroke();
 const barX=x+l.w+24,barY=top+4,barH=Math.max(52,bottom-top-8);ctx.fillStyle='#293835e8';ctx.fillRect(barX-4,barY-4,13,barH+8);ctx.fillStyle='#644b2d';ctx.fillRect(barX,barY,5,barH);ctx.fillStyle=atTop?'#98eb80':'#eebb58';ctx.fillRect(barX,barY+barH*(1-progress),5,barH*progress);
 for(const yy of [top,bottom]){ctx.fillStyle=yy===top&&atTop?'#b8f785':yy===bottom&&progress<.01?'#eeca82':'#795c40';ctx.beginPath();ctx.arc(x-13,yy,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#382a22';ctx.lineWidth=1;ctx.stroke();}
 ctx.fillStyle='#49382c';ctx.fillRect(cx-26,GROUND-13,52,13);ctx.fillStyle='#d1a063';ctx.fillRect(cx-26,GROUND-13,52,3);
 shadow(cx,y+l.h,l.w,.24);if(active){ctx.save();ctx.shadowColor='#efba56';ctx.shadowBlur=11;ctx.strokeStyle='#ffd385';ctx.lineWidth=2;ctx.strokeRect(x+4,y-2,l.w-8,3);ctx.restore();}
 if(ready('pressure-lift'))ctx.drawImage(art['pressure-lift'],x-2,y-2,l.w+4,l.h+5);else{ctx.fillStyle='#a8693b';ctx.fillRect(x,y,l.w,l.h);}
 ctx.fillStyle=atTop?'#b9f4a1':'#ffe0a2';ctx.fillRect(x+4,y-1,l.w-8,2);
 if(Math.abs(game.player.x+32-cx)<285){ctx.fillStyle='#fff0c8';ctx.strokeStyle='#403424';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 15px system-ui';let label=atTop?'▲ OBEN · SPRINGEN':active?'↑ KUPFERAUFZUG':l.pressureState==='lowering'?'↓ KUPFERAUFZUG':'✦ HALTEN = HEBEN';ctx.strokeText(label,cx,y-15);ctx.fillText(label,cx,y-15);}
 ctx.restore();
}
function drawLift(l,cam){if(l.pressureLift){drawPressureLift(l,cam);return;}
 const x=l.x-cam,y=l.y;if(x+l.w<-80||x>W+80)return;const cx=x+l.w/2,ringY=l.high-42;
 ctx.save();ctx.lineCap='round';
 // Warm wooden hoist, brass pulley and taut twin ropes, rendered from the actual deck pose.
 ctx.strokeStyle='#5e3820';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-15,GROUND+3);ctx.lineTo(x-15,ringY-11);ctx.lineTo(x+l.w+15,ringY-11);ctx.lineTo(x+l.w+15,GROUND+3);ctx.stroke();
 ctx.strokeStyle='#c88a50';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#be8244';ctx.strokeStyle='#614224';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,ringY-10,15,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffdc87';ctx.beginPath();ctx.arc(cx,ringY-10,5,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#6b4c2b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-9,ringY);ctx.lineTo(x+10,y);ctx.moveTo(cx+9,ringY);ctx.lineTo(x+l.w-10,y);ctx.stroke();
 ctx.strokeStyle='#f6d69d';ctx.lineWidth=1;ctx.stroke();
 shadow(cx,y+31,l.w,.24);if(ready('ferry'))ctx.drawImage(art.ferry,x-2,y-2,l.w+4,l.h+4);else{ctx.fillStyle='#ae7040';ctx.fillRect(x,y,l.w,l.h);}
 ctx.fillStyle='#ffe1a0';ctx.fillRect(x+4,y-2,l.w-8,3);
 if(Math.abs(game.player.x+32-l.x-l.w/2)<285){ctx.fillStyle='#fff0c8';ctx.strokeStyle='#3c3a23';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 15px system-ui';let label=l.used?'✓ AUFZUG':(y>=l.low-8?'AUFZUG ↑':y<=l.high+8?'AUFZUG ↓':'↕ AUFZUG');ctx.strokeText(label,cx,y-15);ctx.fillText(label,cx,y-15);}
 ctx.restore();
}
function drawConveyor(c,cam){
 const x=c.x-cam,y=c.y;if(x+c.w<0||x>W)return;ctx.save();ctx.fillStyle='#694a2d';ctx.fillRect(x,y-5,c.w,18);ctx.fillStyle='#bf8544';ctx.fillRect(x+2,y-6,c.w-4,9);
 ctx.beginPath();ctx.rect(x+2,y-5,c.w-4,10);ctx.clip();ctx.strokeStyle='#ffe09c';ctx.lineWidth=2.2;
 const ph=((game.clock*c.speed)%26+26)%26;for(let i=-1;i<=Math.ceil(c.w/26);i++){let xx=x+i*26+ph;ctx.beginPath();ctx.moveTo(xx-5,y-4);ctx.lineTo(xx+4,y);ctx.lineTo(xx-5,y+4);if(c.speed<0){ctx.strokeStyle='#ffeead';ctx.beginPath();ctx.moveTo(xx+5,y-4);ctx.lineTo(xx-4,y);ctx.lineTo(xx+5,y+4);}ctx.stroke();}
 ctx.restore();
 if(Math.abs(game.player.x+32-c.x-c.w*.5)<285){ctx.save();ctx.fillStyle='#fff0c8';ctx.strokeStyle='#3d3b27';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 15px system-ui';const label=(c.speed<0?'←':'→')+' FÖRDERBAND';ctx.strokeText(label,x+c.w/2,y-18);ctx.fillText(label,x+c.w/2,y-18);ctx.restore();}
}
function indoorTerrain(p,cam){
 const x=p.x-cam;if(x+p.w<0||x>W)return;const h=p.type==='ground'?155:p.h,depth=p.type==='ground'?Math.max(155,H-worldOffset-p.y+250):h,y=p.y;ctx.save();ctx.beginPath();ctx.rect(x,y,p.w,depth);ctx.clip();
 const g=ctx.createLinearGradient(0,y,0,y+Math.max(54,h));g.addColorStop(0,'#e6c19a');g.addColorStop(.12,'#ba8a55');g.addColorStop(.55,'#735140');g.addColorStop(1,'#42362c');ctx.fillStyle=g;ctx.fillRect(x,y,p.w,depth);
 if(ready('arena-paving')){const im=art['arena-paving'],tw=240,offset=Math.max(0,Math.floor((-x)/tw));ctx.globalAlpha=.91;for(let i=offset;i*tw<p.w&&x+i*tw<W;i++)ctx.drawImage(im,x+i*tw,y,tw,Math.max(48,h));ctx.globalAlpha=1;}
 if(p.type==='ground'){ctx.fillStyle='#3f3028';ctx.fillRect(x,y+h-5,p.w,depth-h+5);if(ready('stone-depth'))for(let j=0;j<3&&y+h-5+j*100<viewBottom()+1;j++)for(let xx=Math.max(x,x+Math.floor((-x)/150)*150);xx<x+p.w&&xx<W;xx+=150)ctx.drawImage(art['stone-depth'],xx,y+h-5+j*100,150,100);}
 ctx.fillStyle='#f0d7b4';ctx.fillRect(x,y,p.w,4);ctx.fillStyle='#5b3826';ctx.fillRect(x,y+8,p.w,3);ctx.restore();
}
function terrain(p,cam){
 // A new indoor district begins at an actual river-bank boundary, never in the
 // middle of a collision platform. Only the surface rendering changes.
 const early=earlyDistricts[game.stage],firstIndoor=early&&game.world.floor.find(f=>f.x>=game.world.length*early.at);if(early&&firstIndoor&&p.type==='ground'&&p.x>=firstIndoor.x){indoorTerrain(p,cam);return;}
 const late=game.world.lateExtension,lateYard=late&&p.x>=late.banks[0].x&&p.x<late.banks[0].x+late.banks[0].w;
 if(!lateYard&&((game.stage>=14&&game.stage<=17||game.stage>=19)||game.stage===13||game.stage===8&&(game.player.x/game.world.length<.48||game.player.x/game.world.length>=.73)||game.stage===10&&game.player.x/game.world.length>=.318&&game.player.x/game.world.length<.598)){indoorTerrain(p,cam);return;}
 const x=p.x-cam;if(x+p.w<0||x>W)return;
 if(game.stage===18&&p.type==='platform'&&ready('branch-deck')){ctx.drawImage(art['branch-deck'],x-1,p.y-7,p.w+2,p.h+10);return;}
 const h=p.type==='ground'?155:p.type==='platform'?p.h+11:80;
 ctx.save();ctx.beginPath();ctx.rect(x,p.y-11,p.w,h+20);ctx.clip();
 if(ready('ground')){const im=art.ground,tw=h*im.naturalWidth/im.naturalHeight;if(p.type==='platform'){ctx.drawImage(im,x,p.y-11,p.w,h); }else{ctx.fillStyle='#594230';ctx.fillRect(x,p.y+22,p.w,h-12);ctx.fillStyle='#547c2b';ctx.fillRect(x,p.y+2,p.w,24);const step=tw-29,origin=x-11;for(let i=visibleTileStart(origin,tw,step);;i++){const j=-11+i*step;if(j>=p.w||x+j>=W)break;ctx.drawImage(im,x+j,p.y-13,tw,h)}}}
 else{ctx.fillStyle='#6b5140';ctx.fillRect(x,p.y,p.w,h);ctx.fillStyle='#599639';ctx.fillRect(x,p.y-5,p.w,17)}ctx.restore();
 if(p.type==='ground'&&h<H-p.y+12){
  const depth=H-p.y-h+34;ctx.save();ctx.beginPath();ctx.rect(x,p.y+h-14,p.w,depth);ctx.clip();
  ctx.fillStyle='#44362a';ctx.fillRect(x,p.y+h-14,p.w,depth);
  if(ready('stone-depth')){const im=art['stone-depth'];for(let yy=p.y+h-18,row=0;yy<Math.min(H+25,viewBottom()+1);yy+=100,row++){const origin=x-150+(row%2)*75;for(let i=visibleTileStart(origin,150,150);;i++){const xx=origin+i*150;if(xx>=x+p.w||xx>=W)break;ctx.drawImage(im,xx,yy,150,100)}}}
  const deep=ctx.createLinearGradient(0,p.y+h-20,0,p.y+h+250);deep.addColorStop(0,'rgba(24,33,23,0.12)');deep.addColorStop(1,'rgba(20,25,20,0.56)');ctx.fillStyle=deep;ctx.fillRect(x,p.y+h-18,p.w,depth);ctx.restore()
 }
}
function signs(cam){
 const district=training?'BACKSCHULE':game.stage===14?'BRANDTEIGKÜCHE':game.stage===15?'KNETWERK':game.stage===16?'VANILLECREME':game.stage===17?'ÉCLAIRHALLE':game.stage===18?'OBSTGARTEN':game.stage===19?'SORTIERHOF':game.stage===20?'TARTEKÜCHE':game.stage===21?'QUETSCHENHALLE':game.stage===22?'GEWÜRZMARKT':game.stage===23?'TEIGGALERIE':game.stage===24?'SPIRALBACKSTUBE':game.stage===25?'ZIMTWIRBELHALLE':game.stage===7?'HÖHENWEG':game.stage===8?'MORGENMARKT':game.stage===10?'TEIGMÜHLE':game.stage===11?'BUTTERGASSE':game.stage===12?'KAKAOMARKT':game.stage===13?'SCHOKOHALLE':'BECKERICH';const list=[{x:230,text:district,sub:game.world.final?'OFENFINALE':'ZUTATEN SAMMELN'},{x:game.world.length-(earlyDistricts[game.stage]?210:670),text:'ZUM OFEN',sub:game.world.final?'ENDGEGNER':'NÄCHSTE WELT'}];
 const early=earlyDistricts[game.stage],second=early?[early.at,early.sign]:game.stage===14?[.50,'OFENRAUM']:game.stage===15?[.47,'SPRITZATELIER']:game.stage===16?[.43,'GLASURRAUM']:null;if(second){const w=game.world,at=w.length*second[0],bank=w.floor.find(q=>q.x+q.w-145>at&&q.w>320);if(bank)list.push({x:Math.min(bank.x+bank.w-145,Math.max(bank.x+145,at)),text:second[1],sub:early?'GOLDÄHREN-WEG':'KONDITOREI'});}
 for(const p of list){let x=p.x-cam;if(x<-100||x>W+100)continue;sprite('sign',x,GROUND-5,110);ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#57320e';ctx.font='900 11px system-ui';ctx.fillText(p.text,x,GROUND-86);ctx.font='bold 8px system-ui';ctx.fillText(p.sub,x,GROUND-69);ctx.restore()}
}
function landmarks(cam){
 const check=game.world.checkpoints;
 for(const c of check){const x=c.x+c.w/2-cam;if(x<-95||x>W+95)continue;
   if(c.active){ctx.save();let glow=ctx.createRadialGradient(x,GROUND-88,3,x,GROUND-88,63);glow.addColorStop(0,'#ffe6a3bd');glow.addColorStop(1,'#ffd55b00');ctx.fillStyle=glow;ctx.fillRect(x-68,GROUND-155,136,135);ctx.restore();}
   sprite(ready('checkpoint')?'checkpoint':'sign',x,GROUND+3,110,{alpha:c.active?1:.86});
   ctx.textAlign='center';ctx.font='800 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#274537';ctx.fillStyle=c.active?'#ffe9a8':'#e3f2d3';
   const label=masterRun||deliveryRun?(c.active?'✓ WEGMARKE':'WEGMARKE'):(c.active?'✓ GESPEICHERT':'SPEICHERPUNKT');ctx.strokeText(label,x,GROUND-109);ctx.fillText(label,x,GROUND-109);
   if(!ready('checkpoint')){ctx.font='900 16px system-ui';ctx.fillStyle='#743e18';ctx.fillText(c.active?'✓':'★',x,GROUND-65);}
 }
}
function decoration(cam){
 const early=earlyDistricts[game.stage];if(early&&game.player.x/game.world.length>=early.at+210/game.world.length)return;
 if((game.stage>=14&&game.stage<=17||game.stage>=19)||game.stage===13||game.stage===8&&(game.player.x/game.world.length<.48||game.player.x/game.world.length>=.73)||game.stage===10&&game.player.x/game.world.length>=.318&&game.player.x/game.world.length<.598)return;
 for(const p of game.world.floor){if(p.x+p.w<cam-80||p.x>cam+W+80)continue;const start=p.x+125,i0=Math.max(0,Math.ceil((cam-80-start)/205));for(let i=i0;;i++){const x=start+i*205;if(x>=p.x+p.w-45||x>cam+W+80)break;sprite('flowers',x-cam,GROUND+1,36+(x%3)*3)}}
 // Flowers and signs are scenery; all wooden crates are now physical objects.
}
function wheatToken(t,cam){
 const x=t.x+t.w/2-cam,y=t.y+t.h/2+Math.sin(game.clock*3+t.id)*5;
 if(x<-60||x>W+60)return;
 ctx.save();ctx.translate(x,y);let g=ctx.createRadialGradient(-6,-9,2,0,0,24);g.addColorStop(0,'#fff7b2');g.addColorStop(.55,'#edc05c');g.addColorStop(1,'#975222');
 ctx.shadowColor='#ffd15a';ctx.shadowBlur=14;ctx.fillStyle=g;ctx.strokeStyle='#ffe0a0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,18,21,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 ctx.strokeStyle='#94501f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,13);ctx.lineTo(0,-12);ctx.stroke();ctx.fillStyle='#fff0a4';ctx.strokeStyle='#a56a24';ctx.lineWidth=1.2;
 for(let k=0;k<4;k++){const yy=-8+k*5;for(const dx of [-1,1]){ctx.beginPath();ctx.ellipse(dx*4.5,yy,2.8,5.1,dx*.80,0,Math.PI*2);ctx.fill();ctx.stroke()}}
 ctx.restore();
}
// A grounded brass flour-lock. Its slats display exactly the remaining collision
// height. The small side mechanism and green state remain visible after opening.
function drawWind(v,cam){
 const x=v.x-cam;if(x+v.w<-70||x>W+70)return;const cx=x+v.w/2,y=v.y,dir=Math.sign(v.speed),warn=v.flight==='warning',gust=v.flight==='gust';ctx.save();
 // Transparent exact upper-air footprint. Yellow warns; pale turquoise arrows
 // are the active wind. No opaque panel over an ingredient or character.
 if(warn||gust){ctx.fillStyle=warn?'#f8d96b20':'#d7faff20';ctx.fillRect(x,y,v.w,v.h);ctx.strokeStyle=warn?'#f9d56e':'#c6f7ee';ctx.lineWidth=2;ctx.setLineDash([9,8]);ctx.strokeRect(x,y,v.w,v.h);ctx.setLineDash([]);
 for(let i=0;i<8;i++){const u=(game.clock*(gust?1.7:.6)+i*.173)%1,xx=x+(dir>0?u:1-u)*v.w,yy=y+24+(i*39)%(v.h-44);ctx.strokeStyle=gust?'#e7fff0b0':'#ffdd7970';ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(xx-dir*24,yy);ctx.quadraticCurveTo(xx-dir*12,yy-5,xx,yy);ctx.lineTo(xx-dir*8,yy-5);ctx.moveTo(xx,yy);ctx.lineTo(xx-dir*8,yy+5);ctx.stroke();}}
 ctx.textAlign='center';ctx.font='900 15px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#323b2b';ctx.fillStyle=warn?'#ffe87e':gust?'#e3fff7':'#f3edc6';const label=(dir>0?'→':'←')+' '+(warn?'WIND KOMMT':gust?'WIND AKTIV':'MÜHLENWIND');ctx.strokeText(label,cx,y-12);ctx.fillText(label,cx,y-12);ctx.restore();
}
function drawCrumb(q,cam){
 const x=q.x-cam;if(x+q.w<-60||x>W+60)return;
 const r=(game.world.crumbRoutes||[]).find(r=>r.id===q.routeId),warn=q.state==='cracking',down=q.state==='down',left=Math.max(0,q.until-game.clock);
 ctx.save();const cx=x+q.w/2,yy=q.y;
 if(down){ctx.strokeStyle='#ffd38b99';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.strokeRect(x,yy,q.w,q.h);ctx.setLineDash([]);}
 else{
  // Image top and width match the collision surface. Shaking is only color
  // and cracks, never moving the visible platform away from its actual hitbox.
  shadow(cx,yy+q.h,q.w,.18);
  if(ready('wafer-step'))ctx.drawImage(art['wafer-step'],x,yy,q.w,q.h);else{ctx.fillStyle='#d5a35b';ctx.fillRect(x,yy,q.w,q.h);}
  if(warn){ctx.fillStyle='#ffb63835';ctx.fillRect(x,yy,q.w,q.h);ctx.strokeStyle='#653a21';ctx.lineWidth=2.3;ctx.beginPath();for(let i=0;i<5;i++){const xx=x+q.w*.25+i*q.w*.12;ctx.moveTo(xx,yy);ctx.lineTo(xx-4,yy+q.h*.46);ctx.lineTo(xx+3,yy+q.h*.62);ctx.lineTo(xx-5,yy+q.h);}ctx.stroke();
   for(let i=0;i<4;i++){ctx.fillStyle='#dba64e';let t=(game.clock*2.7+i*.23)%1;ctx.beginPath();ctx.arc(x+q.w*(.14+i*.23),yy+q.h+t*23,2,0,Math.PI*2);ctx.fill();}
  }
 }
 ctx.textAlign='center';ctx.font='900 16px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#4b2d1b';ctx.fillStyle=down?'#e7d0a6':warn?'#ffeb8a':'#ffe6b0';
 const label=down?'↻ '+Math.ceil(left)+'s':warn?'! '+Math.max(.1,left).toFixed(1)+'s':String(q.part+1);
 ctx.strokeText(label,cx,yy-9);ctx.fillText(label,cx,yy-9);
 if(q.part===0&&r&&!r.done){const label2=r.next>0?r.next+'/3 · '+Math.max(0,Math.ceil(r.deadline-game.clock))+'s':'KNUSPERPFAD →';ctx.font='900 14px system-ui';ctx.strokeText(label2,cx,yy-32);ctx.fillText(label2,cx,yy-32)}
 ctx.restore();
}
function drawCrumbMedal(r,cam){if(r.done)return;const m=r.reward,x=m.x+m.w/2-cam;if(x<-70||x>W+70)return;const y=m.y+m.h+Math.sin(game.clock*3+r.id)*3;ctx.save();ctx.shadowColor='#ffdb75';ctx.shadowBlur=r.next>=2?17:8;ctx.globalAlpha=r.next>=2?1:.72;sprite('pretzel-medal',x,y,57);ctx.restore();ctx.save();ctx.textAlign='center';ctx.font='900 14px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#4b2d1b';ctx.fillStyle='#ffeab0';ctx.strokeText('BONUS 200',x,y-64);ctx.fillText('BONUS 200',x,y-64);ctx.restore();}
function drawShutter(q,cam){
 const x=q.x-cam,y=GROUND-q.h,cx=x+q.w/2;if(x<-80||x>W+80)return;
 ctx.save();shadow(cx,GROUND-2,80,.26);
 // Inlaid threshold, wooden side brackets and brass reflection.
 ctx.fillStyle='#59412e';ctx.strokeStyle='#e7b66e';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(x-12,GROUND-8,q.w+24,10,4);ctx.fill();ctx.stroke();
 if(q.h>2){
  const g=ctx.createLinearGradient(x,0,x+q.w,0);
  g.addColorStop(0,'#74451f');g.addColorStop(.13,'#d59a50');g.addColorStop(.46,'#ffe0a2');g.addColorStop(.75,'#bf813b');g.addColorStop(1,'#67421e');
  ctx.fillStyle=g;ctx.strokeStyle='#67401d';ctx.lineWidth=3;
  ctx.beginPath();ctx.roundRect(x,y,q.w,q.h,5);ctx.fill();ctx.stroke();
  ctx.save();ctx.beginPath();ctx.roundRect(x+2,y+2,q.w-4,Math.max(1,q.h-4),3);ctx.clip();
  for(let yy=y+12;yy<GROUND;yy+=19){
   ctx.strokeStyle='#7c4c26';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+3,yy);ctx.lineTo(x+q.w-3,yy);ctx.stroke();
   ctx.strokeStyle='#ffde9a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+4,yy-3);ctx.lineTo(x+q.w-4,yy-3);ctx.stroke();
  }
  ctx.restore();
  if(!q.opened){
   // Bright flour target, not a separate hitbox; reachable by pulse from both sides.
   const cy=GROUND-66,pulse=.75+.2*Math.sin(game.clock*4);
   ctx.shadowBlur=15;ctx.shadowColor='#ffe07f';ctx.fillStyle='#ffe0a0';ctx.strokeStyle='#6b421e';ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(cx,cy,19,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
   ctx.strokeStyle='#7e5128';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy-5,6,Math.PI,0);ctx.lineTo(cx+6,cy+1);ctx.moveTo(cx-6,cy-5);ctx.lineTo(cx-6,cy+1);ctx.stroke();
   ctx.fillStyle='#8c581f';ctx.beginPath();ctx.roundRect(cx-9,cy-1,18,12,3);ctx.fill();
   ctx.globalAlpha=pulse;ctx.strokeStyle='#ffedaf';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,25,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  }
 }
 ctx.textAlign='center';ctx.font='900 15px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#4b2d1b';ctx.fillStyle=q.opened?'#c2ffb7':'#ffe99b';
 const label=q.opened?'✓ OFFEN':'✦ MEHL!';ctx.strokeText(label,cx,GROUND-Math.max(q.h,18)-16);ctx.fillText(label,cx,GROUND-Math.max(q.h,18)-16);ctx.restore();
}
function drawPuzzleLever(s,cam){
 const x=s.x-cam,y=s.y;if(x<-110||x>W+110)return;const active=s.index===puzzleRun.next,done=s.on;
 ctx.save();shadow(x,y,66,.23);if(active){ctx.shadowColor='#ffe28e';ctx.shadowBlur=18;}sprite('puzzle-lever',x,y,87,{w:66,flip:done,alpha:done?.92:1});ctx.shadowBlur=0;
 ctx.fillStyle=done?'#adf5b0':active?'#ffe9a7':'#ddd6bd';ctx.strokeStyle='#4b2c1a';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 16px system-ui';const label=(done?'✓ ':String(s.index+1)+' · ')+s.label.toUpperCase();ctx.strokeText(label,x,y-102);ctx.fillText(label,x,y-102);
 if(active){ctx.strokeStyle='#ffe98c';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-2,37,8,0,0,Math.PI*2);ctx.stroke();if(PU.nearby(puzzleRun)===s){ctx.fillStyle='#ffecac';ctx.strokeStyle='#533323';ctx.lineWidth=4;ctx.font='900 16px system-ui';ctx.strokeText('X / ANGRIFF',x,y-124);ctx.fillText('X / ANGRIFF',x,y-124);}}ctx.restore();
}
function drawPuzzleMechanism(m,cam){
 const x=m.x-cam,w=m.w;if(x+w<-100||x>W+100)return;
 ctx.save();if(m.kind==='gate'){
  const high=m.open?GROUND-230:Math.max(-100,m.y),bottom=GROUND;const edge=ctx.createLinearGradient(x,0,x+w,0);edge.addColorStop(0,'#493122');edge.addColorStop(.38,'#b8864d');edge.addColorStop(.62,'#e1ba7d');edge.addColorStop(1,'#674425');
  if(!m.open){ctx.fillStyle='#38281cc9';ctx.fillRect(x,high,w,bottom-high);for(let bx=x+9;bx<x+w-5;bx+=16){ctx.fillStyle=edge;ctx.fillRect(bx,high,8,bottom-high);}ctx.strokeStyle='#a47640';ctx.lineWidth=6;for(let yy=Math.max(high,GROUND-390);yy<GROUND;yy+=76){ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+w,yy);ctx.stroke();}}
  ctx.fillStyle=edge;ctx.fillRect(x-9,high,12,bottom-high);ctx.fillRect(x+w-3,high,12,bottom-high);if(m.open)ctx.fillRect(x-8,high,w+16,17);
  ctx.strokeStyle='#57391e';ctx.lineWidth=2;ctx.strokeRect(x-9,high,12,bottom-high);ctx.strokeRect(x+w-3,high,12,bottom-high);
  ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#422c1d';ctx.fillStyle=m.open?'#c5f8bb':'#ffc194';let lab=m.open?'✓ TOR OFFEN':'TOR VERRIEGELT';ctx.strokeText(lab,x+w/2,GROUND-160);ctx.fillText(lab,x+w/2,GROUND-160);
 }else if(m.kind==='bridge'&&!m.open){
  ctx.strokeStyle='#e3c285';ctx.lineWidth=4;ctx.setLineDash([6,7]);ctx.beginPath();ctx.moveTo(x+12,GROUND-8);ctx.lineTo(x+w-12,GROUND-8);ctx.stroke();ctx.setLineDash([]);ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#49321b';ctx.fillStyle='#ffe19b';ctx.strokeText('BRÜCKE EINGEZOGEN',x+w/2,GROUND-27);ctx.fillText('BRÜCKE EINGEZOGEN',x+w/2,GROUND-27);
 }else if(m.kind==='lift'&&!m.open){
  ctx.strokeStyle='#8c714a';ctx.lineWidth=6;ctx.setLineDash([12,8]);ctx.beginPath();ctx.moveTo(x-15,GROUND);ctx.lineTo(x-15,m.high-45);ctx.lineTo(x+w+15,m.high-45);ctx.lineTo(x+w+15,GROUND);ctx.stroke();ctx.setLineDash([]);ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#4c2b1c';ctx.fillStyle='#ffe29e';ctx.strokeText('AUFZUG AUS',x+w/2,GROUND-75);ctx.fillText('AUFZUG AUS',x+w/2,GROUND-75);
 }ctx.restore();
}
function drawPuzzleBridge(a,cam){
 const x=a.x-cam;if(x+a.w<0||x>W)return;ctx.save();ctx.beginPath();ctx.rect(x,a.y-7,a.w,44);ctx.clip();for(let bx=0;bx<a.w;bx+=95){sprite('bridge',x+bx+48,a.y+37,40,{w:103});}ctx.restore();ctx.strokeStyle='#ffe2a0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,a.y);ctx.lineTo(x+a.w,a.y);ctx.stroke();
}
function drawDeliveryStation(s,cam){
 const x=s.x-cam,y=s.support.y;if(x<-140||x>W+140)return;const active=s.index===deliveryRun.next,done=s.index<deliveryRun.next;
 if(!active&&!done&&s.index>deliveryRun.next+1)return;
 ctx.save();ctx.globalAlpha=done?.64:active?1:.53;shadow(x,y,98,.24);
 if(active){ctx.shadowColor='#ffe28e';ctx.shadowBlur=22;}sprite('delivery-station',x,y,104,{w:96});ctx.shadowBlur=0;ctx.globalAlpha=1;
 ctx.fillStyle=done?'#d2ffd2':active?'#ffe9a7':'#ddd7bf';ctx.strokeStyle='#49321b';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 16px system-ui';let label=done?'✓ GELIEFERT':active?'🧺 '+(s.index+1)+' · HIER HALTEN':(s.index+1)+' · NÄCHSTER';ctx.strokeText(label,x,y-115);ctx.fillText(label,x,y-115);
 if(active){ctx.strokeStyle='#ffdc78';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-2,49,11,0,0,Math.PI*2);ctx.stroke();const hold=deliveryRun.hold/.38;if(hold>0){ctx.fillStyle='#153629';ctx.fillRect(x-35,y-135,70,10);ctx.fillStyle='#95efa5';ctx.fillRect(x-34,y-134,68*hold,8);}}
 ctx.restore();
}
function drawPrepGate(q,cam){
 if(q.h<=2)return;const x=q.x-cam,bottom=q.y+q.h;if(x+q.w<-20||x>W+20||bottom<-250)return;const y=Math.max(q.y,-250);
 ctx.save();ctx.fillStyle='#482c22de';ctx.fillRect(x,y,q.w,bottom-y);ctx.strokeStyle='#e7b66e';ctx.lineWidth=3;ctx.strokeRect(x,y,q.w,bottom-y);
 const g=ctx.createLinearGradient(x,y,x+q.w,y);g.addColorStop(0,'#80512f');g.addColorStop(.5,'#e4b675');g.addColorStop(1,'#674127');ctx.fillStyle=g;ctx.fillRect(x+3,y+1,8,bottom-y-2);ctx.fillRect(x+q.w-11,y+1,8,bottom-y-2);
 const label=q.opened?'TOR ÖFFNET':'BACKSTATION ZUERST';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 16px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#3d281c';ctx.fillStyle=q.opened?'#c3f5b5':'#ffd78b';ctx.strokeText(label,x+q.w/2,Math.min(bottom-20,GROUND-156));ctx.fillText(label,x+q.w/2,Math.min(bottom-20,GROUND-156));ctx.restore();
}
function drawSortStation(s,cam){const x=s.center-cam,y=GROUND;if(x<-250||x>W+250)return;const active=s.near&&s.available&&!s.done,want=s.queue[s.progress],selected=sortSelected(s,game.player);ctx.save();
 for(let j=0;j<3;j++){const bx=sortBinX(s,j)-cam,correct=j===want&&!s.done;shadow(bx,y-1,86,.23);if(correct&&s.available){ctx.shadowColor='#adffad';ctx.shadowBlur=14;}sprite('sort-crate',bx,y-3,75,{w:100,alpha:s.available||s.done?1:.70});ctx.shadowBlur=0;sprite(s.bins[j],bx,y-32,46);ctx.textAlign='center';ctx.lineWidth=4;ctx.font='900 14px system-ui';ctx.strokeStyle='#4b2d26';ctx.fillStyle=s.done?'#d4ffc8':correct&&s.available?'#b8ffb7':'#ffe6b4';const label=(s.done?'✓ ':correct&&s.available?'▼ ':'')+NAMES[s.bins[j]].toUpperCase();ctx.strokeText(label,bx,y-92);ctx.fillText(label,bx,y-92);if(active&&selected===j){ctx.strokeStyle=correct?'#b9ffb5':'#ffd78b';ctx.lineWidth=3;ctx.strokeRect(bx-51,y-76,102,77);}}
 ctx.textAlign='center';ctx.font='900 16px system-ui';ctx.strokeStyle='#3c2a22';ctx.lineWidth=4;ctx.fillStyle=s.done?'#c5ffc1':s.available?'#ffe6a1':'#c8b7a3';let label=s.done?'✓ '+s.title.toUpperCase():s.available?s.title.toUpperCase()+' · '+s.progress+'/'+s.hits:'ZUTATEN FEHLEN';ctx.strokeText(label,x,y-116);ctx.fillText(label,x,y-116);ctx.restore();}
function drawPrepStation(s,cam){
 if(s.type==='sort'){drawSortStation(s,cam);return;}
 const x=s.center-cam,y=GROUND;if(x<-180||x>W+180)return;
 const q=stationPosition(s,game.clock),active=s.near&&s.available&&!s.done,green=q.inside&&(holdStation(s)?s.heating:q.beat!==s.lastBeat);
 const color=s.done?'#b8f5a1':s.available?'#ffe09a':'#d6c6a9';
 ctx.save();shadow(x,y,140,.28);if(active){ctx.shadowColor='#ffe29a';ctx.shadowBlur=15;}sprite(s.art,x,y,92);ctx.shadowBlur=0;
 ctx.font='900 16px system-ui';ctx.lineWidth=4;ctx.textAlign='center';ctx.strokeStyle='#472f20';ctx.fillStyle=color;
 let title=(s.done?'✓ ':s.available?'':'🔒 ')+s.title.toUpperCase();ctx.strokeText(title,x,y-126);ctx.fillText(title,x,y-126);
 if(!s.done&&active){
  const gw=210,left=x-gw/2,gy=y-186;
  ctx.fillStyle='#112e32ee';ctx.fillRect(left-10,gy-37,gw+20,77);ctx.strokeStyle='#f6d69d';ctx.lineWidth=2;ctx.strokeRect(left-10,gy-37,gw+20,77);
  ctx.fillStyle='#724a38';ctx.fillRect(left,gy,gw,20);ctx.fillStyle='#86d798';ctx.fillRect(left+s.lo*gw,gy,(s.hi-s.lo)*gw,20);ctx.strokeStyle='#e9e9d8';ctx.lineWidth=2;ctx.strokeRect(left+s.lo*gw,gy,(s.hi-s.lo)*gw,20);
  ctx.fillStyle=green?'#f5fff0':'#ffce65';ctx.fillRect(left+clamp(q.value,0,1)*gw-4,gy-4,8,28);
  ctx.fillStyle=green?'#d7ffd2':'#ffe6b2';ctx.textAlign='center';ctx.font='900 17px system-ui';
  const label=holdStation(s)?green?'✓ LOSLASSEN!':s.heating?'HALTEN…':'ANGRIFF HALTEN':green?'✓ JETZT TIPPEN!':'WARTE AUF GRÜN';
  ctx.fillText(label,x,gy-12);ctx.font='800 14px system-ui';ctx.fillText(holdStation(s)?(s.type==='portion'?'Portion '+(s.progress+1)+' / '+s.hits+' · bei Grün loslassen':s.type==='rollDough'?'Teigdicke im grünen Feld':'Loslassen im grünen Feld'):s.progress+' / '+s.hits+' Treffer · ANGRIFF / X',x,gy+35);
 }else if(!s.done&&!s.available&&Math.abs(game.player.x-s.center)<200){ctx.fillStyle='#ffdfab';ctx.strokeText('ZUTATEN FEHLEN',x,y-145);ctx.fillText('ZUTATEN FEHLEN',x,y-145);}
 ctx.restore();
}
function drawCaramel(q,cam){
 const x=q.x-cam,y=q.y,c=x+q.w/2,down=q.caramelState==='down',warn=q.caramelState==='cracking',left=Math.max(0,q.caramelUntil-game.clock),spring=q.type==='spring';
 const h=Math.min(q.h,22+q.w*.15),color=down?'#e4d1aa':warn?'#ffdc6b':'#f6dfab';
 ctx.save();
 if(down){ctx.strokeStyle='#e7cda580';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.strokeRect(x+2,y+2,q.w-4,h-4);ctx.setLineDash([]);}
 else{if(spring&&ready('spring-cushion'))ctx.drawImage(art['spring-cushion'],x-1,y+h*.38,q.w+2,q.h-h*.38);if(ready(warn?'caramel-cracked':'caramel-whole'))ctx.drawImage(art[warn?'caramel-cracked':'caramel-whole'],x-2,y,q.w+4,h);else{ctx.fillStyle='#dca054';ctx.fillRect(x,y,q.w,h);}
  ctx.strokeStyle=warn?'#ffde6e':'#f0dfab';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x+3,y+1);ctx.lineTo(x+q.w-3,y+1);ctx.stroke();
  if(warn){ctx.fillStyle='#193b3cdb';ctx.fillRect(x+2,y-9,q.w-4,6);ctx.fillStyle='#ffcb59';ctx.fillRect(x+3,y-8,(q.w-6)*clamp(left/q.caramelHold,0,1),4);}
 }
 ctx.font='900 15px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#492e22';ctx.fillStyle=color;
 const label=down?'↻ '+Math.ceil(left)+' s':warn?'! SPRUNG! '+Math.max(.1,left).toFixed(1)+' s':spring?'↑ KARAMELL-SPRUNG':'KARAMELL-WAFFEL';
 ctx.strokeText(label,c,y-15);ctx.fillText(label,c,y-15);ctx.restore();
}
function drawSpring(q,cam){
 const x=q.x-cam,y=q.y,c=x+q.w/2,standing=game.player.ground&&Math.abs(game.player.y+game.player.h-y)<2&&game.player.x+game.player.w-5>q.x&&game.player.x+5<q.x+q.w;
 ctx.save();shadow(c,y+q.h,q.w,.28);if(ready('spring-cushion'))ctx.drawImage(art['spring-cushion'],x-4,y,q.w+8,q.h);else{ctx.fillStyle='#d5a34c';ctx.fillRect(x,y,q.w,q.h);}
 ctx.strokeStyle=standing?'#baf7b1':'#ffe6a1';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+5,y+1);ctx.lineTo(x+q.w-5,y+1);ctx.stroke();
 const up=standing?4+Math.sin(game.clock*7)*4:0,label=standing?'↑ JETZT SPRUNG':'↑ SPRUNGKISSEN';
 ctx.fillStyle=standing?'#d7ffd0':'#ffe4a8';ctx.strokeStyle='#4b3023';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 15px system-ui';const textY=standing?y-game.player.h-11-up:y-15;ctx.strokeText(label,c,textY);ctx.fillText(label,c,textY);
 if(q.springFlash){ctx.globalAlpha=q.springFlash/.6;ctx.strokeStyle='#ffe6a1';ctx.lineWidth=2;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(c-18+i*12,y-8);ctx.lineTo(c-24+i*16,y-38);ctx.stroke();}}
 ctx.restore();
}
function drawEarlyDeck(q,cam,key,optional=false){
 const x=q.x-cam,y=q.y,c=x+q.w/2;ctx.save();
 if(q.earlyRoof&&q.type==='glider'){const left=q.baseX-q.travel-cam,right=q.baseX+q.travel+q.w-cam;ctx.strokeStyle='#4b4d40';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(left,y+q.h+9);ctx.lineTo(right,y+q.h+9);ctx.stroke();ctx.strokeStyle='#ffe0a2';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(left,y+q.h+9);ctx.lineTo(right,y+q.h+9);ctx.stroke();ctx.setLineDash([]);}
 shadow(c,y+q.h,q.w,.18);if(ready(key))ctx.drawImage(art[key],x,y,q.w,q.h);else{ctx.fillStyle='#b68752';ctx.fillRect(x,y,q.w,q.h);ctx.fillStyle='#f9d99b';ctx.fillRect(x,y,q.w,4);}
 if(optional){ctx.strokeStyle=q.type==='glider'?'#99ece7':'#ffe19b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+2,y);ctx.lineTo(x+q.w-2,y);ctx.stroke();ctx.fillStyle=q.type==='glider'?'#c5fff3':'#fff4c4';ctx.strokeStyle='#49372b';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 13px system-ui';const label=q.roofIndex===0?'↑ HÖHENWEG':q.type==='glider'?'↔':'▲';ctx.strokeText(label,c,y-10);ctx.fillText(label,c,y-10);}
 ctx.restore();
}
function drawGlider(q,cam){
 const x=q.x-cam,y=q.y,c=x+q.w/2,start=q.baseX-q.travel-cam,end=q.baseX+q.travel+q.w-cam;
 ctx.save();ctx.fillStyle='#705d4970';ctx.fillRect(start,y+q.h-4,end-start,8);
 ctx.strokeStyle='#e2b474';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(start,y+q.h+3);ctx.lineTo(end,y+q.h+3);ctx.stroke();
 shadow(c,y+q.h,q.w,.25);if(ready('ferry'))ctx.drawImage(art.ferry,x-2,y,q.w+4,q.h);else{ctx.fillStyle='#b98154';ctx.fillRect(x,y,q.w,q.h);}
 ctx.fillStyle='#fff0c1';ctx.strokeStyle='#4b3023';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 14px system-ui';ctx.strokeText('↔ BACKBLECH',c,y-10);ctx.fillText('↔ BACKBLECH',c,y-10);ctx.restore();
}
function drawRoller(e,cam){
 const x=e.x+e.w/2-cam,y=e.y+e.h,warning=e.rollState==='warning',dash=e.rollState==='dash',recover=e.rollState==='recover';
 const color=e.stun?'#a3dffc':recover?'#a7f3b4':dash?'#ff8b67':warning?'#ffe477':'#beddb9';
 ctx.save();
 if(!e.stun&&(warning||dash)){
  const a=Math.min(e.rollStart,e.rollTarget)-cam,b=Math.max(e.rollStart,e.rollTarget)+e.w-cam,mid=(a+b)/2;
  ctx.fillStyle=dash?'#ff8b674d':'#ffe47735';ctx.strokeStyle=color;ctx.lineWidth=3;ctx.setLineDash([8,5]);
  ctx.fillRect(a,GROUND-13,b-a,13);ctx.strokeRect(a,GROUND-13,b-a,13);ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(mid-e.dir*22,GROUND-22);ctx.lineTo(mid+e.dir*22,GROUND-22);ctx.lineTo(mid+e.dir*12,GROUND-31);ctx.moveTo(mid+e.dir*22,GROUND-22);ctx.lineTo(mid+e.dir*12,GROUND-14);ctx.stroke();
 }
 if(dash&&!e.stun){ctx.globalAlpha=.6;ctx.fillStyle='#ffeabd';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(x-e.dir*(30+i*12),y-6-i*2,8+i*2,3+i*.4,0,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;}
 if(dash&&!e.stun){ctx.translate(x,y-38);ctx.rotate(e.dir*(e.rollClock*9));sprite(ready('roller-bun')?'roller-bun':'swirl',0,38,78,{w:76,flip:e.dir>0});ctx.rotate(-e.dir*(e.rollClock*9));ctx.translate(-x,-y+38);}
 else sprite(ready('roller-bun')?'roller-bun':'swirl',x,y,78,{w:76,flip:e.dir>0,alpha:e.stun?.50:1});
 ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-32,40,35,0,0,Math.PI*2);ctx.stroke();
 if(e.stun||warning||dash||recover){ctx.textAlign='center';ctx.font='900 15px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#443124';ctx.fillStyle=color;const label=e.stun?'GESTOPPT':recover?'✓ GRÜN · VORBEI':dash?'! ROLLEN!':'! GELB · SPRINGEN';ctx.strokeText(label,x,y-86);ctx.fillText(label,x,y-86);}
 ctx.restore();
}
function drawScale(q,cam){const x=q.center-cam,y=q.support.y;if(x<-290||x>W+290){if(q.deck.x+q.deck.w<cam-100||q.tray.x>cam+W+100)return;}ctx.save();
 sprite('baker-scale',x+5,y+1,104,{alpha:1});ctx.fillStyle='#21352de8';ctx.fillRect(x-79,y-124,158,23);ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.fillStyle=q.done?'#d8f6af':'#ffe6a1';ctx.fillText(q.done?'✓ BONUS GEHOLT':q.active?'WAAGE · GEÖFFNET':'BACKWAAGE · X',x,y-108);if(!q.active){ctx.restore();return;}
 const t=q.tray,d=q.deck,tx=t.x-cam,dy=d.y,dx=d.x-cam,dc=dx+d.w/2;
 // A grounded copper/timber frame supports the actual solid overhead decks.
 ctx.lineCap='round';for(const xx of [tx+12,tx+t.w-12,dc-42,dc+42]){const top=xx<tx+t.w?t.y+22:q.high-14;ctx.strokeStyle='#4b3426';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(xx,GROUND+3);ctx.lineTo(xx,top);ctx.stroke();ctx.strokeStyle='#a47648';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#e7c185';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#49382c';ctx.fillRect(xx-15,GROUND-7,30,11);}
 ctx.strokeStyle='#553829';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(tx+12,t.y+31);ctx.lineTo(tx+t.w-12,t.y+31);ctx.stroke();ctx.strokeStyle='#bd9865';ctx.lineWidth=5;ctx.stroke();drawEarlyDeck(t,cam,'oven-deck');
 for(const a of q.pads){const xx=a.x-cam,yy=t.y,sel=a.chosen,near=scaleSelected(game.player,q)===a,color=sel?'#c5f6b2':near?'#fff1c1':'#e3bf79';ctx.save();ctx.shadowColor=sel?'#91dc9f99':'#40291899';ctx.shadowBlur=sel?8:3;const grad=ctx.createLinearGradient(xx-19,yy-43,xx+19,yy-9);grad.addColorStop(0,'#e5bf74');grad.addColorStop(.31,'#af783c');grad.addColorStop(.83,'#6a422c');grad.addColorStop(1,'#b4844d');ctx.fillStyle=grad;ctx.strokeStyle='#53351e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx-12,yy-40);ctx.lineTo(xx+12,yy-40);ctx.lineTo(xx+20,yy-8);ctx.lineTo(xx-20,yy-8);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#d2a35d';ctx.lineWidth=5;ctx.beginPath();ctx.arc(xx,yy-43,8,Math.PI,0);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle=sel?'#70c987':'#775339';ctx.fillRect(xx-24,yy-5,48,6);ctx.strokeStyle=color;ctx.lineWidth=near?3:2;ctx.strokeRect(xx-25,yy-8,50,8);ctx.fillStyle='#23352ae8';ctx.fillRect(xx-30,yy-72,60,21);ctx.fillStyle=color;ctx.textAlign='center';ctx.font='900 13px system-ui';ctx.fillText((sel?'✓ ':'')+a.grams+' g',xx,yy-57);ctx.restore();}
 for(const rx of [dx+7,dx+d.w-7]){ctx.strokeStyle='#513927';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(rx,q.low+28);ctx.lineTo(rx,q.high-29);ctx.stroke();ctx.strokeStyle='#d3ab64';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#f5d896';ctx.lineWidth=1.5;ctx.stroke();}
 if(ready('ferry'))ctx.drawImage(art.ferry,dx-2,dy-2,d.w+4,d.h+4);else drawEarlyDeck(d,cam,'oven-deck');ctx.fillStyle='#ffe2a2';ctx.fillRect(dx+6,dy,d.w-12,3);ctx.fillStyle='#24342be8';ctx.fillRect(dc-71,dy-34,142,23);ctx.fillStyle=q.done?'#c9efb1':scaleWeight(q)===q.target?'#d8f7b7':'#f6d79a';ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.fillText(q.done?'✓ GEWICHT · BONUS':scaleWeight(q)===q.target?'✓ PODEST BEREIT':'WAAGENPODEST',dc,dy-18);ctx.restore();}
function drawWheel(q,cam){const x=q.center-cam,y=q.pivotY,r=q.radius;if(x<-250||x>W+250)return;ctx.save();ctx.lineCap='round';
 // Heavy timber truss feet are visibly grounded on both shores. The central
 // axle alone is supporting scenery, while the four decks are actual physics.
 for(const a of [-1,1]){const bx=(a===-1?q.a-26:q.b+26)-cam;ctx.strokeStyle='#493021';ctx.lineWidth=19;ctx.beginPath();ctx.moveTo(bx,GROUND+5);ctx.lineTo(x+a*12,y+5);ctx.stroke();ctx.strokeStyle='#a57545';ctx.lineWidth=11;ctx.stroke();ctx.strokeStyle='#deb77e';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#594332';ctx.fillRect(bx-25,GROUND-7,50,12);ctx.fillStyle='#b8a17e';ctx.fillRect(bx-22,GROUND-12,44,7);}
 const angle=q.active?(game.clock-q.start)/q.period*Math.PI*2:0;ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(ready('wheel-rim'))ctx.drawImage(art['wheel-rim'],-r-9,-r-9,(r+9)*2,(r+9)*2);else{ctx.strokeStyle='#8c6139';ctx.lineWidth=19;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.lineWidth=9;for(let j=0;j<8;j++){const a=j*Math.PI/4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);ctx.stroke();}}ctx.restore();
 const axle=ctx.createRadialGradient(x-5,y-7,2,x,y,21);axle.addColorStop(0,'#fff0c1');axle.addColorStop(.4,'#d7a950');axle.addColorStop(1,'#6f482e');ctx.fillStyle=axle;ctx.beginPath();ctx.arc(x,y,21,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#5e402a';ctx.lineWidth=2.5;ctx.stroke();
 if(q.active)for(const b of q.baskets){const bx=b.x-cam,by=b.y;ctx.strokeStyle='#372b25';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bx+b.w/2,by);ctx.lineTo(bx+b.w/2,by+15);ctx.stroke();if(ready('ferry'))ctx.drawImage(art.ferry,bx-2,by-2,b.w+4,b.h+4);else{ctx.fillStyle='#ad7742';ctx.fillRect(bx,by,b.w,b.h);}ctx.fillStyle='#ffe0a2';ctx.fillRect(bx+4,by,b.w-8,3);}
 for(const bank of [q.a-64,q.b+64]){const bx=bank-cam;shadow(bx,GROUND+2,59,.22);sprite('puzzle-lever',bx,GROUND,66,{alpha:q.active?.75:1});ctx.save();ctx.fillStyle='#21352de8';ctx.fillRect(bx-42,GROUND-91,84,20);ctx.textAlign='center';ctx.font='900 12px system-ui';ctx.fillStyle=q.active?'#c9f3b2':'#ffe6a1';ctx.fillText(q.active?'✓ LÄUFT':'RAD · X',bx,GROUND-77);ctx.restore();}
 ctx.fillStyle='#23352ae8';ctx.fillRect(x-108,y-r-43,216,25);ctx.textAlign='center';ctx.font='900 14px system-ui';ctx.fillStyle=q.done?'#d4f5b2':'#ffe4a3';ctx.fillText(q.done?'✓ MÜHLENRAD · BONUS':q.active?'MÜHLENRAD · MITFAHREN':'MÜHLENRAD · +'+q.reward+' PUNKTE',x,y-r-25);ctx.restore();}
function drawProofChamber(q,cam){const x=q.center-cam,y=q.y,p=game.player;
 if(x>-180&&x<W+180){const cab=x-62;ctx.save();shadow(cab,y+3,94,.24);sprite('proof-cabinet',cab,y+1,116,{alpha:1});const color=q.done?'#d7f0ad':q.open?'#b0f3ae':q.temp>q.hi?'#ff8e72':q.temp>=q.lo?'#b6f1a4':'#9edcf0';ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-38,y-1);ctx.lineTo(x+38,y-1);ctx.stroke();ctx.fillStyle='#21332de8';ctx.fillRect(cab-65,y-143,130,23);ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(q.done?'✓ BONUS GEHOLT':q.open?'✓ PFAD BEREIT':'GÄRKAMMER · +'+q.reward,cab,y-127);ctx.restore();}
 if(!q.open&&!q.done)return;for(const a of q.steps){const xx=a.x-cam;if(xx<-160||xx>W+160)continue;drawEarlyDeck(a,cam,'oven-deck');const c=xx+a.w/2,color=q.done?'#d6f5b2':q.expired?'#aab6ab':a.index<q.next?'#b4efaa':q.until-game.clock<1.6?'#ffbf6a':'#ffe6a1';ctx.save();ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(xx+2,a.y);ctx.lineTo(xx+a.w-2,a.y);ctx.stroke();ctx.fillStyle='#25352df5';ctx.beginPath();ctx.arc(c,a.y-20,16,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.fillText(q.done||a.index<q.next?'✓':String(a.index+1),c,a.y-14);ctx.restore();}
}
function drawPendulum(q,cam){
 if(q.hi<cam-160||q.lo>cam+W+160)return;
 const pose=q.pose,x=q.pivotX-cam,y=q.pivotY,wx=pose.x-cam,wy=pose.y,warning=pose.phase==='warning',swing=pose.phase==='swing',safe=!warning&&!swing,color=swing?'#ff8b67':warning?'#ffe477':'#a7f3b4',from=q.lo-cam,to=q.hi-cam;
 ctx.save();
 // The support is integrated behind the hazard; its beam and golden rotating
 // bearing, rope, body and predictable arc make the motion legible.
 ctx.strokeStyle='#493020b8';ctx.lineWidth=28;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-146,y+3);ctx.lineTo(x+146,y+3);ctx.stroke();ctx.strokeStyle='#b7844b';ctx.lineWidth=19;ctx.beginPath();ctx.moveTo(x-145,y);ctx.lineTo(x+145,y);ctx.stroke();ctx.strokeStyle='#e7b879';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-142,y-6);ctx.lineTo(x+142,y-6);ctx.stroke();
 for(const a of [-130,130]){ctx.fillStyle='#775132';ctx.fillRect(x+a-8,y-18,15,36);ctx.fillStyle='#d5bc8a';for(const dy of [-10,10]){ctx.beginPath();ctx.arc(x+a,y+dy,3,0,Math.PI*2);ctx.fill();}}
 // Mark the maximum swept ground corridor with a distinct safe/warning/red stripe.
 ctx.fillStyle=safe?'#72d89940':warning?'#ffdf773f':'#fd775044';ctx.fillRect(from,GROUND-13,to-from,13);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(from,GROUND-13,to-from,13);
 // Arc traces the actual weight center trajectory. Rope itself is harmless.
 ctx.setLineDash([6,8]);ctx.strokeStyle=safe?'#d8cda975':color;ctx.lineWidth=2.5;ctx.beginPath();for(let j=0;j<=32;j++){const a=-q.angle+j*q.angle*2/32,ax=x+Math.sin(a)*q.length,ay=y+Math.cos(a)*q.length;if(j===0)ctx.moveTo(ax,ay);else ctx.lineTo(ax,ay);}ctx.stroke();ctx.setLineDash([]);
 const tieX=x+Math.sin(pose.angle)*(q.length-58),tieY=y+Math.cos(pose.angle)*(q.length-58);ctx.strokeStyle='#4b3021';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tieX,tieY);ctx.stroke();ctx.strokeStyle='#c9a47d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tieX,tieY);ctx.stroke();
 const bearing=ctx.createRadialGradient(x-4,y-5,1,x,y,17);bearing.addColorStop(0,'#ffecb3');bearing.addColorStop(.38,'#d7a552');bearing.addColorStop(1,'#75503a');ctx.fillStyle=bearing;ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#654325';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#3c2b21';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
 ctx.translate(wx,wy);ctx.rotate(-pose.angle);ctx.shadowColor=swing?'#ff8065aa':'#26161077';ctx.shadowBlur=swing?14:7;if(ready('swing-sack'))ctx.drawImage(art['swing-sack'],-41,-58,82,106);else{ctx.fillStyle='#b9996b';ctx.beginPath();ctx.ellipse(0,6,36,45,0,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;ctx.rotate(pose.angle);ctx.translate(-wx,-wy);
 if(swing){ctx.strokeStyle='#ffae87a8';ctx.lineWidth=2.8;ctx.beginPath();ctx.ellipse(wx,wy+6,q.radius+6,q.radius+8,0,0,Math.PI*2);ctx.stroke();}
 const pc=game.player.x+game.player.w/2,near=pc>=q.lo-122&&pc<=q.hi+122&&game.player.y+game.player.h>GROUND-195;if(!near){ctx.fillStyle='#20332edc';ctx.strokeStyle='#b69a72';ctx.lineWidth=1.6;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-91,y-47,182,32,8);else ctx.rect(x-91,y-47,182,32);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 15px system-ui';ctx.fillStyle=color;ctx.fillText(swing?'ROT · SCHWUNG!':warning?'GELB · WARTEN':'GRÜN · VORBEI',x,y-33);}
 ctx.fillStyle='#352920';ctx.fillRect(x-75,y-21,150,4);ctx.fillStyle=color;ctx.fillRect(x-75,y-21,150*pose.progress,4);ctx.restore();
}
function drawLateSigns(w,cam){for(const z of w.lateExtension?.banks||[]){const x=z.x+170-cam;if(x<-180||x>W+180)continue;ctx.save();sprite('sign',x,GROUND,80,{alpha:1});const label=z.kind==='yard'?'NEUER BACKHOF':'NEUE OFENHALLE';ctx.fillStyle='#21352de8';ctx.fillRect(x-96,GROUND-101,192,25);ctx.textAlign='center';ctx.font='900 15px system-ui';ctx.fillStyle='#ffedb9';ctx.fillText(label,x,GROUND-83);ctx.restore();}}
function draw(target){
 frame++;const p=game.player,w=game.world,cam=game.camera;
 background();ctx.save();ctx.translate(0,worldOffset-game.cameraY);for(const gap of w.gaps)water(gap,cam);
 // Decorative golden motes are atmospheric, independent of collision physics.
 ctx.save();ctx.fillStyle='rgba(255,237,157,.54)';for(let i=0;i<18;i++){const xx=(i*173+game.clock*(i%3+3))%(W+80)-40,yy=140+(i*91)%420+Math.sin(i+game.clock*.55)*7;ctx.beginPath();ctx.arc(xx,yy,1.3+(i%3)*.65,0,Math.PI*2);ctx.fill()}ctx.restore();
 if(game.stage===2){ctx.save();ctx.globalAlpha=.20;ctx.strokeStyle='#f6ffff';ctx.lineWidth=1;for(let i=0;i<5;i++){let xx=(i*293+game.clock*8)%(W+80)-40,yy=GROUND-10+(i%3)*7;ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+12,yy-3,xx+29,yy);ctx.stroke()}ctx.restore()}
 for(const a of w.platforms){if(a.x-cam>W+150||a.x+a.w-cam<-150)continue;if(a.type==='puzzleGate')continue;if(a.earlyRoof){drawEarlyDeck(a,cam,a.roofArt,true);continue;}const early=earlyDistricts[game.stage];if(early&&a.type==='platform'&&a.x>early.at*w.length+220){drawEarlyDeck(a,cam,early.deck);continue;}if(a.type==='lift'){drawLift(a,cam);continue}if(a.type==='glider'){drawGlider(a,cam);continue}if(a.caramel){drawCaramel(a,cam);continue}if(a.type==='spring'){drawSpring(a,cam);continue}if(a.type==='platform'&&w.lateExtension?.banks[1].route===a.route){drawEarlyDeck(a,cam,'oven-deck');continue}if(a.puzzleBridge){drawPuzzleBridge(a,cam);continue}if(a.type==='bridge'){sprite('bridge',a.x+a.w/2-cam,a.y+44,46,{w:a.w+14});continue}if(a.type==='crate'){sprite('crate',a.x+a.w/2-cam,a.y+a.h,a.h,{w:a.w});continue}shadow(a.x+a.w/2-cam,a.y+58,a.w,.2);terrain(a,cam)}
 for(const a of w.floor)terrain(a,cam);for(const c of w.conveyors)drawConveyor(c,cam);for(const f of w.ferries)ferry(f,cam);decoration(cam);signs(cam);landmarks(cam);drawLateSigns(w,cam);for(const q of w.shutters||[])drawShutter(q,cam);for(const q of w.pendulums||[])drawPendulum(q,cam);for(const q of w.scaleRoutes||[])drawScale(q,cam);for(const q of w.wheelRoutes||[])drawWheel(q,cam);for(const q of w.proofChambers||[])drawProofChamber(q,cam);for(const v of w.winds||[])drawWind(v,cam);for(const q of w.crumbs||[])drawCrumb(q,cam);for(const r of w.crumbRoutes||[])drawCrumbMedal(r,cam);
 for(const s of w.stations||[])drawPrepStation(s,cam);for(const q of w.stationGates||[])drawPrepGate(q,cam);
 if(puzzleRun){for(const m of puzzleRun.mechanisms)drawPuzzleMechanism(m,cam);for(const l of puzzleRun.levers)drawPuzzleLever(l,cam);const ex=puzzleRun.def.exit-cam;if(ex>-140&&ex<W+140){const unlocked=puzzleRun.next===puzzleRun.levers.length;ctx.save();if(unlocked){ctx.shadowColor='#ffd15b';ctx.shadowBlur=25;}sprite('portal',ex,GROUND,142,{alpha:unlocked?1:.45});ctx.shadowBlur=0;ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.fillStyle=unlocked?'#d1ffb6':'#ffe19a';ctx.strokeStyle='#3d2c19';ctx.lineWidth=4;const label=unlocked?'✓ AUSGANG':'AUSGANG GESPERRT';ctx.strokeText(label,ex,GROUND-156);ctx.fillText(label,ex,GROUND-156);ctx.restore();}}
 if(deliveryRun)for(const d of deliveryRun.stations)drawDeliveryStation(d,cam);for(const t of w.tokens)if(!t.taken)wheatToken(t,cam);
 for(const i of w.items){if(i.taken||i.x-cam<-90||i.x-cam>W+80)continue;if(i.harvest){const q=harvestPose(i,game.clock),xx=i.x+i.w/2-cam,yy=i.y+i.h;ctx.save();ctx.shadowColor=q.ripe?'#cda2ff':'#e0ffab';ctx.shadowBlur=q.ripe?16:6;sprite(q.ripe?'plum':'plum-unripe',xx,yy,66);ctx.shadowBlur=0;ctx.strokeStyle=q.ripe?'#d9b3ff':'#bbdf96';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(xx,yy-32,35,39,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#153535dc';ctx.fillRect(xx-47,yy-86,94,20);ctx.textAlign='center';ctx.font='900 13px system-ui';ctx.fillStyle=q.ripe?'#eadaff':'#d7f0b4';ctx.fillText(q.ripe?'✓ REIF':'NOCH GRÜN',xx,yy-71);ctx.restore();continue;}const y=i.y+i.h+Math.sin(game.clock*3+i.id)*5;ctx.save();ctx.shadowColor='#ffe18a';ctx.shadowBlur=15;ctx.globalAlpha=.95;sprite(i.key,i.x+i.w/2-cam,y,63);ctx.restore();ctx.strokeStyle='rgba(255,231,141,.30)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(i.x+i.w/2-cam,y-30,31,39,0,0,Math.PI*2);ctx.stroke()}
 const obj=target;if(obj&&!obj.taken){let xx=obj.x+obj.w/2-cam,yy=obj.y-15;if(xx>35&&xx<W-35&&Math.hypot(obj.x-p.x,obj.y-p.y)<300){ctx.save();ctx.translate(xx,yy+Math.sin(game.clock*5)*3);ctx.fillStyle='#ffe6a1';ctx.strokeStyle='#78511d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(7,-8);ctx.lineTo(0,1);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
 for(const e of w.enemies){if(e.x-cam<-100||e.x-cam>W+100)continue;const x=e.x+e.w/2-cam,y=e.y+e.h;shadow(x,GROUND-2,70,e.hopper&&e.flight==='jump'?.15:.27);
 if(e.hopper&&!e.stun&&e.flight==='warning'){const c=((game.clock+e.phase)%4.2+4.2)%4.2,u=clamp((c-1.15)/.95,0,1);ctx.save();ctx.strokeStyle='#ffdc62';ctx.fillStyle='#ffe2a34d';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,GROUND-3,46,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x,GROUND-13);ctx.lineTo(x+e.dir*(24+u*30),GROUND-13);ctx.lineTo(x+e.dir*(16+u*30),GROUND-20);ctx.stroke();ctx.restore();}
 if(e.roller){drawRoller(e,cam);continue;}
 if(e.trayGuard){
  const guard=trayPose(e,game.clock),open=e.stun||guard.phase==='open',key=open?'tray-guard-open':'tray-guard-closed',warn=guard.phase==='warning',color=e.stun?'#a7dcf3':open?'#a9f6ad':warn?'#ffe477':'#ffc08e';
  sprite(ready(key)?key:e.kind,x-(open?e.dir*14:0),y-(e.stun?0:Math.abs(Math.sin(game.clock*6+e.id))*3),e.stun?59:82,{flip:e.dir>0,alpha:e.stun?.55:1});
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-38,42,38,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=color;ctx.textAlign='center';ctx.font='900 16px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#442a22';
  const label=e.stun?'GESTOPPT':open?'✓ JETZT MEHL!':warn?'! GLEICH OFFEN':'BLECH ZU';
  ctx.strokeText(label,x,y-91);ctx.fillText(label,x,y-91);ctx.restore();
 }else sprite(ready(e.kind)?e.kind:'pastry',x,y-(e.stun?0:Math.abs(Math.sin(game.clock*6+e.id))*4),e.stun?51:76,{flip:e.dir>0,alpha:e.stun?.47:1});
 if(e.hopper&&!e.stun&&e.flight!=='ground'){ctx.save();ctx.strokeStyle=e.flight==='warning'?'#ffdc62':'#ff7b55';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-38,43,38,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=e.flight==='warning'?'#ffe87f':'#ffb090';ctx.strokeStyle='#4b2f22';ctx.lineWidth=4;ctx.textAlign='center';ctx.font='900 16px system-ui';const label=e.flight==='warning'?'! SPRUNG!':'AUSWEICHEN';ctx.strokeText(label,x,y-80);ctx.fillText(label,x,y-80);ctx.restore();}
 }
 for(const v of w.vents){const x=v.x+v.w/2-cam;if(x<-90||x>W+90)continue;const burst=v.flight==='burst',warn=v.flight==='warning';ctx.save();shadow(x,GROUND-2,63,.32);
 sprite('oven',x,GROUND+2,68,{filter:burst?'brightness(1.35)':undefined});
 ctx.strokeStyle=burst?'#ff794d':warn?'#ffd759':'#8de0a7';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,GROUND-45,35,29,0,0,Math.PI*2);ctx.stroke();
 if(burst||warn){ctx.globalAlpha=burst?.84:.40;const g=ctx.createLinearGradient(0,GROUND,0,GROUND-v.h);g.addColorStop(0,burst?'#ff8b3c':'#ffe6a3');g.addColorStop(.4,'#ffe9c6');g.addColorStop(1,'#fff2dc44');ctx.fillStyle=g;
  for(let i=0;i<7;i++){const u=(game.clock*1.9+i*.19)%1,cy=GROUND-29-u*(v.h-30)*(burst?1:.50),cx=x+Math.sin(game.clock*7+i)*13;ctx.beginPath();ctx.ellipse(cx,cy,15+u*13,13+u*12,0,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
 }
 ctx.textAlign='center';ctx.font='900 15px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#463125';ctx.fillStyle=burst?'#ffb090':warn?'#ffe60a':'#d7fada';let label=burst?'DAMPF!':warn?'! WARTE!':'✓ SICHER';ctx.strokeText(label,x,GROUND-v.h-14);ctx.fillText(label,x,GROUND-v.h-14);ctx.restore();}

 for(const d of w.drones){if(d.x-cam<-100||d.x-cam>W+100)continue;const x=d.x+d.w/2-cam,y=d.y+d.h;
 // Project ONLY the actual dangerous horizontal sweep footprint; yellow is preparation, red active.
 if(!d.stun&&(d.flight==='warning'||d.danger)){let left=Infinity,right=-Infinity;for(let j=0;j<=18;j++){const v=dronePose(d,3.1+1.1*j/18-d.phase);if(v.danger){left=Math.min(left,v.x);right=Math.max(right,v.x+v.w)}}if(Number.isFinite(left)){left-=6;right+=6;ctx.save();ctx.strokeStyle=d.danger?'#ff8b6a':'#ffe06b';ctx.fillStyle=d.danger?'#ff8b6a3d':'#ffe06b26';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.fillRect(left-cam,GROUND-13,right-left,13);ctx.strokeRect(left-cam,GROUND-13,right-left,13);ctx.setLineDash([]);ctx.beginPath();ctx.moveTo((left+right)/2-cam,GROUND-44);ctx.lineTo((left+right)/2-cam,GROUND-18);ctx.lineTo((left+right)/2-cam-7,GROUND-25);ctx.stroke();ctx.textAlign='center';ctx.font='800 13px system-ui';ctx.lineWidth=4;const label=d.danger?'STURZFLUG!':'↓ STURZFLUG';ctx.strokeStyle='#33271a';ctx.strokeText(label,(left+right)/2-cam,GROUND-49);ctx.fillStyle=d.danger?'#ffb19a':'#ffe66e';ctx.fillText(label,(left+right)/2-cam,GROUND-49);ctx.restore()}}
  ctx.save();ctx.strokeStyle=d.stun?'#97e4ff':d.danger?'#ff6659':d.flight==='warning'?'#ffdd5b':'#b9e8a4';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-26,39,34,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  sprite('oven',x,y,64,{alpha:d.stun?.45:1});
  if(d.flight==='warning'||d.danger||d.stun){ctx.save();ctx.font='900 15px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#403326';ctx.fillStyle=d.stun?'#9ee9ff':d.danger?'#ff997f':'#ffe05b';const label=d.stun?'BETÄUBT':d.danger?'AUSWEICHEN!':'! STURZFLUG';ctx.strokeText(label,x,y-70);ctx.fillText(label,x,y-70);ctx.restore();}}
 for(const i of w.powerups){if(i.taken||i.x-cam<-120||i.x-cam>W+120)continue;const y=i.y+i.h+Math.sin(game.clock*3+i.x/70)*5;ctx.save();ctx.shadowColor=i.key==='heart'?'#ff7b78':'#ffe18a';ctx.shadowBlur=14;sprite(i.key,i.x+i.w/2-cam,y,54);ctx.restore();ctx.font='800 14px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#1b3c2b';ctx.fillStyle='#fff3c9';ctx.strokeText(NAMES[i.key],i.x+i.w/2-cam,y-60);ctx.fillText(NAMES[i.key],i.x+i.w/2-cam,y-60)}
 const b=w.boss,x=b?b.x+b.w/2-cam:0;
 if(b&&b.active&&!b.done&&b.phase==='warning'){
  ctx.save();const steam=b.attackKind==='steam'||b.attackKind==='steamPair',air=b.attackKind==='air',glaze=b.attackKind==='glaze',fruit=b.attackKind==='fruitDrop',col=fruit?'#d2a4ff':glaze?'#8aeee5':air?'#9ae8ff':'#ffe36d';ctx.strokeStyle=col;ctx.fillStyle=fruit?'#ae75db44':glaze?'#66e4dc44':air?'#79c9ff33':'#ffce5833';ctx.lineWidth=3;ctx.setLineDash([9,7]);
  if(b.attackKind==='spiral'){ctx.fillStyle='#ffce5833';ctx.fillRect(b.x-650-cam,GROUND-63,650,56);ctx.strokeStyle='#ffe36d';ctx.strokeRect(b.x-650-cam,GROUND-63,650,56);ctx.fillStyle='#77d9ff44';ctx.fillRect(b.x-650-cam,GROUND-200,650,56);ctx.strokeStyle='#9ae8ff';ctx.strokeRect(b.x-650-cam,GROUND-200,650,56);ctx.setLineDash([]);ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#422957';ctx.fillStyle='#ffe36d';ctx.strokeText('1 · SPRINGEN',b.x-320-cam,GROUND-72);ctx.fillText('1 · SPRINGEN',b.x-320-cam,GROUND-72);ctx.fillStyle='#9ae8ff';ctx.strokeText('2 · AM BODEN BLEIBEN',b.x-320-cam,GROUND-208);ctx.fillText('2 · AM BODEN BLEIBEN',b.x-320-cam,GROUND-208);}
  else if(fruit){for(const X of b.hp<=6?[b.warningX,b.warningX2]:[b.warningX]){const sx=X-cam;ctx.fillRect(sx,GROUND-420,104,420);ctx.strokeRect(sx,GROUND-420,104,420);ctx.setLineDash([]);ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#422957';ctx.fillStyle='#ecd6ff';for(const yy of [GROUND-330,GROUND-230,GROUND-115]){ctx.strokeText('▼',sx+52,yy);ctx.fillText('▼',sx+52,yy);}ctx.strokeText('ZWETSCHGE!',sx+52,GROUND-16);ctx.fillText('ZWETSCHGE!',sx+52,GROUND-16);}}
  else if(steam){for(const X of b.attackKind==='steamPair'?[b.warningX,b.warningX2]:[b.warningX]){const sx=X-cam;ctx.fillRect(sx,GROUND-154,104,154);ctx.strokeRect(sx,GROUND-154,104,154);}}
  else{const y=air?GROUND-172:GROUND-30,reach=glaze?38+(b.hp<=5?280:245)*3.5:650;ctx.fillRect(b.x-reach-cam,y-(glaze?30:12),reach,glaze?60:24);ctx.beginPath();ctx.moveTo(b.x-reach-cam,y);ctx.lineTo(b.x-cam,y);ctx.stroke();if(glaze){ctx.setLineDash([]);ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#25312d';ctx.fillStyle='#b8fff5';for(let j=0;j<3;j++){const ax=b.x-120-j*175-cam;ctx.strokeText('◀ ◀',ax,y+1);ctx.fillText('◀ ◀',ax,y+1);}ctx.strokeText(b.hp<=5?'2 GLASURWALZEN':'GLASURWALZE',b.x-240-cam,y-43);ctx.fillText(b.hp<=5?'2 GLASURWALZEN':'GLASURWALZE',b.x-240-cam,y-43);}}
  ctx.setLineDash([]);ctx.restore();
 }
 if(b&&!b.done&&x>-150&&x<W+150){
 shadow(x,GROUND-2,170,.35);
 if(b.open&&b.active){ctx.save();ctx.shadowColor='#ffc460';ctx.shadowBlur=30;ctx.globalAlpha=.5;ctx.fillStyle='#ffe692';ctx.beginPath();ctx.ellipse(x,b.y+80,84,95,0,0,Math.PI*2);ctx.fill();ctx.restore()}
 const bk=b.cinnamon&&ready(b.open?'cinnamon-boss-open':'cinnamon-boss-closed')?(b.open?'cinnamon-boss-open':'cinnamon-boss-closed'):b.tart&&ready(b.open?'tart-boss-open':'tart-boss-closed')?(b.open?'tart-boss-open':'tart-boss-closed'):b.eclair&&ready(b.open?'eclair-boss-open':'eclair-boss-closed')?(b.open?'eclair-boss-open':'eclair-boss-closed'):b.ultimate&&ready(b.open?'choco-boss-open':'choco-boss-closed')?(b.open?'choco-boss-open':'choco-boss-closed'):'oven';sprite(bk,x,GROUND+Math.sin(game.clock*3)*3,199,{filter:b.stun?'brightness(1.22)':undefined,flip:bk==='oven'});
 if(b.active){ctx.fillStyle=b.open?'#ffe09a':'#d6e5e5';ctx.textAlign='center';ctx.font='900 14px system-ui';ctx.strokeStyle='#4a271c';ctx.lineWidth=3;let label=b.phase==='warning'?'! '+({spiral:'ZIMTWIRBEL',roll:'ROLLE',air:'FLUGGEBÄCK',steam:'DAMPF',double:'DOPPELROLLE',steamPair:'DOPPELDAMPF',glaze:b.hp<=5?'DOPPEL-GLASUR':'GLASURWALZE',fruitDrop:b.hp<=6?'2 ZWETSCHGEN':'ZWETSCHGENREGEN'})[b.attackKind]:b.phase==='attack'?({spiral:'SPRUNG → BODEN!',roll:'SPRINGEN!',air:'AM BODEN!',steam:'AUSWEICHEN!',double:'SPRINGEN!',steamPair:'ZUR FREIEN SEITE!',glaze:'MEHL ODER SPRUNG!',fruitDrop:'RAUS AUS MARKIERUNG!'})[b.attackKind]:b.open?'OFFEN! MEHL!':'GESCHLOSSEN';const ly=b.ultimate?GROUND-211:b.y-20;ctx.strokeText(label,x,ly);ctx.fillText(label,x,ly)}
 }
 if(!puzzleRun&&!deliveryRun&&!w.final&&!game.ready){const gx=gateBarrierX(w)-cam;if(gx>=-20&&gx<W+20){ctx.save();ctx.strokeStyle='#fff3a788';ctx.lineWidth=4;ctx.setLineDash([8,10]);ctx.beginPath();ctx.moveTo(gx,GROUND-112);ctx.lineTo(gx,GROUND);ctx.stroke();ctx.restore()}}
 const portalX=w.gate-cam;if(!puzzleRun&&!deliveryRun&&portalX>-130&&portalX<W+130){ctx.save();if(w.final?b?.done:game.ready){ctx.shadowColor='#ffd15b';ctx.shadowBlur=32;}sprite('portal',portalX,GROUND+1,145,{alpha:(w.final?b?.done:game.ready)?1:.57});ctx.restore()}
 for(const q of game.hazards){if(q.age<0){if(q.kind==='fruitDrop'){const xx=q.x-cam;ctx.save();ctx.strokeStyle='#e2baff';ctx.fillStyle='#be83ec38';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.fillRect(xx-50,GROUND-420,100,420);ctx.strokeRect(xx-50,GROUND-420,100,420);ctx.setLineDash([]);ctx.font='900 14px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#422957';ctx.fillStyle='#ecd6ff';ctx.strokeText('▼ ZWEITE!',xx,GROUND-100);ctx.fillText('▼ ZWEITE!',xx,GROUND-100);ctx.restore();}else if(q.kind==='steam'){ctx.save();ctx.strokeStyle='#ffe26b';ctx.fillStyle='#ffe26b35';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.fillRect(q.x-cam,q.y,q.w,q.h);ctx.strokeRect(q.x-cam,q.y,q.w,q.h);ctx.restore();}continue;}
 if(q.kind==='steam'){ctx.save();const sx=q.x-cam;const g=ctx.createLinearGradient(0,GROUND,0,GROUND-q.h);g.addColorStop(0,'#ff815eae');g.addColorStop(.4,'#ffe9c9b8');g.addColorStop(1,'#fff6dd44');ctx.fillStyle=g;ctx.fillRect(sx,q.y,q.w,q.h);ctx.strokeStyle='#ff7655';ctx.lineWidth=3;ctx.strokeRect(sx,q.y,q.w,q.h);ctx.fillStyle='#ffe9c8b8';for(let i=0;i<8;i++){const u=(q.age*2+i*.15)%1;ctx.beginPath();ctx.ellipse(sx+q.w/2+Math.sin(i+q.age*7)*22,GROUND-17-u*(q.h-25),15+u*19,12+u*16,0,0,Math.PI*2);ctx.fill()}ctx.restore();continue;}
 if(q.kind==='fruitDrop'){const xx=q.x-cam;ctx.save();ctx.strokeStyle='#dca9ff';ctx.fillStyle='#9f61b330';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.strokeRect(xx-50,GROUND-420,100,420);ctx.fillRect(xx-50,GROUND-420,100,420);ctx.setLineDash([]);shadow(xx,GROUND-1,64,.28);ctx.shadowColor='#cb95ff';ctx.shadowBlur=14;sprite('plum',xx,q.y+q.r,q.r*2.15,{w:q.r*2.15});ctx.restore();continue;}
 if(q.kind==='glaze'){const xx=q.x-cam;ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='#7edfd3';for(let j=0;j<6;j++){ctx.beginPath();ctx.ellipse(xx+18+j*10,GROUND-2-j*.45,11-j,2.5,0,0,Math.PI*2);ctx.fill();}ctx.restore();shadow(xx,GROUND-1,70,.3);ctx.save();ctx.translate(xx,q.y);ctx.rotate(-q.age*8.6);if(ready('glaze-roll'))ctx.drawImage(art['glaze-roll'],-q.r-2,-q.r-2,(q.r+2)*2,(q.r+2)*2);else{ctx.fillStyle='#78471f';ctx.beginPath();ctx.arc(0,0,q.r,0,Math.PI*2);ctx.fill();}ctx.strokeStyle='#a5fff0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,q.r+2,0,Math.PI*2);ctx.stroke();ctx.restore();ctx.save();ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#283631';ctx.fillStyle='#b6ffed';ctx.strokeText('✦ MEHL / ▲ SPRUNG',xx,q.y-q.r-9);ctx.fillText('✦ MEHL / ▲ SPRUNG',xx,q.y-q.r-9);ctx.restore();continue;}
 if(q.kind==='air'){ctx.save();ctx.shadowColor='#9ae8ff';ctx.shadowBlur=10;sprite(q.cinnamon?'cinnamonroll':'swirl',q.x-cam,q.y+q.r,q.r*2.15,{flip:true});ctx.strokeStyle='#b9eeff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x-cam,q.y,q.r+3,q.r+3,0,0,Math.PI*2);ctx.stroke();ctx.restore();continue;}
 ctx.save();ctx.translate(q.x-cam,q.y);ctx.rotate(q.age*7);if(ready(q.cinnamon?'cinnamonroll':'dough-roll')){ctx.drawImage(art[q.cinnamon?'cinnamonroll':'dough-roll'],-q.r*1.25,-q.r*1.25,q.r*2.5,q.r*2.5);ctx.restore();continue}ctx.fillStyle='#ffcb74';ctx.strokeStyle='#a95d26';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,q.r,q.r*.88,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#ffecb4';ctx.beginPath();ctx.moveTo(-10,-6);ctx.quadraticCurveTo(8,-16,10,7);ctx.stroke();ctx.restore()}for(const q of game.pulses){const xx=q.x-cam,yy=q.y;ctx.save();ctx.globalAlpha=Math.max(0,1-q.age/q.life);for(let n=0;n<5;n++){ctx.fillStyle=q.star?'rgba(255,203,87,.9)':'rgba(255,246,211,.76)';ctx.beginPath();ctx.arc(xx-n*q.vx/250,yy+Math.sin(n*2)*8,14-n*1.6,0,Math.PI*2);ctx.fill()}ctx.restore()}
 shadow(p.x+p.w/2-cam,p.ground?p.y+p.h:GROUND-1,86,p.ground?.34:.12);if(p.powers.shield){ctx.save();ctx.strokeStyle='rgba(116,225,230,.58)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x+p.w/2-cam,p.y+45,60,78,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
 const running=Math.abs(p.vx)>45;
 const runFrames=['chef-run1','chef-run3','chef-run2','chef-run3'];const pose=game.mode==='recipe'||game.mode==='clear'?'chef-win':p.ground?(running?(ready('chef-run1')?runFrames[Math.floor(game.clock*12)%4]:'chef-run'):'chef-idle'):(p.vy>90&&ready('chef-air2')?'chef-air2':ready('chef-air1')?'chef-air1':'chef-jump');const bob=p.ground&&running?Math.sin(game.clock*17)*3:0;
 if(p.ground&&running&&!paused&&frame%9===0){for(let j=0;j<2;j++)particles.push({x:p.x+p.w/2,y:p.y+p.h-4,vx:-p.facing*(20+Math.random()*40),vy:-24-Math.random()*30,life:.20+Math.random()*.15,color:'#d4b989',r:2+Math.random()*2})}
 sprite(pose,p.x+p.w/2-cam,p.y+p.h-bob,155,{flip:p.facing<0,alpha:p.inv>0?.72:1,filter:p.hitFlash>0?'brightness(1.35)':undefined});
 if(p.inv>0){ctx.save();ctx.strokeStyle='#fff7c0aa';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(p.x+p.w/2-cam,p.y+45,44,65,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 if(!ready(pose)){ctx.fillStyle='#eddfc1';ctx.fillRect(p.x-cam,p.y,64,102)}
 ctx.save();for(const a of particles){ctx.globalAlpha=clamp(a.life*2,0,1);ctx.fillStyle=a.color;ctx.beginPath();ctx.arc(a.x-cam,a.y,a.r,0,Math.PI*2);ctx.fill()}ctx.restore();
 ctx.restore();
 // Foreground grass silhouettes frame the game without covering controls.
 const gg=ctx.createLinearGradient(0,H-90,0,H);gg.addColorStop(0,'rgba(21,51,24,0)');gg.addColorStop(1,'rgba(10,31,18,.30)');ctx.fillStyle=gg;ctx.fillRect(0,H-90,W,90);
}
// A camera reserve is measured only on viewport/HUD layout changes, not on
// every animation frame. A tiny wrapped mission row or boss bar can never
// hide the chef during a high jump. Objective is included near the right edge.
const cameraOverlayIds=['hud','mission','progress','objective','bossbar','protection','stationTiming'];
function measureCameraReserve(){
 const box=$('game').getBoundingClientRect();if(!(box.width>0&&box.height>0))return;
 let max=box.top;for(const id of cameraOverlayIds){const el=$(id);if(!el||el.hidden)continue;const r=el.getBoundingClientRect();if(r.width&&r.height)max=Math.max(max,r.bottom);}
 const controls=$('controls').getBoundingClientRect(),scale=H/box.height;
 const top=Math.max(120,(max-box.top)*scale+19),bottom=controls.width&&controls.height?(controls.top-box.top)*scale-16:H-26;
 safeTop=top;safeBottom=bottom;
}
function applyCameraViewport(recenter=false){
 if(!game)return;const newGame=cameraGame!==game;cameraGame=game;
 const timed=!!(game.world.stations?.length||game.world.harvest?.length||game.world.pressureLifts?.length||game.world.caramelPlatforms?.length||game.world.proofChambers?.length||game.world.wheelRoutes?.length||game.world.scaleRoutes?.length||game.world.lateExtension),baseline=portrait?(game.world.final?435:timed?510:345):(game.world.final?235:timed?265:185);const top=Math.max(safeTop,baseline);game.viewW=W;game.viewH=H;game.viewOffset=worldOffset;game.viewSafeTop=top;game.viewSafeBottom=safeBottom;game.portrait=portrait;
 if(recenter||newGame){game.camera=clamp(game.player.x-W*.32,0,Math.max(0,game.world.length-W));game.cameraY=verticalCameraStep(game.cameraY,game.player,{height:H,offset:worldOffset,safeTop:top,safeBottom,portrait},0,true);}
}
function resize(){
 redrawDirty=true;const box=$('game').getBoundingClientRect();if(!box.width||!box.height)return;
 portrait=box.height>box.width;
 if(portrait){W=650;H=Math.round(W*box.height/box.width);worldOffset=0;}
 else{H=720;W=Math.round(H*box.width/box.height);worldOffset=0;}
 W=Math.max(560,Math.min(W,1900));H=Math.max(500,Math.min(H,1700));if(portrait)worldOffset=Math.round(H*.76)-GROUND;
 const changed=canvas.width!==W||canvas.height!==H;if(changed){canvas.width=W;canvas.height=H}
 measureCameraReserve();applyCameraViewport(changed);
}
window.addEventListener('resize',resize,{passive:true});new ResizeObserver(resize).observe($('game'));
const cameraOverlayObserver=new ResizeObserver(()=>{measureCameraReserve();applyCameraViewport(false);redrawDirty=true;});for(const id of [...cameraOverlayIds,'controls']){const el=$(id);if(el)cameraOverlayObserver.observe(el);}
function tick(t){applyCameraViewport(false);pollController();
 const elapsed=Math.min(.09,Math.max(0,(t-last)/1000));last=t;
 if(mode==='workshop'&&workSession&&!document.hidden){if(WS.tick(workSession,elapsed))renderWorkshop();else updateWorkshop();}
 if(!paused){accumulator+=elapsed;while(accumulator>=1/60){const input=inputLatch.sample();game.step(input,1/60);process(input);if(mode==='play'&&warningCue.sample(game))sfx('warning');accumulator-=1/60;if(paused){accumulator=0;break}}}
 else accumulator=0;
 particles=particles.filter(a=>a.life>0);for(const a of particles){a.life-=elapsed;a.x+=a.vx*elapsed;a.y+=a.vy*elapsed;a.vy+=220*elapsed}
 if(!paused||redrawDirty){const objective=updateHUD();draw(objective);redrawDirty=false}requestAnimationFrame(tick);
}
resize();menu();requestAnimationFrame(tick);
})();
