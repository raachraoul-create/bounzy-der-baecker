(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.BounzyMaster=e})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='bounzy.meister.v1',COUNT=14;
function available(book,stage){if(!Number.isInteger(stage)||stage<0||stage>=COUNT||!book)return false;return stage<5?stage<book.highest:stage===5?!!book.unlocked:stage<9?stage-6<book.highest2:stage===9?!!book.unlocked2:stage<13?stage-10<book.highest3:!!book.unlocked3;}
function limits(world){const gold=world.final?Math.ceil(25+world.boss.max*2.7):Math.ceil(40+world.length/100+world.items.length*2.1);return {gold,silver:Math.ceil(gold*1.35)};}
function format(t){const s=Math.max(0,Math.floor(Number(t)||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function create(stage,world){return {stage,limits:limits(world),damage:0,final:!!world.final,finished:false};}
function medal(run,game){if(!run||!game||run.stage!==game.stage||!['clear','recipe'].includes(game.mode))return null;const t=Math.max(0,Math.round(game.clock*100)/100),tokens=game.world.final?0:game.tokenCount;
 const gold=t<=run.limits.gold&&run.damage===0&&(run.final||tokens===3);
 const silver=t<=run.limits.silver&&game.player.hearts>=2&&(run.final||tokens>=2);
 return {stage:run.stage,medal:gold?3:silver?2:1,seconds:t,tokens,hearts:game.player.hearts,damage:run.damage};}
function validEntry(x){if(!x||!Number.isFinite(x.seconds)||x.seconds<0||x.seconds>86400||!Number.isInteger(x.medal)||x.medal<1||x.medal>3)return null;return {medal:x.medal,seconds:x.seconds,tokens:Math.min(3,Math.max(0,Number(x.tokens)||0)),hearts:Math.min(3,Math.max(0,Number(x.hearts)||0)),damage:Math.max(0,Math.floor(Number(x.damage)||0)),fastest:Number.isFinite(x.fastest)&&x.fastest>=0?Math.min(x.fastest,x.seconds):x.seconds};}
function read(storage){const records={};try{const data=JSON.parse(storage.getItem(KEY)||'null');if(data?.version===1&&data.records&&typeof data.records==='object')for(let i=0;i<COUNT;i++){const e=validEntry(data.records[i]);if(e)records[i]=e;}}catch(_){}return records;}
function save(storage,result){if(!Number.isInteger(result?.stage)||result.stage<0||result.stage>=COUNT)return {saved:false,best:null};const e=validEntry(result);if(!e)return{saved:false,best:null};let records=read(storage),old=records[result.stage],best;if(old&&(old.medal>e.medal||old.medal===e.medal&&old.seconds<=e.seconds))best={...old,fastest:Math.min(old.fastest,e.seconds)};else best={...e,fastest:Math.min(old?.fastest??e.seconds,e.seconds)};records[result.stage]=best;try{storage.setItem(KEY,JSON.stringify({version:1,records}));return {saved:true,best};}catch(_){return {saved:false,best};}}
const names=['','Bronze','Silber','Gold'];
return {KEY,available,limits,format,create,medal,read,save,names};
});
