(function(root,factory){const e=factory(typeof module==='object'?require('./engine'):root.BounzyEngine);if(typeof module==='object')module.exports=e;else root.BounzyDelivery=e})(typeof globalThis!=='undefined'?globalThis:this,function(E){
'use strict';
const KEY='bounzy.delivery.v1';
const ROUTES=[
 {name:'Frühstück im Dorf',product:'Buttercroissants',icon:'workshop-baked-croissant',stage:0,ids:[1,3,4],labels:['Frühstück am Garten','Hofladen','Dorfbäckerei'],gold:29,silver:46,limit:80,
  intro:'Drei Frühstücksbestellungen: zuerst am niedrigen Steinpodest, dann über zwei Flüsse bis zum Dorf.'},
 {name:'Die Brioche-Tour',product:'Butterbrioches',icon:'workshop-baked-brioche',stage:6,ids:[2,3,5,8,9,11,14],labels:['Balkon-Café','Gutshof','Obststand','Marktstand','Mühlen-Café','Turmterrasse','Brioche-Haus'],gold:75,silver:110,limit:170,
  intro:'Sieben Bestellungen auf einer langen Strecke. Einige Abnehmer warten weit oben. Nutze echte Aufzüge, springe über Flüsse und weiche dem Gebäck aus.'},
 {name:'Meisterexpress',product:'Schokobrötchen',icon:'workshop-baked-chocolate',stage:12,ids:[2,3,4,7,9,10,11,12,14,16,18,20,22,23],labels:['Wintergarten','Fluss-Café','Turmzimmer','Marktbrunnen','Kakao-Hof','Mühlentor','Brückenbäcker','Korb-Aufzug','Dachterrasse','Kakao-Loge','Marktbalkon','Hof-Empore','Hohe Schokostube','Schokoladenhaus'],gold:124,silver:160,limit:235,
  intro:'Vierzehn Adressen, zwölf Flüsse und hohe Plattformen. Dampf, Förderbänder, Mehlsperren und Blech-Brioche kosten Zeit. Der härteste Auslieferungsauftrag!'}
];
const GRADES=['','Bronze','Silber','Gold'];
function validRecord(v){if(!v||!Number.isInteger(v.medal)||v.medal<1||v.medal>3||!Number.isFinite(v.seconds)||v.seconds<0||v.seconds>400||!Number.isFinite(v.fastest)||v.fastest<0||v.fastest>v.seconds)return null;return {medal:v.medal,seconds:v.seconds,fastest:v.fastest,damage:Math.max(0,Math.min(99,Math.floor(Number(v.damage)||0))),hearts:Math.max(0,Math.min(3,Math.floor(Number(v.hearts)||0)))};}
function read(storage){const records={};try{const v=JSON.parse(storage.getItem(KEY)||'null');if(v?.version===1&&v.records&&typeof v.records==='object')for(let i=0;i<ROUTES.length;i++){const r=validRecord(v.records[i]);if(r)records[i]=r;}}catch(_){}return records;}
function available(records,index){return Number.isInteger(index)&&index>=0&&index<ROUTES.length&&(index===0||!!records[index-1]);}
function create(index){
 if(!Number.isInteger(index)||index<0||index>=ROUTES.length)throw Error('invalid delivery route');
 const def=ROUTES[index],game=new E.Game(def.stage,0),w=game.world;E.removeCampaignMovement(w);
 const stations=def.ids.map((id,i)=>{const item=w.items.find(q=>q.id===id);if(!item)throw Error('delivery station missing');const support=item.route===null?w.floor.find(f=>f.x<=item.x&&f.x+f.w>item.x):w.routes[item.route][item.tier];if(!support)throw Error('delivery station unsupported');
  return {id,index:i,label:def.labels[i],x:item.x+item.w/2,y:support.y,route:item.route,tier:item.tier,high:item.route!==null,support};});
 // Preserve all actual parts/enemies/traversal, never collect campaign
 // ingredients or use the campaign exit. No ordinary token/reward gates.
 Object.assign(w,{name:def.name,area:'BÄCKER-LIEFERDIENST',items:[],target:[],tokens:[],gate:w.length+150});game.gathered={};
 return {index,def,game,stations,next:0,hold:0,damage:0,penalty:0,finished:false,failed:false,reason:'',delivered:[],events:[]};
}
function elapsed(run){return run?Math.round((run.game.clock+run.penalty)*100)/100:0;}
function remain(run){return run?Math.max(0,run.def.limit-elapsed(run)):0;}
function observe(run,e){if(!run||run.finished||run.failed)return;if(e.type==='hurt'){run.damage++;run.penalty+=4;run.hold=0;run.events.push({type:'penalty',amount:4});}if(e.type==='lost'){run.failed=true;run.reason='hearts';}}
function target(run){return run?.stations[run.next]||null;}
function standAt(p,s){return !!(p.ground&&Math.abs((p.y+p.h)-s.support.y)<4&&Math.abs(p.x+p.w/2-s.x)<=51&&Math.abs(p.vx)<=100);}
function update(run,dt=1/60){
 if(!run||run.finished||run.failed)return;
 if(remain(run)<=0){run.failed=true;run.reason='time';return;}
 const s=target(run);if(!s)return;
 // A station must be physically reached and the courier must briefly stop.
 // A high stop follows the real supporting platform, never only its x.
 s.y=s.support.y;
 if(!standAt(run.game.player,s)){run.hold=0;return;}
 run.hold=Math.min(.38,run.hold+dt);
 if(run.hold+.00001<.38)return;
 run.delivered.push(s.id);run.events.push({type:'drop',station:s,done:run.next+1});run.next++;run.hold=0;
 if(run.next===run.stations.length){run.finished=true;run.game.mode='clear';}
}
function grade(run){if(!run?.finished||run.failed)return null;const t=elapsed(run),hearts=run.game.player.hearts,medal=t<=run.def.gold&&run.damage===0?3:t<=run.def.silver&&hearts>=2?2:1;
 return {index:run.index,medal,seconds:t,fastest:t,damage:run.damage,hearts};}
function save(storage,result){if(!Number.isInteger(result?.index)||result.index<0||result.index>=ROUTES.length)return {saved:false,best:null};const e=validRecord(result);if(!e)return{saved:false,best:null};const records=read(storage),old=records[result.index];
 if(!available(records,result.index))return{saved:false,best:null};const best=old&&(old.medal>e.medal||old.medal===e.medal&&old.seconds<=e.seconds)?{...old,fastest:Math.min(old.fastest,e.seconds)}:{...e,fastest:Math.min(old?.fastest??e.seconds,e.seconds)};
 records[result.index]=best;try{storage.setItem(KEY,JSON.stringify({version:1,records}));return {saved:true,best};}catch(_){return {saved:false,best};}}
function instruction(run){const s=target(run);if(!s)return 'Alle Bestellungen ausgeliefert!';if(run.hold>0)return 'Kurz stehen bleiben · Übergabe läuft…';return 'Bestellung '+(run.next+1)+'/'+run.stations.length+' · '+s.label+(s.high?' oben':'')+' · stehen bleiben!';}
function format(t){const s=Math.max(0,Math.ceil(Number(t)||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
return {KEY,ROUTES,GRADES,read,available,create,elapsed,remain,observe,target,standAt,update,grade,save,instruction,format};
});
