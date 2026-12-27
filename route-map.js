(function(root,factory){const x=factory();if(typeof module==='object')module.exports=x;else root.BounzyRouteMap=x;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 // Read-only view of the actual collision terrain. No guessed checkpoints,
 // duplicated recipe requirements, save writes, or shortcut/teleport actions.
 function derive(world,player,checkpoint=-1,objective=null){
  if(!world||world.final||!Array.isArray(world.floor)||!world.floor.length||!Array.isArray(world.items))return null;
  const floors=[...world.floor].sort((a,b)=>a.x-b.x),length=Math.max(1,world.length),center=clamp((Number.isFinite(player?.x)?player.x:0)+(Number.isFinite(player?.w)?player.w/2:0),0,length);
  const locate=x=>floors.findIndex(f=>x>=f.x&&x<=f.x+f.w);
  const nearest=x=>{let best=0,dist=Infinity;for(let i=0;i<floors.length;i++){const f=floors[i],d=Math.abs(x-clamp(x,f.x,f.x+f.w));if(d<dist){dist=d;best=i;}}return best;};
  let current=locate(center),inGap=current<0;if(inGap)current=nearest(center);
  const saved=world.checkpoints?.find(c=>c.id===checkpoint),savedIndex=saved?locate(saved.x+saved.w/2):-1;
  const targetX=objective?(Number.isFinite(objective.mapX)?objective.mapX:objective.key==='station'?objective.center:objective.x+(objective.w||0)/2):world.gate;
  const targetIndex=Number.isFinite(targetX)?(locate(targetX)<0?nearest(targetX):locate(targetX)):-1;
  const rows=floors.map((f,i)=>{
   const records=world.items.filter(q=>locate(q.x+q.w/2)===i),stations=(world.stations||[]).filter(s=>locate(s.center)===i),cps=(world.checkpoints||[]).filter(c=>locate(c.x+c.w/2)===i),bank=world.lateExtension?.banks?.find(b=>b.x===f.x);
   const missing={};let high=0;
   for(const q of records)if(!q.taken){const v=missing[q.key]??(missing[q.key]={key:q.key,count:0,high:0});v.count++;if(q.y+q.h<f.y-30){high++;v.high++;}}
   const taken=records.filter(q=>q.taken).length,unready=stations.filter(s=>!s.done),visited=cps.some(c=>c.active)||i===0,done=(records.length||stations.length)?taken===records.length&&unready.length===0:visited;
   return {index:i,from:f.x,to:f.x+f.w,width:f.w,kind:bank?.kind||null,label:bank?.kind==='yard'?'Backhof':bank?.kind==='hall'?'Ofenhalle':'Abschnitt '+(i+1),total:records.length,taken,high,missing:Object.values(missing),stations:stations.length,stationsDone:stations.length-unready.length,pendingStations:unready.map(s=>s.title),checkpointIds:cps.map(c=>c.id),saved:savedIndex===i,visited,done,current:current===i,target:targetIndex===i};
  });
  return {length,position:center/length,current,inGap,savedIndex,targetIndex,rows,total:world.items.length,taken:world.items.filter(q=>q.taken).length,missing:world.items.filter(q=>!q.taken).length,target:objective?(objective.key==='station'?{kind:'station',label:objective.mapLabel||objective.title}:{kind:'ingredient',key:objective.key,high:objective.y+objective.h<floors[targetIndex]?.y-30,harvest:!!objective.harvest}):{kind:'exit'},direction:Number.isFinite(targetX)&&targetX-center<-30?'left':Number.isFinite(targetX)&&targetX-center>30?'right':'here'};
 }
 return {derive};
});
