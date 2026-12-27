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
 ]},
 {name:'Schokoladen-Éclairs',icon:'eclair',baked:'ws-eclair-finished',unlock:'unlocked4',pieces:12,steps:[
  {type:'collect',title:'Brandteig: Flüssigkeit abwiegen',body:'Wähle die fünf Zutaten, die ZUERST gemeinsam in den Topf kommen. Mehl und Eier brauchen wir gleich danach.',scene:'kettle',options:[
   option('water','water','Wasser','125 ml'),option('milk','milk','Vollmilch','125 ml'),option('butter','butter','Butter','100 g'),option('salt','salt','Salz','2 g'),option('sugar','sugar','Zucker','5 g'),
   option('flour','flour','Weizenmehl','150 g · später','Das Mehl erst auf einmal in die kochende Flüssigkeit einrühren.'),option('egg','egg','Eier','4 · später','Eier erst nach dem Abkühlen nach und nach einarbeiten.')],correct:['water','milk','butter','salt','sugar'],tip:'Wasser, Milch, Butter, Salz und Zucker zuerst gemeinsam in den Topf.'},
  choice('Die Flüssigkeit aufkochen','Die Butter soll vollständig schmelzen. Was passiert vor dem Mehl?','kettle',[option('boil','oven','Aufkochen','Butter vollständig schmelzen'),option('cold','milk','Kalt lassen'),option('eggs','egg','Eier dazugeben')],'boil','Wasser, Milch, Butter, Salz und Zucker gemeinsam aufkochen.'),
  choice('Mehl in einem Zug','Die Flüssigkeit kocht. Wie gibst du 150 g Mehl Type 550 hinein?','brandteig',[option('all','flour','Alles auf einmal','Sofort kräftig rühren'),option('egg','egg','Mit rohen Eiern'),option('none','water','Ohne Mehl')],'all','Das gesamte Mehl sofort auf einmal einrühren.'),
  rhythm('Brandteig abbrennen','Auf mittlerer Hitze 1–2 Minuten kräftig rühren, bis ein glatter Ballen und ein dünner Belag am Topfboden entstehen. Vier gute Rührbewegungen.','brandteig','Abbrennen',4,2.1,.38,.72),
  choice('Den Teig abkühlen','Gib den Teig in eine Schüssel, damit die Eier nicht im heißen Teig stocken.','brandteig',[option('hot','oven','Sofort Eier hinein'),option('cool','butter','5–10 Minuten abkühlen'),option('long','water','Eine Nacht stehen lassen')],'cool','Teig etwa 5–10 Minuten abkühlen lassen.'),
  rhythm('Eier nach und nach','Vier verquirlte Eier (ca. 200 g ohne Schale) stehen bereit. Jeden Anteil zuerst vollständig einarbeiten; nur so viel verwenden, wie der Teig braucht. Vier gute Rührbewegungen.','brandteig','Einarbeiten',4,2.0,.39,.69),
  choice('Die V-Probe','Ist der Brandteig schon bereit zum Spritzen? Wähle das richtige Zeichen.','brandteig',[option('liquid','water','Wie Wasser vom Löffel'),option('dry','flour','Trocken und bröselig'),option('v','egg','Glänzend, dickes V','Vom Löffel fallend')],'v','Der Teig glänzt und fällt in einem dicken V vom Löffel. Dann kein weiteres Ei hinzugeben.'),
  rhythm('Éclairs aufs Blech spritzen','Mit einer großen Sterntülle zwölf Stangen von 10–12 cm Länge auf ein Backblech spritzen. Vier Spielbewegungen stehen für das ganze Blech.','eclair-raw','Spritzen',4,1.95,.40,.70),
  choice('Ofen für Brandteig vorheizen','Welche Temperatur braucht der erste Backabschnitt?','eclair-raw',[option('150','oven','150 °C'),option('190','oven','190 °C'),option('230','oven','230 °C')],'190','190 °C Ober-/Unterhitze vorheizen.'),
  {type:'dualBake',title:'Brandteig in zwei Phasen backen',body:'Echt: 15 Minuten bei 190 °C, dann 20–25 Minuten bei 170 °C. Ofen in den ersten 25 Minuten nicht öffnen. Im Spiel senkst du erst die Temperatur und holst später das Blech heraus.',scene:'eclair-oven',phases:[
    {temp:190,period:4.7,lo:.65,hi:.90,verb:'Auf 170 °C stellen',cue:'Nur Temperatur senken · Tür geschlossen'},
    {temp:170,period:5.7,lo:.65,hi:.90,verb:'Blech herausnehmen',cue:'Erst goldbraun und stabil herausnehmen'}],hits:2},
  choice('Schalen vollständig abkühlen','Die ausgebackenen Schalen sind goldbraun. Bevor du sie füllst:','shells',[option('hot','oven','Heiß füllen'),option('cool','butter','Auf einem Gitter auskühlen'),option('wet','water','Mit Wasser besprühen')],'cool','Auf einem Gitter vollständig auskühlen lassen.'),
  {type:'collect',title:'Milch und Vanille erhitzen',body:'Wähle, was zuerst gemeinsam im Topf erhitzt wird. Die Creme entsteht in zwei Schritten.',scene:'kettle',options:[option('milk','milk','Vollmilch','500 ml'),option('vanilla','vanilla','Vanille','1 Schote oder 1 TL Extrakt'),option('yolk','egg','Eigelb','4 · später','Eigelb separat mit Zucker und Stärke glattrühren.'),option('starch','starch','Maisstärke','40 g · später','Stärke separat mit Eigelb und Zucker mischen.')],correct:['milk','vanilla'],tip:'500 ml Milch mit Vanille erhitzen.'},
  {type:'collect',title:'Creme getrennt glattrühren',body:'Wähle die drei Zutaten für die separate Schüssel. Hier wird noch keine heiße Milch hineingegossen.',scene:'creme',options:[option('yolk','egg','Eigelb','4 Eigelb'),option('sugar','sugar','Zucker','80 g'),option('starch','starch','Maisstärke','40 g'),option('butter','butter','Butter','nicht für diese Creme'),option('chocolate','chocolate','Schokolade','für die Glasur')],correct:['yolk','sugar','starch'],tip:'Die vier Eigelb, 80 g Zucker und 40 g Maisstärke getrennt glattrühren.'},
  choice('Heiße Milch einarbeiten','Wie wird aus der Eigelb-Mischung eine glatte Creme ohne Klümpchen?','creme',[option('fast','milk','Alles auf einmal hineingießen'),option('slow','milk','Heiße Milch langsam einrühren','Dann zurück in den Topf'),option('raw','egg','Roh in Schalen füllen')],'slow','Heiße Milch langsam einrühren und die Mischung zurück in den Topf geben.'),
  rhythm('Vanillecreme kochen','Unter ständigem Rühren aufkochen und etwa eine Minute kochen. Vier Rührbewegungen im richtigen Takt!','creme','Rühren',4,1.9,.40,.68),
  choice('Creme kalt stellen','Die Creme ist fertig gekocht. Was kommt als Nächstes?','creme',[option('warm','oven','Warm stehen lassen'),option('cool','milk','Flach einfüllen, direkt abdecken','Rasch abkühlen, kalt stellen'),option('freeze','water','Mit Eiswasser verdünnen')],'cool','Die Creme in eine flache Schale füllen, direkt abdecken, rasch abkühlen und kalt stellen.'),
  rhythm('Éclairs füllen','Vollständig abgekühlte Schalen mit der kalten Creme füllen. Vier Spielbewegungen stehen für zwölf Éclairs.','fill','Füllen',4,1.95,.39,.70),
  {type:'collect',title:'Schokoladenglasur abwiegen',body:'Wähle die zwei Zutaten für die Glasur.',scene:'glaze',options:[option('choc','chocolate','Zartbitterschokolade','120 g'),option('cream','cream','Sahne','80 g'),option('water','water','Wasser','nicht benötigt'),option('egg','egg','Eigelb','nicht benötigt')],correct:['choc','cream'],tip:'120 g Zartbitterschokolade und 80 g Sahne.'},
  choice('Glasur glattrühren','Wie wird die Schokoladenglasur hergestellt?','glaze',[option('raw','chocolate','Ganze kalte Schokolade'),option('good','cream','Heiße Sahne über gehackte Schokolade','Dann glattrühren'),option('oven','oven','Schokolade direkt aufkochen')],'good','Schokolade fein hacken, Sahne erhitzen, darüber gießen und glattrühren.'),
  rhythm('Oberseiten glasieren','Die gefüllten Éclairs mit der Oberseite in die Glasur tauchen. Drei Spielbewegungen – kurz fest werden lassen.','glaze','Glasieren',3,1.85,.40,.70),
  choice('Frisch genießen','Die Éclairs sind mit Vanillecreme gefüllt. Wie werden sie aufbewahrt?','eclair-finished',[option('warm','oven','Warm über Nacht'),option('fridge','milk','Im Kühlschrank','Am selben Tag genießen'),option('sun','water','In der Sonne')],'fridge','Gefüllte Éclairs im Kühlschrank lagern und am selben Tag genießen. Kinder backen mit Hilfe eines Erwachsenen.')
 ]},
 {name:'Quetschentaart',icon:'tart',baked:'tart',unlock:'unlocked5',pieces:'8–10',steps:[
  {type:'collect',title:'Mürbeteig: trockene Zutaten',body:'Wähle die drei trockenen Zutaten für den Teig. Butter und Ei kommen danach.',scene:'tart-bowl',options:[option('flour','flour','Weizenmehl','250 g · Type 405 oder 550'),option('sugar','sugar','Zucker','60 g'),option('salt','salt','Salz','2 g'),option('butter','butter','Kalte Butter','125 g · gleich danach'),option('egg','egg','Ei','1 · später'),option('plum','plum','Zwetschgen','800–900 g · Belag')],correct:['flour','sugar','salt'],tip:'250 g Mehl, 60 g Zucker und 2 g Salz mischen.'},
  choice('Kalte Butter einarbeiten','Wie wird aus Mehl, Zucker und Salz ein mürber Teig?','tart-bowl',[option('melt','butter','125 g schmelzen'),option('cold','butter','125 g kalt in Würfeln','Mit den Fingern einreiben'),option('warm','milk','125 g warme Butter')],'cold','Kalte Butter rasch mit den Fingern zu feinen Streuseln einreiben.'),
  rhythm('Feine Streusel reiben','Vier kurze Reibbewegungen im richtigen Takt. Der Teig soll kalt bleiben.','tart-dough','Einreiben',4,2.1,.38,.72),
  choice('Ein Ei zusammenfügen','Was verbindet die Streusel zu einem glatten Mürbeteig?','tart-dough',[option('egg','egg','1 Ei (ca. 50 g)','Nur kurz zusammenfügen'),option('milk','milk','250 ml Milch dazu'),option('knead','flour','Zehn Minuten kräftig kneten')],'egg','Ein Ei dazugeben und nur kurz zu glattem Teig zusammenfügen.'),
  choice('Mürbeteig kalt stellen','Teig flach drücken und abdecken. Wie lange ruht er?','tart-dough',[option('warm','oven','45 Minuten ins Warme'),option('cool','butter','30–45 Minuten kühlen'),option('hot','oven','Jetzt backen')],'cool','30–45 Minuten abgedeckt im Kühlschrank kühlen.'),
  choice('Reife Zwetschgen auswählen','Für den Belag brauchen wir frisches Obst. Wähle die passende Menge und Qualität.','tart-fruit',[option('unripe','plum-unripe','800–900 g grüne, harte Früchte'),option('ripe','plum','800–900 g reife, feste Zwetschgen','Waschen'),option('tooMuch','plum','2 kg beliebiges Obst')],'ripe','800–900 g reife, feste Zwetschgen waschen.'),
  choice('Zwetschgen vorbereiten','Wie kommen die Zwetschgen auf den Boden?','tart-cut',[option('whole','plum','Ganz mit Stein'),option('half','ws-plum-half','Halbieren, entsteinen','Dicke Früchte vierteln'),option('mash','water','Alles pürieren')],'half','Halbieren und Steine entfernen. Besonders dicke Früchte vierteln. Kinder nutzen Messer nur mit Erwachsenen.'),
  choice('Form und Backofen vorbereiten','Den Backofen vorheizen und die passende Form dünn mit Butter fetten.','tart-shell',[option('small','oven','160 °C · 18-cm-Form'),option('good','oven','180 °C · 26-cm-Tarteform','Ober-/Unterhitze'),option('hot','oven','230 °C · 35-cm-Form')],'good','180 °C Ober-/Unterhitze vorheizen. Eine Tarteform Ø 26 cm dünn fetten.'),
  rhythm('Mürbeteig ausrollen','Den kalten Teig etwa 3–4 mm dick ausrollen; vier Spielbewegungen mit dem Nudelholz.','tart-dough','Rollen',4,2.05,.40,.70),
  choice('Form auslegen und einstechen','Den Boden und Rand vorbereiten, bevor der Belag hineinkommt.','tart-shell',[option('hole','water','Teig zerreißen'),option('lined','flour','Boden + 2 cm Rand','Mit Gabel einstechen'),option('skip','oven','Nur lose Teigstücke')],'lined','Boden und 2 cm hohen Rand auslegen, den Boden mit einer Gabel einstechen.'),
  choice('Noch einmal kühlen','Der Boden liegt jetzt in der Form. Wie geht es weiter?','tart-shell',[option('cool','butter','10 Minuten kühlen'),option('hot','oven','Sofort heiß belegen'),option('warm','milk','10 Minuten auf die Heizung')],'cool','Den ausgelegten Mürbeteigboden nochmals 10 Minuten kühlen.'),
  {type:'collect',title:'Belag kurz vor dem Backen mischen',body:'Zu den vorbereiteten Zwetschgen gehören jetzt Zucker nach Geschmack und Stärke. Zimt ist freiwillig und kann danach nach Wunsch dazu.',scene:'tart-cut',options:[option('sugar','sugar','Zucker','25–50 g, je nach Reife'),option('starch','starch','Maisstärke','12 g'),option('milk','milk','Vollmilch','nicht benötigt'),option('yeast','yeast','Frischhefe','nicht benötigt')],correct:['sugar','starch'],tip:'25–50 g Zucker und 12 g Maisstärke kurz vor dem Belegen zu den Früchten mischen.'},
  {type:'arrange',title:'Quetschentaart belegen',body:'Ordne die Zwetschgen mit der Schnittseite nach oben dicht im Kreis an. Beginne außen, dann fülle die Mitte. 16 Spiel-Zwetschgen stehen für alle echten Früchte. Tippe auf den markierten goldenen Platz.',scene:'tart-arrange',outer:12,inner:4,slots:16},
  oven(180,'40–45 Minuten',6.5),
  choice('Quetschentaart abkühlen lassen','Der Rand ist goldbraun und das Obst weich. Was kommt vor dem Servieren?','tart-finished',[option('eat','oven','Sofort aus der heißen Form'),option('cool','tart','Etwa 15 Minuten in der Form abkühlen','Lauwarm oder kalt genießen'),option('wet','water','Mit Wasser abkühlen')],'cool','Etwa 15 Minuten in der Form abkühlen lassen. Lauwarm oder kalt servieren. Kinder backen mit Hilfe eines Erwachsenen.')
 ]},
 {name:'Zimtschnecken',icon:'cinnamonroll',baked:'ws-cinnamon-baked',unlock:'unlocked6',pieces:12,steps:[
  mix([flour,milk(250,'lauwarm'),yeast(15),sugar,salt(8),egg(1),option('butter','butter','Weiche Butter','75 g später'),option('cinnamon','cinnamon','Zimt','10 g für Füllung')],['flour','milk','yeast','sugar','salt','egg']),
  rhythm('Grundteig kneten','Knete den Grundteig, bis er glatt ist. Vier gute Spielbewegungen.','dough','Kneten',4,2.1,.37,.70),
  butter(75),
  rhythm('Butter einkneten','75 g weiche Butter in kleinen Portionen einkneten, bis der Teig elastisch ist.','dough','Einkneten',4,2.05,.40,.70),
  choice('Erste Teigruhe','Abgedeckt gehen lassen, bis sichtbar luftig.','dough',[option('skip','oven','Direkt ausrollen'),option('wait','yeast','60–90 Minuten'),option('cold','milk','Eiswasser zugeben')],'wait','Abgedeckt 60–90 Minuten bei Raumtemperatur gehen lassen.'),
  rhythm('Teig ausrollen','Rolle den Teig auf einer leicht bemehlten Fläche zu etwa 40 × 32 cm aus.','laminate','Rollen',4,2.0,.41,.69),
  {type:'collect',title:'Zimtfüllung vorbereiten',body:'Wähle die drei Zutaten für die Füllung. Puderzucker und Milch kommen erst auf die gebackenen Schnecken.',scene:'cinnamon-fill',options:[option('butter','butter','Weiche Butter','75 g'),option('sugar','sugar','Brauner Zucker','90 g'),option('cinnamon','cinnamon','Zimt','10 g'),option('icing','sugar','Puderzucker','100 g · später'),option('milk','milk','Milch','15–20 ml · später')],correct:['butter','sugar','cinnamon'],tip:'75 g weiche Butter verstreichen, 90 g braunen Zucker und 10 g Zimt mischen und darüber verteilen.'},
  rhythm('Füllung gleichmäßig verteilen','Butter aufstreichen, Zimtzucker darauf verteilen. Nicht schmelzen.','cinnamon-fill','Verstreichen',4,2.0,.42,.71),
  choice('Richtig aufrollen','Von welcher Seite rollst du die Teigplatte auf?','cinnamon-fill',[option('short','workshop-dough','Kurze Seite'),option('long','ws-cinnamon-raw','Von der langen Seite eng aufrollen'),option('fold','workshop-dough','Nur falten')],'long','Von der langen Seite aufrollen, damit zwölf gleichmäßige Stücke entstehen.'),
  rhythm('Zwölf Schnecken abteilen','Die Teigrolle in zwölf gleich große Scheiben schneiden. Vier Spielbewegungen stehen für die zwölf Schnitte. Kinder nutzen Messer nur mit Erwachsenen.','cinnamon-cut','Abteilen',4,1.9,.41,.69),
  {type:'arrange',title:'Schnecken auf dem Blech verteilen',body:'Lege zwölf rohe Zimtschnecken mit Abstand in die gefettete Form. Tippe auf die goldenen markierten Plätze, Reihe für Reihe.',scene:'cinnamon-arrange',outer:12,inner:0,slots:12,columns:4,rows:3},
  proof('Die geschnittenen Schnecken mit Abstand in die Form legen und abdecken.','45–60 Minuten','cinnamon-cut'),
  temp(180),
  oven(180,'etwa 22–26 Minuten',6.0),
  choice('Abkühlen lassen','Die Schnecken sind goldbraun. Vor der Glasur kurz abkühlen lassen.','cinnamon-baked',[option('hot','oven','Sofort glasiert im heißen Ofen'),option('cool','cinnamonroll','Etwa 10 Minuten abkühlen'),option('water','water','Mit Wasser abkühlen')],'cool','Etwa 10 Minuten auf einem Gitter oder in der Form abkühlen lassen.'),
  {type:'collect',title:'Glasur glattrühren',body:'Wähle die zwei Zutaten für die dickflüssige Zucker-Milch-Glasur.',scene:'cinnamon-baked',options:[option('icing','sugar','Puderzucker','100 g'),option('milk','milk','Milch','15–20 ml'),option('salt','salt','Salz','8 g'),option('yeast','yeast','Hefe','15 g')],correct:['icing','milk'],tip:'Puderzucker mit 15–20 ml Milch glatt rühren.'},
  rhythm('Zimtschnecken glasieren','Die Glasur über die lauwarmen Schnecken geben. Drei gleichmäßige Spielbewegungen.','cinnamon-baked','Glasieren',3,1.9,.41,.70)
 ]}

];
function available(book,index){return Number.isInteger(index)&&index>=0&&index<R.length&&book?.[R[index].unlock]===true;}
function create(index){if(!Number.isInteger(index)||!R[index])return null;return {index,step:0,correct:[],hits:0,errors:0,elapsed:0,active:false,paused:false,message:'',tone:'neutral',done:false,flash:null, ...(index===3?{ovenPhase:0}:index>=4?{placed:[]}:{})};}
function current(s){return s&&!s.done?R[s.index]?.steps[s.step]||null:null;}
function advance(s){if(s.index===3)s.ovenPhase=0;if(s.index>=4)s.placed=[];s.step++;s.correct=[];s.hits=0;s.elapsed=0;s.active=false;s.paused=false;s.flash=null;s.done=s.step>=R[s.index].steps.length;return true;}
function choose(s,id){const st=current(s);if(!st||s.paused||!['collect','choice'].includes(st.type))return false;
 const opt=st.options.find(o=>o.id===id);if(!opt)return false;
 if(st.type==='collect'&&s.correct.includes(id))return false;
 if(st.type==='collect'&&st.correct.includes(id)){s.correct.push(id);s.flash=opt.icon;s.tone='good';s.message=opt.label+(s.index>=3?' ist bereit.':' ist in der Schüssel.');if(s.correct.length===st.correct.length){advance(s);s.message=s.index>=3?'Alle Zutaten für diesen Schritt bereit!':'Grundteig vollständig!';}return true;}
 if(st.type==='choice'&&st.correct===id){advance(s);s.tone='good';s.message=st.tip;return true;}
 s.errors++;s.tone='bad';s.message=opt.tip||st.tip||'Nochmal überlegen!';s.flash=null;return true;}
function place(s,slot){const st=current(s);if(!st||st.type!=='arrange'||s.paused||!Number.isInteger(slot)||slot<0||slot>=st.slots||s.placed.includes(slot))return false;
 if(slot!==s.placed.length){s.errors++;s.tone='bad';s.message=s.index===5?'Nimm zuerst den goldenen Platz. Deine bisherigen Schnecken bleiben liegen.':'Nimm zuerst den goldenen Platz. Deine bisherigen Früchte bleiben liegen.';return true;}
 s.placed.push(slot);s.tone='good';s.message=(s.index===5?'✓ Schnecke platziert – ':'✓ Zwetschge platziert – ')+s.placed.length+' / '+st.slots;if(s.placed.length===st.slots){advance(s);s.message=s.index===5?'✓ Zwölf Schnecken mit Abstand eingelegt!':'✓ Die Tarte ist belegt! Schnittseiten oben und schön dicht.';}return true;}
const timed=st=>!!st&&['rhythm','bake','dualBake'].includes(st.type);
function timing(s){const st=current(s);return st?.type==='dualBake'?st.phases[s.ovenPhase||0]:st;}
function position(s){const st=current(s);if(!timed(st))return 0;
 const t=timing(s),v=s.elapsed/t.period;return st.type!=='rhythm'?clamp(v,0,1):1-Math.abs((v%2)-1);}
function inZone(s){const st=current(s);if(!st)return false;const p=position(s),t=timing(s);return !!t&&s.active&&!s.paused&&p>=t.lo&&p<=t.hi;}
function action(s){const st=current(s);if(!timed(st)||s.paused)return false;
 if(st.type==='dualBake')return dualAction(s,st);
 if(!s.active){s.active=true;s.elapsed=0;s.tone='neutral';s.message=st.type==='bake'?'Backvorgang läuft. Warte auf GOLD.':'Warte auf GRÜN, dann antippen.';return true;}
 if(inZone(s)){s.hits++;s.tone='good';s.message=st.type==='bake'?'Goldbraun und fertig!':'Guter Rhythmus! '+s.hits+'/'+st.hits;s.elapsed=0;if(s.hits>=st.hits){advance(s);}return true;}
 s.errors++;s.tone='bad';s.message=st.type==='bake'?'Zu früh herausgenommen. Versuche diese Backphase erneut.':'Knapp daneben! Warte auf die grüne Zone.';s.elapsed=0;if(st.type==='bake')s.active=false;return true;}
function dualAction(s,st){
 if(!s.active){s.active=true;s.elapsed=0;s.tone='neutral';s.message='Ofen bei '+timing(s).temp+' °C läuft. Warte auf GOLD.';return true;}
 if(inZone(s)){
  if(s.ovenPhase===0){s.ovenPhase=1;s.hits=1;s.elapsed=0;s.tone='good';s.message='190 → 170 °C. Ofentür bleibt geschlossen!';return true;}
  s.tone='good';s.message='Goldbraun und stabil – jetzt auskühlen lassen!';advance(s);return true;
 }
 s.errors++;s.tone='bad';s.message=s.ovenPhase===0?'Temperatur nicht zu früh senken. Ersten Backabschnitt erneut versuchen.':'Noch zu früh herausgenommen. Den zweiten Spielabschnitt erneut versuchen.';s.active=false;s.elapsed=0;return true;
}
function tick(s,dt){const st=current(s);if(!timed(st)||!s.active||s.paused||!Number.isFinite(dt)||dt<=0)return false;s.elapsed+=Math.min(.1,dt);
 if(st.type!=='rhythm'&&s.elapsed>=timing(s).period){s.errors++;s.active=false;s.elapsed=0;s.message=st.type==='dualBake'?'Zeitfenster verpasst. Nur diesen Spiel-Backabschnitt erneut versuchen.':'Zu lange im Spielofen! Noch einmal versuchen.';s.tone='bad';return true;}return false;}
function pause(s,yes){if(!s||s.done)return false;s.paused=!!yes;return true;}
function grade(s){if(!s?.done)return null;return s.errors===0?'Gold':s.errors<=3?'Silber':'Bronze';}
return {RECIPES:R,available,create,current,choose,place,position,inZone,timing,action,tick,pause,grade};
});
