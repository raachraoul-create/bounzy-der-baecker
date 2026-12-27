(function(root,factory){const e=factory(typeof module==='object'?require('./engine'):root.BounzyEngine);if(typeof module==='object')module.exports=e;else root.BounzyPuzzles=e})(typeof globalThis!=='undefined'?globalThis:this,function(E){
'use strict';
const KEY='bounzy.puzzles.v1',G=E.GROUND;
const ROOMS=[
 {name:'Die Zugbrücke',desc:'Zwei Hebel. Öffne zuerst die echte Brücke, dann das Tor auf dem hohen Weg.',stage:4,length:2180,exit:2010,gaps:[[740,1170]],gold:16,silver:30,
  platforms:[{x:1320,y:G-121,w:180,h:54}],levers:[{id:'bridge',label:'Brücke',x:355,y:G,effects:['bridge']},{id:'door',label:'Tor',x:1410,y:G-121,effects:['gate']}],
  mechanisms:[{id:'bridge',kind:'bridge',x:724,y:G+1,w:462,h:32},{id:'gate',kind:'gate',x:1780,y:0,w:65,h:G}]},
 {name:'Die Mühlenmaschine',desc:'Drei Hebel. Schalte den Aufzug ein, fahre wirklich hinauf und öffne die Flussbrücke. Dann entriegle das letzte Tor.',stage:10,length:2800,exit:2670,gaps:[[1550,1980]],gold:23,silver:40,
  platforms:[{x:860,y:G-325,w:285,h:53}],levers:[{id:'lift',label:'Aufzug',x:355,y:G,effects:['lift']},{id:'bridge',label:'Brücke',x:1000,y:G-325,effects:['bridge']},{id:'door',label:'Tor',x:2310,y:G,effects:['gate']}],
  mechanisms:[{id:'lift',kind:'lift',x:640,w:150,low:G-55,high:G-325,period:6.5},{id:'bridge',kind:'bridge',x:1534,y:G+1,w:462,h:32},{id:'gate',kind:'gate',x:2490,y:0,w:68,h:G}],
  vents:[{x:1340,y:G-146,w:62,h:146,phase:.5}]},
 {name:'Die vier Ofen-Siegel',desc:'Vier Siegel in Back-Reihenfolge: Mehl → Butter → Hefe → Salz. Der erste Hebel ist weit oben rechts, Butter links. Kehre wirklich zurück, dann öffnet sich die Brücke. Fahr auf den Aufzug und entriegle den letzten Ausgang. Nach Hefe hast du acht aktive Spielsekunden für Salz. Wenn du es nicht schaffst, darfst du Hefe erneut betätigen; Brücke und Aufzug bleiben offen.',stage:12,length:3540,exit:3400,gaps:[[1600,2050]],gold:35,silver:60,timed:8,
  platforms:[{x:660,y:G-117,w:150,h:54},{x:830,y:G-231,w:150,h:54},{x:1015,y:G-345,w:260,h:54},{x:2435,y:G-228,w:235,h:54}],
  levers:[{id:'mehl',label:'Mehl',x:1160,y:G-345,effects:[]},{id:'butter',label:'Butter',x:430,y:G,effects:['bridge','lift','gateA']},{id:'hefe',label:'Hefe',x:2550,y:G-228,effects:[]},{id:'salz',label:'Salz',x:2950,y:G,effects:['gate']}],
  mechanisms:[{id:'gateA',kind:'gate',x:1500,y:0,w:65,h:G},{id:'bridge',kind:'bridge',x:1584,y:G+1,w:482,h:32},{id:'lift',kind:'lift',x:2240,w:150,low:G-55,high:G-228,period:5.9},{id:'gate',kind:'gate',x:3190,y:0,w:65,h:G}],
  vents:[{x:2790,y:G-146,w:62,h:146,phase:1.2}]}
];
const MEDALS=['','Bronze','Silber','Gold'];
function valid(v){if(!v||!Number.isInteger(v.medal)||v.medal<1||v.medal>3||!Number.isFinite(v.seconds)||v.seconds<0||v.seconds>86400||!Number.isFinite(v.fastest)||v.fastest<0||v.fastest>v.seconds)return null;return {medal:v.medal,seconds:v.seconds,fastest:v.fastest,errors:Math.max(0,Math.floor(Number(v.errors)||0)),damage:Math.max(0,Math.floor(Number(v.damage)||0))};}
function read(storage){const records={};try{const v=JSON.parse(storage.getItem(KEY)||'null');if(v?.version===1&&v.records&&typeof v.records==='object')for(let i=0;i<ROOMS.length;i++){const r=valid(v.records[i]);if(r)records[i]=r;}}catch(_){}return records;}
function available(records,index){return Number.isInteger(index)&&index>=0&&index<ROOMS.length&&(index===0||!!records[index-1]);}
function create(index){
 if(!Number.isInteger(index)||index<0||index>=ROOMS.length)throw Error('invalid puzzle room');
 const def=ROOMS[index],game=new E.Game(def.stage,0),w=game.world;E.removeCampaignMovement(w);const floor=[];let x=0;
 for(const [a,b] of def.gaps){floor.push({x,y:G,w:a-x,h:231,type:'ground'});x=b;}floor.push({x,y:G,w:def.length-x,h:231,type:'ground'});
 const platforms=def.platforms.map(p=>({...p,type:'platform'}));
 const mechanisms=def.mechanisms.map(v=>{const m={...v,open:false,body:null};if(m.kind==='gate'){m.body={x:m.x,y:m.y,w:m.w,h:m.h,type:'puzzleGate',id:m.id};platforms.push(m.body);}return m;});
 const levers=def.levers.map((s,i)=>({...s,index:i,on:false,effects:[...s.effects]}));const vents=(def.vents||[]).map(v=>({...v,danger:false,flight:'cool',noticed:false}));
 Object.assign(w,{name:def.name,area:'RÄTSELWERKSTATT',length:def.length,initialLength:def.length,gaps:def.gaps.map(a=>[...a]),floor,platforms,items:[],target:[],routes:[],powerups:[],enemies:[],drones:[],tokens:[],ferries:[],lifts:[],conveyors:[],vents,checkpoints:[],shutters:[],winds:[],crumbs:[],crumbRoutes:[],boss:null,final:false,recipe:null,gate:def.length+200,expansion:0});
 game.gathered={};return {index,def,game,mechanisms,levers,next:0,errors:0,damage:0,previousAct:false,deadline:null,events:[],finished:false,failed:false};
}
function activate(run,id){
 const m=run.mechanisms.find(s=>s.id===id);if(!m||m.open)return;
 const w=run.game.world;m.open=true;
 if(m.kind==='gate'){const i=w.platforms.indexOf(m.body);if(i>=0)w.platforms.splice(i,1);}
 else if(m.kind==='bridge'){m.body={x:m.x,y:m.y,w:m.w,h:m.h,type:'bridge',oneway:true,puzzleBridge:true};w.platforms.push(m.body);}
 else if(m.kind==='lift'){m.body={id:100+run.index,type:'lift',x:m.x,w:m.w,y:m.low,h:30,low:m.low,high:m.high,period:m.period,phase:-run.game.clock/m.period,oneway:true,used:false,ridingFrom:null};w.platforms.push(m.body);w.lifts.push(m.body);}
 run.events.push({type:'mechanism',id:m.id,kind:m.kind});
}
function target(run){return run?.levers[run.next]||null;}
function nearby(run){if(!run)return null;const p=run.game.player;let best=null,min=Infinity;for(const s of run.levers){const dx=Math.abs(p.x+p.w/2-s.x);if(p.ground&&Math.abs(p.y+p.h-s.y)<5&&dx<=66&&dx<min){best=s;min=dx;}}return best;}
function observe(run,e){if(!run||run.finished||run.failed)return;if(e.type==='hurt')run.damage++;if(e.type==='lost'){run.failed=true;}}
function update(run,input={}){
 if(!run||run.finished||run.failed)return;if(run.deadline!==null&&run.game.clock>=run.deadline&&run.next===3){run.levers[2].on=false;run.next=2;run.errors++;run.deadline=null;run.events.push({type:'timerReset'});}const press=!!input.act&&!run.previousAct;run.previousAct=!!input.act;
 if(press){const s=nearby(run);if(s&&!s.on){if(s.index!==run.next){run.errors++;run.events.push({type:'wrong',wanted:target(run)?.label||'Ausgang',x:s.x,y:s.y});}else{s.on=true;run.next++;for(const id of s.effects)activate(run,id);if(run.def.timed&&s.id==='hefe')run.deadline=run.game.clock+run.def.timed;if(s.id==='salz')run.deadline=null;run.events.push({type:'lever',label:s.label,x:s.x,y:s.y,next:run.next,total:run.levers.length});}}}
 const p=run.game.player;if(run.next===run.levers.length&&run.mechanisms.every(m=>m.open)&&p.ground&&Math.abs(p.y+p.h-G)<4&&p.x+p.w>run.def.exit-30){run.finished=true;run.game.mode='clear';}
}
function grade(run){if(!run?.finished||run.failed)return null;const t=Math.round(run.game.clock*100)/100,medal=t<=run.def.gold&&run.errors===0&&run.damage===0?3:t<=run.def.silver&&run.errors<=2&&run.game.player.hearts>=2?2:1;
 return {index:run.index,medal,seconds:t,fastest:t,errors:run.errors,damage:run.damage};}
function save(storage,result){if(!Number.isInteger(result?.index)||result.index<0||result.index>=ROOMS.length)return {saved:false,best:null};const e=valid(result);if(!e)return{saved:false,best:null};const records=read(storage),old=records[result.index];if(!available(records,result.index))return {saved:false,best:null};const best=old&&(old.medal>e.medal||old.medal===e.medal&&old.seconds<=e.seconds)?{...old,fastest:Math.min(old.fastest,e.seconds)}:{...e,fastest:Math.min(old?.fastest??e.seconds,e.seconds)};records[result.index]=best;try{storage.setItem(KEY,JSON.stringify({version:1,records}));return {saved:true,best};}catch(_){return {saved:false,best};}}
function instruction(run){const s=target(run),n=nearby(run);if(run.deadline!==null&&s?.id==='salz')return 'SALZ · '+Math.max(0,Math.ceil(run.deadline-run.game.clock))+' s'+(n===s?' · jetzt ANGRIFF (X)!':' · eilen!');if(!s)return 'Alle Hebel aktiv! Zum leuchtenden Ausgang.';if(n===s)return 'Hier! '+s.label+' · ANGRIFF (X) kurz drücken.';if(n&&!n.on)return 'Das ist '+n.label+' – zuerst '+s.label+'!';return 'Hebel '+(run.next+1)+'/'+run.levers.length+' · '+s.label+' finden'+(s.y<G-20?' · oben':'')+'.';}
function format(t){const s=Math.max(0,Math.ceil(Number(t)||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
return {KEY,ROOMS,MEDALS,read,available,create,target,nearby,observe,update,grade,save,instruction,format};
});
