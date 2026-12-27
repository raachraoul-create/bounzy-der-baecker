(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.BounzyProgress=e})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SCHOOL='bounzy.school.v1',COUNT=76,MASTER_COUNT=14;
function integer(value,max){return Number.isFinite(value)?Math.min(max,Math.max(0,Math.floor(value))):0}
function sanitizeSchool(list){return Array.isArray(list)?[...new Set(list.filter(n=>Number.isInteger(n)&&n>=0&&n<4))].sort((a,b)=>a-b):[];}
function readSchool(storage){try{let x=JSON.parse(storage.getItem(SCHOOL)||'null');return x?.version===1?sanitizeSchool(x.done):[]}catch(_){return []}}
function markSchool(storage,index){if(!Number.isInteger(index)||index<0||index>=4)return false;const prev=readSchool(storage);if(prev.includes(index))return true;try{storage.setItem(SCHOOL,JSON.stringify({version:1,done:sanitizeSchool([...prev,index])}));return true;}catch(_){return false}}
function derive(book={},save=null,records={},school=[],world=null){
 const chapters=[
  {name:'Buttercroissant',icon:'pastry',total:6,ingredients:5,from:0,done:integer(book.highest,5),earned:book.unlocked===true},
  {name:'Butterbrioche',icon:'brioche',total:4,ingredients:3,from:6,done:integer(book.highest2,3),earned:book.unlocked2===true},
  {name:'Schokobrötchen',icon:'chocolate',total:4,ingredients:3,from:10,done:integer(book.highest3,3),earned:book.unlocked3===true},
  {name:'Éclairs',icon:'eclair',total:4,ingredients:3,from:14,done:integer(book.highest4,3),earned:book.unlocked4===true},
  {name:'Quetschentaart',icon:'tart',total:4,ingredients:3,from:18,done:integer(book.highest5,3),earned:book.unlocked5===true},
  {name:'Zimtschnecken',icon:'cinnamonroll',total:4,ingredients:3,from:22,done:integer(book.highest6,3),earned:book.unlocked6===true},
  {name:'Mandelbrétzel',icon:'bretzel',total:4,ingredients:3,from:26,done:integer(book.highest7,3),earned:book.unlocked7===true},
  {name:'Macarons',icon:'macaron',total:4,ingredients:3,from:30,done:integer(book.highest8,3),earned:book.unlocked8===true},
  {name:'Sauerteigbrot',icon:'bread',total:4,ingredients:3,from:34,done:integer(book.highest9,3),earned:book.unlocked9===true},
  {name:'Schoko-Kirsch-Torte',icon:'cake',total:4,ingredients:3,from:38,done:integer(book.highest10,3),earned:book.unlocked10===true},
  {name:'Dreikönigskuchen',icon:'galette',total:4,ingredients:3,from:42,done:integer(book.highest11,3),earned:book.unlocked11===true},
  {name:'Craquelin-Éclairs',icon:'craquelin-eclair',total:5,ingredients:4,from:46,done:integer(book.highest12,4),earned:book.unlocked12===true},
  {name:'Tarte au citron',icon:'citron',total:5,ingredients:4,from:51,done:integer(book.highest13,4),earned:book.unlocked13===true},
  {name:'Wiener Apfelstrudel',icon:'strudel',total:5,ingredients:4,from:56,done:integer(book.highest14,4),earned:book.unlocked14===true},
  {name:'Bienenstich',icon:'bienen',total:5,ingredients:4,from:61,done:integer(book.highest15,4),earned:book.unlocked15===true},
  {name:'Körnerbrötchen',icon:'grain-rolls',total:5,ingredients:4,from:66,done:integer(book.highest16,4),earned:book.unlocked16===true},
  {name:'Laugenbrezeln',icon:'pretzel',total:5,ingredients:4,from:71,done:integer(book.highest17,4),earned:book.unlocked17===true},
 ].map(x=>{const ingredientDone=x.earned?x.ingredients:x.done,done=ingredientDone+(x.earned?1:0);let wheat=0;
  for(let n=x.from;n<x.from+ingredientDone;n++)wheat+=integer(book.stamps?.[n],3);
  return {...x,done,wheat,wheatMax:x.ingredients*3};});
 let medals=[0,0,0,0];for(let n=0;n<MASTER_COUNT;n++){const m=records?.[n]?.medal;if(Number.isInteger(m)&&m>=1&&m<=3)medals[m]++}
 const schoolDone=sanitizeSchool(school),stage=Number.isInteger(save?.stage)&&save.stage>=0&&save.stage<COUNT?save.stage:null;let current=null;
 if(stage!==null&&!save.complete&&world){let total=Array.isArray(world.items)?world.items.length:0,taken=0;
  if(save.mid?.stage===stage&&Array.isArray(save.mid.items)&&Array.isArray(world.items)){const ids=new Set(world.items.map(i=>i.id));taken=new Set(save.mid.items.filter(id=>ids.has(id))).size;}
  current={stage,title:world.name,final:!!world.final,total,taken,score:integer(save.score,Number.MAX_SAFE_INTEGER)};if(Array.isArray(world.stations)){const ids=new Set(world.stations.map(s=>s.id));current.stations={total:ids.size,done:new Set((Array.isArray(save.mid?.finishedStations)?save.mid.finishedStations:[]).filter(id=>ids.has(id))).size};}}
 return {chapters,worlds:chapters.reduce((n,x)=>n+x.done,0),recipes:chapters.filter(x=>x.earned).length,wheat:chapters.reduce((n,x)=>n+x.wheat,0),wheatMax:chapters.reduce((n,x)=>n+x.wheatMax,0),medals,medalCount:medals[1]+medals[2]+medals[3],schoolDone,current};
}
return {SCHOOL,readSchool,markSchool,derive};
});
