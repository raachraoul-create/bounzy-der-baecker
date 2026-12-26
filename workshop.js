(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.BounzyWorkshop=e})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const option=(id,icon,label,amount='',tip='')=>({id,icon,label,amount,tip});
const choice=(title,body,scene,options,correct,tip)=>({type:'choice',title,body,scene,options,correct,tip});
const rhythm=(title,body,scene,verb,hits,period,lo,hi)=>({type:'rhythm',title,body,scene,verb,hits,period,lo,hi});
const oven=(temp,realTime,period)=>({type:'bake',title:'Goldbraun backen',body:'Im echten Rezept: '+temp+' °C Ober-/Unterhitze, '+realTime+'. Im Spiel dauert das nur wenige Sekunden. Hole das Blech im markierten goldenen Bereich heraus.',scene:'oven',verb:'Blech herausnehmen',period,lo:.65,hi:.90,hits:1});
const flour=option('flour','flour','Weizenmehl','500 g · Type 550'),sugar=option('sugar','sugar','Zucker','60 g'),salt=n=>option('salt','salt','Salz',n+' g'),yeast=n=>option('yeast','yeast','Frischhefe',n+' g'),milk=(n,temp)=>option('milk','milk','Vollmilch',n+' ml · '+temp),egg=n=>option('egg','egg','Eier',n===1?'1 Ei · Teig':'4 Eier · ca. 200 g');
const mix=(options,correct)=>({type:'collect',title:'Zutaten abwiegen',body:'Tippe auf alles, was JETZT in den Grundteig gehört. Die übrigen Zutaten brauchst du später.',scene:'bowl',options,correct,tip:'Nicht alle Rezeptzutaten gehören schon in den Grundteig.'});
const ROLLOUT=(t)=>choice('Tourierpause','Nach der '+t+'. Tour soll der Teig wieder kalt werden.','laminate',[option('quick','oven','5 Minuten warm'),option('cool','butter','30–45 Minuten kühlen'),option('oven','oven','Jetzt schon backen')],'cool','Kühle den Teig 30–45 Minuten, damit die Butterschichten erhalten bleiben.');
const proof=(body,minutes,scene='tray')=>choice('Teiglinge gehen lassen',body,scene,[option('short','oven','Sofort backen'),option('proof','yeast',minutes,'Sichtbar luftig'),option('hot','oven','Bei 60 °C erhitzen')],'proof','Abgedeckt gehen lassen, bis sichtbar luftig. Gehzeit hängt auch vom Teig ab.');
const wash=(eggMilk)=>choice('Bestreichen','Für eine schöne Farbe kommt erst jetzt der Anstrich.','tray',[option('butter','butter','Kalte Butter'),option('flour','flour','Trockenes Mehl'),option('wash','egg',eggMilk?'Ei + 1 EL Milch':'Verquirltes Ei','Vorsichtig auftragen')],'wash','Dünn bestreichen, aufgegangene Teiglinge nicht zusammendrücken.');
const temp=(n)=>choice('Ofen vorheizen','Wähle die Temperatur aus dem echten Hausrezept.','tray',[option('150','oven','150 °C'),option('180','oven','180 °C'),option('200','oven','200 °C')],String(n),n+' °C Ober-/Unterhitze ist richtig. Kinder backen nur mit einem Erwachsenen.');
const butter=(grams)=>choice('Butter einarbeiten','Der Grundteig ist glatt. Was kommt jetzt hinein?','dough',[option('cold','butter','Kalte Butter am Stück'),option('soft','butter','Weiche Butter',grams+' g · in kleinen Stücken'),option('wash','egg','Ei zum Bestreichen')],'soft','Weiche Butter nach und nach unterkneten; das macht den Teig elastisch.');
const R=[
 {name:'Buttercroissant',icon:'pastry',baked:'workshop-baked-croissant',unlock:'unlocked',pieces:12,steps:[
  mix([flour,milk(250,'kalt'),option('tour','butter','Tourierbutter','250 g · später','Die 250 g bleiben fürs Tourieren kalt und biegsam.'),yeast(10),sugar,salt(10),option('butter40','butter','Teigbutter','40 g · weich'),option('wash','egg','Ei zum Bestreichen','später','Ei und Milch werden am Ende vermischt.')],['flour','milk','yeast','sugar','salt','butter40']),
  rhythm('Glatt kneten','Drücke KNETEN, wenn der weiße Zeiger in der grünen Zone ist. Vier gute Knetbewegungen.','dough','Kneten',4,2.4,.34,.72),
  choice('Teig entspannen','Flach drücken und abdecken. Was hilft vor dem Tourieren?','dough',[option('oven','oven','Sofort in den Ofen'),option('cool','butter','1 Stunde kühlen'),option('hot','milk','1 Stunde in die Wärme')],'cool','Eine Stunde kühlen. Der Croissantteig soll nicht warm werden.'),
  choice('Butterplatte vorbereiten','Welche Butterplatte wird in den Teig eingeschlossen?','laminate',[option('melt','butter','250 g schmelzen'),option('soft','butter','40 g warm verstreichen'),option('slab','butter','250 g · 20 × 20 cm','Kalt, aber biegsam')],'slab','Teig und Butter sollen ähnlich fest sein. Butter zwischen Backpapier flach formen.'),
  rhythm('1. einfache Tour','Butter einschließen. Teig ca. 20 × 60 cm ausrollen, in Drittel falten.','laminate','Falten',1,2.45,.36,.72),ROLLOUT(1),
  rhythm('2. einfache Tour','Wieder zu ca. 20 × 60 cm ausrollen und in Drittel falten.','laminate','Falten',1,2.25,.40,.70),ROLLOUT(2),
  rhythm('3. einfache Tour','Noch einmal ausrollen und falten. Jetzt hat dein Teig drei Touren.','laminate','Falten',1,2.1,.42,.68),
  rhythm('Croissants formen','Ca. 4 mm dick ausrollen, 12 Dreiecke schneiden. Von der breiten Seite einrollen.','laminate','Rollen',3,2.2,.38,.72),
  proof('Die geformten Croissants abdecken und bei ca. 23–24 °C gehen lassen.','2–3 Stunden'),
  wash(true),temp(200),oven(200,'etwa 16–20 Minuten',5.8)
 ]},
 {name:'Butterbrioche',icon:'brioche',baked:'workshop-baked-brioche',unlock:'unlocked2',pieces:10,steps:[
  mix([flour,milk(100,'lauwarm'),yeast(15),sugar,option('butter','butter','Weiche Butter','180 g · später','Die Butter kommt erst in den glatt gekneteten Grundteig.'),salt(10),egg(4),option('wash','egg','Ei zum Bestreichen','später','Dieses Ei ist nur für den Anstrich.')],['flour','milk','yeast','sugar','salt','egg']),
  rhythm('Grundteig kneten','Vier gute Knetbewegungen, bis der Teig glatt ist.','dough','Kneten',4,2.25,.38,.72),
  butter(180),rhythm('Butter einkneten','Butter in kleinen Stücken nach und nach einarbeiten. Im echten Rezept ca. 10 Minuten weiterkneten.','dough','Einkneten',3,2.1,.40,.69),
  choice('Erste Teigruhe','Abgedeckt 60–90 Minuten anspringen lassen. Wie geht es danach weiter?','dough',[option('skip','oven','Direkt backen'),option('cool','butter','Über Nacht kühlen','Flach und abgedeckt'),option('freeze','milk','Sofort einfrieren')],'cool','Über Nacht im Kühlschrank kühlen.'),
  rhythm('Brioches formen','Teig in zehn gleich große Stücke teilen, rund formen und auf ein Backblech setzen.','rolls','Rund formen',4,2.1,.40,.68),
  proof('Die Brioches abdecken und gehen lassen.','90–150 Minuten','rolls'),
  wash(false),temp(180),oven(180,'etwa 18–23 Minuten',5.3)
 ]},
 {name:'Schokobrötchen',icon:'chocolate',baked:'workshop-baked-chocolate',unlock:'unlocked3',pieces:12,steps:[
  mix([flour,milk(250,'lauwarm'),option('choc','chocolate','Schokostückchen','150 g · später','Schokolade kommt erst am Schluss in den elastischen Teig.'),yeast(15),sugar,salt(9),egg(1),option('butter','butter','Weiche Butter','75 g · später','Butter erst nach dem Grundteig einarbeiten.'),option('wash','egg','Ei zum Bestreichen','später','Ei und Milch kommen erst auf die Teiglinge.')],['flour','milk','yeast','sugar','salt','egg']),
  rhythm('Grundteig kneten','Vier gute Knetbewegungen, bis der Teig glatt ist.','dough','Kneten',4,2.1,.40,.68),
  butter(75),rhythm('Butter einkneten','Butter in kleinen Stücken unterkneten, bis der Teig elastisch wird.','dough','Einkneten',3,2.0,.41,.67),
  choice('Schokolade dazu','Der Teig ist elastisch. Was kommt jetzt hinein?','dough',[option('wrong','oven','Schokolade schmelzen'),option('chip','chocolate','Schokostücke','150 g · backfest'),option('wash','egg','Ei zum Bestreichen')],'chip','Backfeste Schokostückchen nur kurz unterkneten, damit sie ganz bleiben.'),
  choice('Teigruhe','Abgedeckt an einem passenden Ort gehen lassen. Wähle die richtige Zeit.','dough',[option('skip','oven','Sofort formen'),option('wait','yeast','60–90 Minuten','Volumen sichtbar größer'),option('freeze','butter','Teig einfrieren')],'wait','Lass den Teig sichtbar an Volumen gewinnen.'),
  rhythm('Schokobrötchen formen','12 gleich große Stücke (etwa 90 g) abteilen, rund formen und mit Abstand auf ein Blech setzen.','rolls','Rund formen',4,1.95,.42,.67),
  proof('Die Schokobrötchen abgedeckt gehen lassen.','45–60 Minuten','rolls'),
  wash(true),temp(180),oven(180,'etwa 18–22 Minuten',5.0)
 ]}
];
function available(book,index){return Number.isInteger(index)&&index>=0&&index<R.length&&book?.[R[index].unlock]===true;}
function create(index){if(!Number.isInteger(index)||!R[index])return null;return {index,step:0,correct:[],hits:0,errors:0,elapsed:0,active:false,paused:false,message:'',tone:'neutral',done:false,flash:null};}
function current(s){return s&&!s.done?R[s.index]?.steps[s.step]||null:null;}
function advance(s){s.step++;s.correct=[];s.hits=0;s.elapsed=0;s.active=false;s.paused=false;s.flash=null;s.done=s.step>=R[s.index].steps.length;return true;}
function choose(s,id){const st=current(s);if(!st||s.paused||!['collect','choice'].includes(st.type))return false;
 const opt=st.options.find(o=>o.id===id);if(!opt)return false;
 if(st.type==='collect'&&s.correct.includes(id))return false;
 if(st.type==='collect'&&st.correct.includes(id)){s.correct.push(id);s.flash=opt.icon;s.tone='good';s.message=opt.label+' ist in der Schüssel.';if(s.correct.length===st.correct.length){advance(s);s.message='Grundteig vollständig!';}return true;}
 if(st.type==='choice'&&st.correct===id){advance(s);s.tone='good';s.message=st.tip;return true;}
 s.errors++;s.tone='bad';s.message=opt.tip||st.tip||'Nochmal überlegen!';s.flash=null;return true;}
function position(s){const st=current(s);if(!st||!['rhythm','bake'].includes(st.type))return 0;
 const v=s.elapsed/st.period;return st.type==='bake'?clamp(v,0,1):1-Math.abs((v%2)-1);}
function inZone(s){const st=current(s);if(!st)return false;const p=position(s);return s.active&&!s.paused&&p>=st.lo&&p<=st.hi;}
function action(s){const st=current(s);if(!st||s.paused||!['rhythm','bake'].includes(st.type))return false;
 if(!s.active){s.active=true;s.elapsed=0;s.tone='neutral';s.message=st.type==='bake'?'Backvorgang läuft. Warte auf GOLD.':'Warte auf GRÜN, dann antippen.';return true;}
 if(inZone(s)){s.hits++;s.tone='good';s.message=st.type==='bake'?'Goldbraun und fertig!':'Guter Rhythmus! '+s.hits+'/'+st.hits;s.elapsed=0;if(s.hits>=st.hits){advance(s);}return true;}
 s.errors++;s.tone='bad';s.message=st.type==='bake'?'Zu früh herausgenommen. Versuche diese Backphase erneut.':'Knapp daneben! Warte auf die grüne Zone.';s.elapsed=0;if(st.type==='bake')s.active=false;return true;}
function tick(s,dt){const st=current(s);if(!st||!s.active||s.paused||!['rhythm','bake'].includes(st.type)||!Number.isFinite(dt)||dt<=0)return false;s.elapsed+=Math.min(.1,dt);
 if(st.type==='bake'&&s.elapsed>=st.period){s.errors++;s.active=false;s.elapsed=0;s.message='Zu lange im Spielofen! Noch einmal versuchen.';s.tone='bad';return true;}return false;}
function pause(s,yes){if(!s||s.done)return false;s.paused=!!yes;return true;}
function grade(s){if(!s?.done)return null;return s.errors===0?'Gold':s.errors<=3?'Silber':'Bronze';}
return {RECIPES:R,available,create,current,choose,position,inZone,action,tick,pause,grade};
});
