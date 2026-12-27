(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.BounzyTrophies=e})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='bounzy.trophies.v1',COUNT=76;
const CHAPTERS=[['Croissants',0,6],['Brioche',6,10],['Schokobrötchen',10,14],['Éclairs',14,18],['Quetschentaart',18,22],['Zimtschnecken',22,26],['Mandelbrétzel',26,30],['Macarons',30,34],['Sauerteigbrot',34,38],['Schoko-Kirsch-Torte',38,42],['Dreikönigskuchen',42,46],['Craquelin-Éclairs',46,51],['Tarte au citron',51,56],['Apfelstrudel',56,61],['Bienenstich',61,66],['Körnerbrötchen',66,71],['Laugenbrezeln',71,76]];
// Minutes calibrated against actual full fresh 7.0 campaign route inputs;
// leave time for optional collection detours; timer advances only simulated play.
const LIMITS=[30,45,50,60,70,42,85,110,110,54,125,125,140,68,105,155,165,83,115,170,185,83,145,165,185,95,175,205,205,105,215,240,265,115,225,250,280,120,240,280,305,130,300,330,365,145,340,380,405,430,155,410,440,460,480,165,440,470,490,515,180,470,495,530,555,200,510,550,575,610,215,440,450,470,510,190];
const GOALS=[{id:'clear',bit:1,icon:'🏆',name:'Geschafft'},{id:'survive',bit:2,icon:'♥',name:'Ohne Tod'},{id:'speed',bit:4,icon:'⏱',name:'Schnell'},{id:'collection',bit:8,icon:'✦',name:'Sammler'},{id:'perfect',bit:16,icon:'★',name:'Meisterbäcker'}];
function stageValid(n){return Number.isInteger(n)&&n>=0&&n<COUNT}
function finished(book,n){if(!stageValid(n)||!book)return false;const i=CHAPTERS.findIndex(c=>n>=c[1]&&n<c[2]);const [,start,end]=CHAPTERS[i],h=i===0?'highest':'highest'+(i+1),u=i===0?'unlocked':'unlocked'+(i+1);return n===end-1?book[u]===true:book[u]===true||Number(book[h]||0)>n-start;}
function isFinal(stage){return CHAPTERS.some(c=>stage===c[2]-1)}
function collectionTarget(stage){return isFinal(stage)?3:3}
function limit(stage){return LIMITS[stage]||0}
function seconds(t){return Math.max(0,Math.round(Number(t)*100)/100)}
function format(t){if(!Number.isFinite(t))return '–';const n=Math.max(0,Math.floor(t));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function describe(stage){let final=isFinal(stage);return [
 'Erreiche den goldenen Ofen'+(final?' nach dem Wächter.':' mit allen nötigen Zutaten und Backstationen.'),
 'Beende einen vollständigen Lauf ohne alle Herzen zu verlieren und ohne einen Speicherpunkt-Neustart.',
 'Beende den ganzen Lauf in höchstens '+format(limit(stage))+'. Die Uhr steht in der Pause.',
 final?'Sammle alle drei Fähigkeiten: Feder, Schild und Sternmehl. Herzen sind nicht nötig.':'Sammle alle Pflichtzutaten und alle drei goldenen Ähren (auch die hohen/optionalen).',
 'Alles in demselben vollständigen Lauf: Zeitlimit, Sammlung, keine Niederlage und kein einziger Herzverlust. Ein Schildtreffer kostet kein Herz.'
 ]}
function count(mask){return GOALS.filter(g=>mask&g.bit).length}
function clean(x){if(!x||!Number.isInteger(x.mask)||x.mask<0||x.mask>31||(x.mask>0&&!(x.mask&1))||((x.mask&16)&&x.mask!==31))return null;return {mask:x.mask,fastest:Number.isFinite(x.fastest)&&x.fastest>=0&&x.fastest<=86400?seconds(x.fastest):null,bestCollection:Math.max(0,Math.min(3,Number.isInteger(x.bestCollection)?x.bestCollection:0))}}
function read(storage,book={}){const records={};try{const d=JSON.parse(storage.getItem(KEY)||'null');if(d?.version===1&&d.records&&typeof d.records==='object')for(let i=0;i<COUNT;i++){const x=clean(d.records[i]);if(x)records[i]=x}}catch(_){}
 for(let i=0;i<COUNT;i++)if(finished(book,i)){const old=records[i]||{mask:0,fastest:null,bestCollection:0},collection=!isFinal(i)&&Number(book.stamps?.[i])===3;records[i]={...old,mask:old.mask|1|(collection?8:0),bestCollection:Math.max(old.bestCollection,collection?3:0)}}
 return records;}
function create(stage,completeFromStart=true){if(!stageValid(stage))return null;return {stage,full:!!completeFromStart,elapsed:0,damage:0,deaths:0,finished:false};}
function observe(run,event){if(!run||run.finished||!event)return;if(event.type==='hurt')run.damage++;if(event.type==='lost')run.deaths++;}
function retry(run,game){if(!run||run.finished||run.stage!==game.stage||game.mode!=='lost')return false;run.elapsed+=game.clock;return true}
function elapsed(run,game){return seconds((run?.elapsed||0)+(game?.clock||0))}
function collectCount(game){return game.world.final?new Set(game.world.powerups.filter(p=>p.taken&&['feather','shield','star'].includes(p.key)).map(p=>p.key)).size:game.tokenCount}
function result(run,game){if(!run||run.finished||run.stage!==game.stage||!stageValid(run.stage))return null;const boss=game.world.final;
 if(boss?game.mode!=='recipe'||!game.world.boss?.done||game.world.boss.hp!==0:game.mode!=='clear'||!game.ready||game.amount!==game.total)return null;
 const t=elapsed(run,game),g=collectCount(game),all=g>=collectionTarget(run.stage),onTime=run.full&&t<=limit(run.stage),alive=run.full&&run.deaths===0;
 let mask=1;if(alive)mask|=2;if(onTime)mask|=4;if(all)mask|=8;if(alive&&onTime&&all&&run.damage===0)mask|=16;
 return {stage:run.stage,mask,seconds:t,full:run.full,damage:run.damage,deaths:run.deaths,collection:g,hearts:game.player.hearts};
}
function save(storage,book,out){if(!out||!stageValid(out.stage)||!Number.isInteger(out.mask)||!(out.mask&1)||out.mask>31||((out.mask&16)&&out.mask!==31))return null;
 const records=read(storage,book),old=records[out.stage]||{mask:0,fastest:null,bestCollection:0},v={mask:old.mask|out.mask,fastest:out.full?(old.fastest===null?out.seconds:Math.min(old.fastest,out.seconds)):old.fastest,bestCollection:Math.max(old.bestCollection,out.collection)};records[out.stage]=v;
 const fresh=v.mask&~old.mask;try{storage.setItem(KEY,JSON.stringify({version:1,records}));return {saved:true,best:v,fresh}}catch(_){return {saved:false,best:old,fresh:0}}}
return {KEY,COUNT,CHAPTERS,LIMITS,GOALS,finished,isFinal,collectionTarget,limit,format,describe,count,read,create,observe,retry,elapsed,collectCount,result,save};
});
