(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.BounzyBacklab=v})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='bounzy.backlab.v1';
const LEVELS=[{name:'Leicht',tol:2.5,hold:1.2,rate:11},{name:'Normal',tol:1.4,hold:1.6,rate:14},{name:'Schwer',tol:.8,hold:2.2,rate:16}];
const STEPS=[{name:'Schmelzen',target:46,desc:'Erwärme die dunkle Kuvertüre gleichmäßig.'},{name:'Kristalle bilden',target:27.5,desc:'Kühle die Kuvertüre unter Rühren ab.'},{name:'Verarbeiten',target:31.5,desc:'Erwärme sanft auf die Verarbeitungstemperatur.'}];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function create(level){if(!Number.isInteger(level)||!LEVELS[level])throw Error('Ungültige Stufe');return {level,phase:0,temp:22,stable:0,time:0,mode:'hold',done:false,paused:false};}
function inZone(s){return s.phase<3&&Math.abs(s.temp-STEPS[s.phase].target)<=LEVELS[s.level].tol;}
function select(s,mode){if(!s||s.done||s.paused||s.phase>=3||!['heat','hold','cool'].includes(mode))return false;s.mode=mode;return true;}
function tick(s,dt){if(!s||s.done||s.paused||s.phase>=3)return false;dt=clamp(Number(dt)||0,0,.1);const l=LEVELS[s.level];s.time+=dt;
 // Spielsimulation: Halten modelliert ein kontrolliertes Wasserbad, weder realistische Sekunden noch Anleitung zum Erhitzen ohne Aufsicht.
 const rate=Math.abs(s.temp-STEPS[s.phase].target)<4?Math.min(l.rate,4):l.rate;const v=s.mode==='heat'?rate:s.mode==='cool'?-rate*.83:0;s.temp=clamp(s.temp+v*dt,18,55);
 if(inZone(s)&&s.mode==='hold')s.stable+=dt;else s.stable=0;
 if(s.stable+1e-8>=l.hold){s.phase++;s.stable=0;s.mode='hold';return true;}return false;
}
function mold(s){if(!s||s.done||s.paused||s.phase!==3)return false;s.done=true;s.phase=4;return true;}
function read(storage){try{const data=JSON.parse(storage.getItem(KEY)||'{}'),result={};for(let i=0;i<3;i++){let t=data[i];if(Number.isFinite(t)&&t>0&&t<86400)result[i]=t;}return result;}catch(_){return {};}}
function save(storage,s){if(!s||!s.done||s.phase!==4||!LEVELS[s.level]||!Number.isFinite(s.time)||s.time<=0)return false;const r=read(storage);r[s.level]=Math.min(r[s.level]||Infinity,Math.round(s.time*100)/100);try{storage.setItem(KEY,JSON.stringify(r));return true;}catch(_){return false;}}
return {KEY,LEVELS,STEPS,create,inZone,select,tick,mold,read,save};
});
