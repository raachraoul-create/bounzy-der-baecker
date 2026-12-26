(function(root,factory){const e=factory(typeof module==='object'?require('./engine'):root.BounzyEngine);if(typeof module==='object')module.exports=e;else root.BounzySchool=e})(typeof globalThis!=='undefined'?globalThis:this,function(E){
'use strict';
const {Game,GROUND,PLAYER}=E;
const LESSONS=[
 {icon:'▲',name:'Laufen und springen',detail:'Laufe nach rechts zur Milch. Drücke SPRUNG, um auf die niedrige Plattform zu kommen.',goal:'Sammle die Milch auf der Plattform.',done:'Du kannst laufen, springen und eine Zutat einsammeln!'},
 {icon:'✦',name:'Mehl-Angriff',detail:'Halte ANGRIFF oder X gedrückt. Triff das Gebäck mit der Mehlwolke, ohne es nur von oben zu berühren.',goal:'Triff das Gebäck mit einem Mehl-Angriff.',done:'Der Mehl-Angriff hat das Gebäck wirklich betäubt!'},
 {icon:'↟',name:'Doppelsprung',detail:'Hol zuerst die Feder. Springe, lass die Sprungtaste kurz los und drücke SPRUNG in der Luft ein zweites Mal.',goal:'Mit Doppelsprung die hohe Butter erreichen.',done:'Dein zweiter Sprung hat dich zur hohen Zutat gebracht!'},
 {icon:'◆',name:'Ofenwächter',detail:'Gelb: Rolle überspringen, Dampfmarkierung verlassen. Blau: am Boden bleiben. Nur bei goldener Öffnung ANGRIFF halten.',goal:'Triff den geöffneten Übungswächter dreimal, dann zum Ofen.',done:'Du hast den Übungswächter bezwungen und die Tür erreicht!'}
];
function create(index){
 if(!Number.isInteger(index)||index<0||index>=LESSONS.length)throw Error('invalid lesson');
 let g=new Game(index===3?5:0,0),w=g.world,p=g.player;
 if(index===3){
  w.name='Übungswächter';w.area='BACKSCHULE · WÄCHTER';w.boss.hp=w.boss.max=3;w.recipe='training';p.x=w.boss.x-335;p.checkpoint=p.x;p.powers.feather=p.powers.star=p.powers.shield=true;p.extraJump=true;
  w.powerups=[];g.stageStartScore=0;g.camera=0;
 }else{
  const width=1500;Object.assign(w,{name:LESSONS[index].name,area:'BACKSCHULE',theme:'golden',length:width,floor:[{x:0,y:GROUND,w:width,h:231,type:'ground'}],gaps:[],platforms:[],routes:[],items:[],target:[],powerups:[],enemies:[],drones:[],tokens:[],ferries:[],lifts:[],conveyors:[],vents:[],checkpoints:[],boss:null,final:false,gate:width+200,expansion:0});g.gathered={};
  if(index===0){const tile={x:430,y:GROUND-120,w:200,h:54,type:'platform',oneway:true,route:0,tier:0};w.platforms.push(tile);w.routes.push([tile]);w.items.push({id:0,key:'milk',x:510,y:tile.y-60,w:50,h:60,taken:false,route:0,tier:0});w.target=[['milk',1]];g.gathered={milk:0};}
  if(index===1){w.enemies.push({kind:'brioche',id:9001,x:420,y:GROUND-58,w:70,h:58,left:410,right:530,dir:1,speed:45,stun:0});}
  if(index===2){const tile={x:500,y:GROUND-285,w:240,h:54,type:'platform',oneway:true,route:0,tier:0};w.platforms.push(tile);w.routes.push([tile]);w.items.push({id:0,key:'butter',x:590,y:tile.y-60,w:50,h:60,taken:false,route:0,tier:0});w.target=[['butter',1]];w.powerups.push({key:'feather',x:180,y:GROUND-58,w:48,h:52,taken:false});g.gathered={butter:0};}
 }
 return {index,game:g,jumped:false,feather:false,double:false,stunned:false,bossHits:0,finished:false};
}
function observe(s,e){if(!s||s.finished)return false;
 if(e.type==='jump')s.jumped=true;if(e.type==='power'&&e.key==='feather')s.feather=true;if(e.type==='doubleJump')s.double=true;if(e.type==='stun'&&e.source==='pulse')s.stunned=true;if(e.type==='bossHit')s.bossHits++;
 if(s.index===0&&e.type==='collect'&&e.key==='milk'&&s.jumped)s.finished=true;
 if(s.index===1&&s.stunned)s.finished=true;
 if(s.index===2&&e.type==='collect'&&e.key==='butter'&&s.double&&s.feather)s.finished=true;
 if(s.index===3&&e.type==='recipe'&&s.bossHits>=3&&s.game.world.boss.done)s.finished=true;
 return s.finished;
}
function instruction(s){if(!s)return'';if(s.index===0)return s.jumped?'Lande auf der Plattform und sammle die Milch.':'▶ Laufen, dann ▲ springen!';if(s.index===1)return '✦ ANGRIFF oder X halten – Mehlwolke trifft Gebäck!';if(s.index===2)return !s.feather?'▶ Hol zuerst die Feder.':!s.double?'▲ Springen und SPRUNG in der Luft nochmal drücken!':'↟ Sammle jetzt die hohe Butter.';if(s.game.world.boss.done)return '✓ Zum goldenen Ofen gehen!';if(s.game.world.boss.open)return '✦ Jetzt ANGRIFF gedrückt halten!';return 'Warte auf Gold – Warnung lesen und ausweichen.';}
return {LESSONS,create,observe,instruction};
});
