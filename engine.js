(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.BounzyEngine=e})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=1280,H=720,GROUND=579,PLAYER={w:64,h:102},SAVE='bounzy.save.v1';
const LEVELS=[
 {name:'Milchwiese',area:'BECKERICH · MORGEN',target:[['milk',5]],length:3900,gaps:[[1470,1580],[2770,2900]],theme:'morning'},
 {name:'Eier auf dem Hof',area:'BÄCKERWELT · HOF',target:[['egg',6]],length:4380,gaps:[[1380,1510],[2610,2750],[3570,3690]],theme:'sunny'},
 {name:'Butter am Fluss',area:'BÄCKERWELT · MÜHLE',target:[['butter',6]],length:4750,gaps:[[1360,1510],[2470,2630],[3670,3820]],theme:'river'},
 {name:'Mehl auf der Burg',area:'BÄCKERWELT · BURG',target:[['flour',7]],length:5150,gaps:[[1360,1520],[2320,2480],[3360,3530],[4320,4480]],theme:'castle'},
 {name:'Der Croissant-Zauber',area:'BÄCKERWELT · BACKSTUBE',target:[['sugar',3],['yeast',2],['salt',2]],length:5600,gaps:[[1310,1480],[2270,2440],[3310,3480],[4300,4475],[4800,4950]],theme:'golden'},
 {name:'Das große Ofenfinale',area:'FINALE · MEISTERBACKSTUBE',target:[],length:2620,gaps:[],theme:'final',boss:7,recipe:'croissant'},
 {name:'Brioche – Teigreise',area:'BRIOCHE · MÜHLENWEG',target:[['flour',4],['milk',3],['yeast',2]],length:5700,gaps:[[1390,1540],[2500,2670],[3700,3880],[4670,4820]],theme:'river',chapter:2},
 {name:'Brioche – Butter und Eier',area:'BRIOCHE · HÖHENWEG',target:[['egg',5],['butter',4]],length:6100,gaps:[[1330,1500],[2370,2545],[3400,3580],[4400,4580],[5230,5390]],theme:'castle',chapter:2},
 {name:'Brioche – Goldene Kruste',area:'BRIOCHE · MORGENMARKT',target:[['sugar',4],['salt',2],['egg',3]],length:6450,gaps:[[1340,1490],[2450,2620],[3520,3700],[4600,4780],[5500,5680]],theme:'sunny',chapter:2},
 {name:'Meisterprüfung Brioche',area:'BRIOCHE · FINALE',target:[],length:2820,gaps:[],theme:'final',boss:9,recipe:'brioche',chapter:2},
 {name:'Schoko – Die Teigmühle',area:'SCHOKOBRÖTCHEN · TEIGMÜHLE',target:[['flour',5],['milk',4],['yeast',3]],length:6740,gaps:[[1320,1500],[2370,2550],[3440,3630],[4530,4720],[5650,5835]],theme:'river',chapter:3},
 {name:'Schoko – Buttergasse',area:'SCHOKOBRÖTCHEN · BUTTERGASSE',target:[['butter',6],['egg',5]],length:6950,gaps:[[1310,1490],[2450,2635],[3560,3745],[4670,4860],[5800,5985]],theme:'chocolate',chapter:3},
 {name:'Schoko – Der Kakaomarkt',area:'SCHOKOBRÖTCHEN · KAKAOMARKT',target:[['chocolate',7],['sugar',3],['salt',2]],length:7200,gaps:[[1320,1500],[2400,2590],[3500,3690],[4580,4780],[5750,5945],[6400,6580]],theme:'chocolate',chapter:3},
 {name:'Der Schokoladenwächter',area:'SCHOKOBRÖTCHEN · MEISTERFINALE',target:[],length:3000,gaps:[],theme:'chocolate',boss:11,recipe:'chocolate',chapter:3},
 {name:'Éclairs – Am Kupferkessel',area:'KONDITOREI · BRANDTEIGKÜCHE',target:[['water',4],['milk',4],['butter',4],['salt',2]],length:6800,gaps:[[1430,1610],[2620,2805],[3820,4000],[4970,5165],[5910,6100]],theme:'kettle',chapter:4},
 {name:'Éclairs – Das Knetwerk',area:'KONDITOREI · MEHL UND EIER',target:[['flour',7],['egg',7]],length:7350,gaps:[[1370,1555],[2530,2720],[3730,3920],[4900,5100],[5980,6175],[6800,6990]],theme:'mix',chapter:4},
 {name:'Éclairs – Die Vanillecreme',area:'KONDITOREI · CREME UND GLASUR',target:[['milk',3],['sugar',3],['egg',3],['starch',2],['vanilla',2],['chocolate',3],['cream',2]],length:7800,gaps:[[1380,1570],[2600,2795],[3820,4015],[5030,5230],[6250,6450],[7190,7385]],theme:'salon',chapter:4},
 {name:'Der Éclairwächter',area:'KONDITOREI · MEISTERFINALE',target:[],length:3100,gaps:[],theme:'salon',boss:12,recipe:'eclair',chapter:4},
 {name:'Quetschentaart – Obstgarten',area:'QUETSCHENTAART · LËTZEBUERGER STREEUEBST',target:[['plum',18]],length:7100,gaps:[[1390,1570],[2510,2710],[3710,3900],[4850,5050],[5960,6160],[6650,6830]],theme:'orchard',chapter:5},
 {name:'Quetschentaart – Sortierhof',area:'QUETSCHENTAART · SORTIERHALLE',target:[['flour',5],['butter',5],['egg',5],['sugar',5]],length:7450,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030]],theme:'market',chapter:5},
 {name:'Quetschentaart – Tartebackstube',area:'QUETSCHENTAART · MÜRBETEIG UND FRUCHT',target:[['plum',5],['flour',3],['butter',3],['egg',2],['sugar',2],['salt',1],['starch',2]],length:8100,gaps:[[1400,1590],[2550,2750],[3730,3930],[4910,5120],[6050,6240],[6900,7100],[7560,7760]],theme:'tart-kitchen',chapter:5},
 {name:'Der Quetschenwächter',area:'QUETSCHENTAART · GROSSES MEISTERFINALE',target:[],length:3280,gaps:[],theme:'tart-arena',boss:14,recipe:'tart',chapter:5},
 {name:'Zimtschnecken – Gewürzmarkt',area:'ZIMTSCHNECKEN · GEWÜRZMARKT',target:[['flour',6],['milk',5],['yeast',3],['cinnamon',5]],length:7900,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7300,7490]],theme:'cinnamon-market',chapter:6},
 {name:'Zimtschnecken – Teiggalerie',area:'ZIMTSCHNECKEN · TEIGGALERIE',target:[['egg',5],['butter',6],['sugar',5],['salt',2],['flour',4]],length:8450,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780]],theme:'cinnamon-dough',chapter:6},
 {name:'Zimtschnecken – Goldene Spiralen',area:'ZIMTSCHNECKEN · SPIRALBACKSTUBE',target:[['cinnamon',8],['sugar',7],['butter',6],['milk',4]],length:9200,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510]],theme:'cinnamon-bake',chapter:6},
 {name:'Der Zimtwirbel-Wächter',area:'ZIMTSCHNECKEN · GROSSES MEISTERFINALE',target:[],length:3480,gaps:[],theme:'cinnamon-arena',boss:16,recipe:'cinnamonroll',chapter:6},
 {name:'Mandelbrétzel – Frühlingsmarkt',area:'MANDELBRÉTZEL · FRÜHLINGSMARKT',target:[['flour',6],['milk',5],['yeast',4],['almond',7]],length:8500,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780]],theme:'bretzel-market',chapter:7},
 {name:'Mandelbrétzel – Plunderwerkstatt',area:'MANDELBRÉTZEL · PLUNDERWERKSTATT',target:[['egg',5],['butter',9],['sugar',5],['salt',2],['flour',5]],length:9300,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510]],theme:'bretzel-dough',chapter:7},
 {name:'Mandelbrétzel – Glasurterrasse',area:'MANDELBRÉTZEL · GLASURTERRASSE',target:[['almond',10],['sugar',8],['egg',5],['milk',6]],length:10100,gaps:[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410]],theme:'bretzel-glaze',chapter:7},
 {name:'Der goldene Bretzel-Wächter',area:'MANDELBRÉTZEL · GOLDENES FINALE',target:[],length:3600,gaps:[],theme:'bretzel-arena',boss:18,recipe:'bretzel',chapter:7},
 {name:'Macarons – Mandelmühle',area:'MACARONS · MANDELMÜHLE',target:[['almond', 11], ['sugar', 8], ['eggwhite', 9]],length:9300,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510]],theme:'macaron-mill',chapter:8},
 {name:'Macarons – Meringue-Atelier',area:'MACARONS · MERINGUE-ATELIER',target:[['eggwhite', 12], ['sugar', 11], ['almond', 10]],length:10100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410]],theme:'macaron-meringue',chapter:8},
 {name:'Macarons – Trockenkammer',area:'MACARONS · TROCKENKAMMER',target:[['cream', 10], ['chocolate', 10], ['almond', 8], ['sugar', 9]],length:11100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320]],theme:'macaron-drying',chapter:8},
 {name:'Der Macaron-Meisterwächter',area:'MACARONS · MEISTERFINALE',target:[],length:3600,gaps:[],theme:'macaron-arena',boss:20,recipe:'macaron',chapter:8},
 {name:'Sauerteigbrot – Mühlenhof',area:'SAUERTEIGBROT · MÜHLENHOF',target:[['flour', 14], ['water', 10], ['starter', 9]],length:10100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410]],theme:'bread-mill',chapter:9},
 {name:'Sauerteigbrot – Teigwerk',area:'SAUERTEIGBROT · TEIGWERK',target:[['flour', 14], ['water', 13], ['salt', 5], ['starter', 6]],length:11100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320]],theme:'bread-dough',chapter:9},
 {name:'Sauerteigbrot – Ofenhalle',area:'SAUERTEIGBROT · OFENHALLE',target:[['flour', 15], ['water', 13], ['starter', 10], ['salt', 5]],length:12100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420]],theme:'bread-oven',chapter:9},
 {name:'Der Sauerteig-Ofenmeister',area:'SAUERTEIGBROT · MEISTERFINALE',target:[],length:3600,gaps:[],theme:'bread-arena',boss:22,recipe:'bread',chapter:9},
 {name:'Schoko-Kirsch-Torte – Kakaobäckerei',area:'SCHOKO-KIRSCH-TORTE · KAKAO-BÄCKEREI',target:[['egg', 12], ['flour', 10], ['cocoa', 10], ['sugar', 6]],length:12100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420]],theme:'cake-cocoa',chapter:10},
 {name:'Schoko-Kirsch-Torte – Kirschgarten',area:'SCHOKO-KIRSCH-TORTE · KIRSCHGARTEN',target:[['cherry', 23], ['sugar', 8], ['starch', 7], ['water', 5]],length:13100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420]],theme:'cake-orchard',chapter:10},
 {name:'Schoko-Kirsch-Torte – Tortenatelier',area:'SCHOKO-KIRSCH-TORTE · TORTENATELIER',target:[['cream', 15], ['cherry', 13], ['chocolate', 11], ['sugar', 7]],length:14100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420]],theme:'cake-atelier',chapter:10},
 {name:'Der Schoko-Kirsch-Tortenmeister',area:'SCHOKO-KIRSCH-TORTE · MEISTERFINALE',target:[],length:3900,gaps:[],theme:'cake-arena',boss:24,recipe:'cake',chapter:10},
 {name:"Dreikönigskuchen – Wintermarkt",area:"DRÄIKINNEKSKUCH · WINTERMARKT",target:[["almond", 15], ["sugar", 10], ["butter", 8], ["puffDisc", 9]],length:13100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420]],theme:"galette-market",chapter:11},
 {name:"Dreikönigskuchen – Mandelwerkstatt",area:"DRÄIKINNEKSKUCH · FÜLLUNG UND TEIG",target:[["almond", 12], ["butter", 10], ["egg", 13], ["sugar", 10], ["vanilla", 3]],length:14100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420]],theme:"galette-kitchen",chapter:11},
 {name:"Dreikönigskuchen – Goldene Ofenhalle",area:"DRÄIKINNEKSKUCH · DECKEL UND BACKEN",target:[["puffDisc", 18], ["egg", 14], ["butter", 9], ["almond", 10]],length:15100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420], [14220, 14420]],theme:"galette-oven",chapter:11},
 {name:'Der goldene Kronenwächter',area:'DRÄIKINNEKSKUCH · MEISTERFINALE',target:[],length:4100,gaps:[],theme:'galette-arena',boss:26,recipe:'galette',chapter:11},
 {name:"Craquelin-Éclairs – Zutatenatelier",area:"CRAQUELIN ÉCLAIRS · MISE EN PLACE",target:[["flour", 13], ["butter", 13], ["sugar", 12], ["egg", 8]],length:14100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420]],theme:"craquelin-market",chapter:12},
 {name:"Craquelin-Éclairs – Brandteigwerk",area:"CRAQUELIN ÉCLAIRS · BRANDTEIG AM KUPFERKESSEL",target:[["water", 13], ["milk", 13], ["flour", 14], ["butter", 10], ["egg", 8]],length:15100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420], [14220, 14420]],theme:"craquelin-kettle",chapter:12},
 {name:"Craquelin-Éclairs – Spritzatelier",area:"CRAQUELIN ÉCLAIRS · DOSIEREN UND BACKEN",target:[["egg", 16], ["flour", 14], ["butter", 12], ["sugar", 12]],length:16100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420], [14220, 14420], [15220, 15420]],theme:"craquelin-piping",chapter:12},
 {name:"Craquelin-Éclairs – Vanille und Schoko",area:"CRAQUELIN ÉCLAIRS · FÜLLUNG UND GLANZ",target:[["milk", 14], ["egg", 12], ["starch", 5], ["vanilla", 4], ["cream", 8], ["chocolate", 9], ["sugar", 5]],length:17100,gaps:[[1390, 1580], [2520, 2710], [3720, 3910], [4900, 5100], [5990, 6190], [6830, 7030], [7580, 7780], [8310, 8510], [9210, 9410], [10120, 10320], [11220, 11420], [12220, 12420], [13220, 13420], [14220, 14420], [15220, 15420], [16220, 16420]],theme:"craquelin-arena",chapter:12},
 {name:'Der schokoladengoldene Éclairmeister',area:'CRAQUELIN ÉCLAIRS · MEISTERFINALE',target:[],length:4300,gaps:[],theme:'craquelin-arena',boss:28,recipe:'craquelin',chapter:12},
 {"name":"Tarte au citron – Zitronengarten","area":"ZITRONENGARTEN UND SAFTPRESSE","target":[["lemon",21],["sugar",12],["egg",7],["butter",5]],"length":15100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420]],"theme":"citron-garden","chapter":13},
 {"name":"Tarte au citron – Mürbeteig und Blindbacken","area":"PÂTE SUCRÉE · MÜRBETEIG","target":[["flour",19],["butter",13],["sugar",12],["egg",10]],"length":16100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420]],"theme":"citron-crust","chapter":13},
 {"name":"Tarte au citron – Samtige Zitronencreme","area":"CRÈME CITRON · WASSERBAD","target":[["lemon",17],["egg",14],["sugar",13],["butter",10]],"length":17100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420]],"theme":"citron-curd","chapter":13},
 {"name":"Tarte au citron – Baiseratelier","area":"MERINGUE SUISSE · BAISER","target":[["eggwhite",21],["sugar",20],["lemon",10],["egg",7]],"length":18100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420]],"theme":"citron-arena","chapter":13},
 {name:'Der goldene Zitronenkönig',area:'TARTE AU CITRON · MEISTERFINALE',target:[],length:4400,gaps:[],theme:'citron-arena',boss:30,recipe:'citron',chapter:13},
 {"name":"Apfelstrudel – Apfelgarten","area":"APFELGARTEN UND ERNTE","target":[["strudel-apple",22],["sugar",12],["lemon",7],["cinnamon",5]],"length":16100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420]],"theme":"strudel-orchard","chapter":14},
 {"name":"Apfelstrudel – Hauchdünner Ziehteig","area":"ZIEHTEIGWERKSTATT","target":[["flour",22],["water",14],["strudel-oil",12],["salt",7]],"length":17100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420]],"theme":"strudel-dough","chapter":14},
 {"name":"Apfelstrudel – Apfel- und Butterbrösel","area":"DUFTENDE FÜLLUNG","target":[["strudel-apple",19],["butter",15],["strudel-crumbs",13],["cinnamon",8]],"length":18100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420]],"theme":"strudel-filling","chapter":14},
 {"name":"Apfelstrudel – Rollen und Backen","area":"STRUDDELOFEN","target":[["strudel-apple",21],["butter",21],["flour",10],["sugar",7]],"length":19100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420]],"theme":"strudel-arena","chapter":14},
 {name:'Der goldene Strudelmeister',area:'APFELSTRUDEL · MEISTERFINALE',target:[],length:4400,gaps:[],theme:'strudel-arena',boss:32,recipe:'strudel',chapter:14},
 {"name":"Bienenstich – Honig und Mandeln","area":"MANDELBLÜTEN UND HONIG","target":[["honey",24],["almond-flakes",16],["flour",8],["milk",7]],"length":17100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420]],"theme":"bienen-garden","chapter":15},
 {"name":"Bienenstich – Luftiger Hefeteig","area":"HEFETEIGWERKSTATT","target":[["flour",23],["milk",15],["yeast",12],["butter",9]],"length":18100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420]],"theme":"bienen-dough","chapter":15},
 {"name":"Bienenstich – Honig-Mandel-Karamell","area":"HONIGKARAMELL","target":[["honey",21],["almond-flakes",18],["butter",14],["cream",10]],"length":19100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420]],"theme":"bienen-caramel","chapter":15},
 {"name":"Bienenstich – Vanillecreme und Füllen","area":"KONDITOREI · VOLLENDUNG","target":[["milk",22],["vanilla",18],["starch",15],["egg",12]],"length":20100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420],[19220,19420]],"theme":"bienen-finish","chapter":15},
 {name:'Der Honig-Knuspermeister',area:'BIENENSTICH · MEISTERFINALE',target:[],length:4500,gaps:[],theme:'bienen-finish',boss:34,recipe:'bienen',chapter:15},
 {"name":"Körnerbrötchen – Ernte","area":"WEIZENFELD UND SAATEN","target":[["wholegrain",27],["grain-mix",19],["water",10],["salt",8]],"length":18100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420]],"theme":"grain-field","chapter":16},
 {"name":"Körnerbrötchen – Quellstück","area":"KORNQUELLWERKSTATT","target":[["grain-mix",27],["water",21],["wholegrain",15],["salt",5]],"length":19100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420]],"theme":"grain-soak","chapter":16},
 {"name":"Körnerbrötchen – Wirken und Gare","area":"BRÖTCHENWIRKSTUBE","target":[["wholegrain",28],["grain-mix",19],["yeast",16],["water",9]],"length":20100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420],[19220,19420]],"theme":"grain-shape","chapter":16},
 {"name":"Körnerbrötchen – Dampfofen","area":"KNUSPRIGE OFENKRUSTE","target":[["grain-mix",28],["wholegrain",23],["water",16],["yeast",10]],"length":21100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420],[19220,19420],[20220,20420]],"theme":"grain-oven","chapter":16},
 {name:'Der goldene Körnerwächter',area:'KÖRNERBRÖTCHEN · MEISTERFINALE',target:[],length:4600,gaps:[],theme:'grain-oven',boss:36,recipe:'grain',chapter:16},
 {"name":"Laugenbrezeln – Zutaten","area":"BREZELMARKT","target":[["flour",28],["yeast",20],["pretzel-dough",10],["salt",9]],"length":19100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420]],"theme":"pretzel-market","chapter":17},
 {"name":"Laugenbrezeln – Rollen und Knoten","area":"BREZELFORMSTUBE","target":[["pretzel-dough",31],["flour",20],["butter",13],["water",10]],"length":20100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420],[19220,19420]],"theme":"pretzel-loft","chapter":17},
 {"name":"Laugenbrezeln – Natronbad","area":"NATRONKÜCHE","target":[["baking-soda",27],["water",25],["pretzel-dough",17],["salt",9]],"length":21100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420],[19220,19420],[20220,20420]],"theme":"pretzel-kitchen","chapter":17},
 {"name":"Laugenbrezeln – Glanz und Farbe","area":"BREZELOFEN","target":[["pretzel-dough",32],["salt",23],["baking-soda",18],["flour",13]],"length":22100,"gaps":[[1390,1580],[2520,2710],[3720,3910],[4900,5100],[5990,6190],[6830,7030],[7580,7780],[8310,8510],[9210,9410],[10120,10320],[11220,11420],[12220,12420],[13220,13420],[14220,14420],[15220,15420],[16220,16420],[17220,17420],[18220,18420],[19220,19420],[20220,20420],[21220,21420]],"theme":"pretzel-oven","chapter":17},
 {name:'Der goldene Brezelwächter',area:'LAUGENBREZELN · MEISTERFINALE',target:[],length:4700,gaps:[],theme:'pretzel-oven',boss:38,recipe:'pretzel',chapter:17},
];
const NAMES={'pretzel-dough':'Brezelteig','baking-soda':'Speisenatron',pretzel:'Laugenbrezel','grain-mix':'Saatenmischung',wholegrain:'Vollkornmehl','grain-rolls':'Körnerbrötchen',honey:'Honig','almond-flakes':'Mandelblättchen',bienen:'Bienenstich','strudel-apple':'Äpfel','strudel-oil':'Pflanzenöl','strudel-crumbs':'Semmelbrösel',strudel:'Apfelstrudel',lemon:'Zitronen',citron:'Zitronentarte',puffDisc:'Blätterteig',galette:'Dreikönigskuchen',cherry:'Kirschen',cocoa:'Kakaopulver',cake:'Schoko-Kirsch-Torte',cakeBase:'Biskuitboden',starter:'Sauerteig',bread:'Sauerteigbrot',foldStretch:'Dehnen',foldLay:'Falten',foldTurn:'Wenden',eggwhite:'Eiweiß',macaron:'Macarons',twistLeft:'Links formen',twistCross:'Kreuzen',twistRight:'Rechts wenden',almond:'Mandeln',bretzel:'Luxemburger Mandelbrétzel',cinnamon:'Zimt',cinnamonroll:'Zimtschnecken',plum:'Zwetschgen',tart:'Quetschentaart',milk:'Milch',egg:'Eier',butter:'Butter',flour:'Mehl',sugar:'Zucker',yeast:'Hefe',salt:'Salz',chocolate:'Schokolade',water:'Wasser',starch:'Speisestärke',vanilla:'Vanille',cream:'Sahne',station:'Backstation',heart:'Herz',feather:'Doppelsprung',shield:'Schutzschild',star:'Sternmehl'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Index of the first potentially visible tile. Keep all partly visible edges.
const visibleTileStart=(origin,size,step,viewMin=0)=>Math.max(0,Math.ceil((viewMin-origin-size)/step));
const hit=(a,b)=>a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h;
const safeOverlap=(x,w,p)=>x+w>p.x-22&&x<p.x+p.w+22;
const isFinal=n=>!!LEVELS[n]?.boss;
// Expanded worlds end with a required pickup 25 px before the oven.
// Stop at the actual portal trigger, not 65 px earlier, so the final pickup
// is always inside the playable lane. Keep the introductory lane unchanged.
const gateBarrierX=w=>w.gate-(w.expansion?5:65);
// Legacy complete means the first recipe was earned; continue at the next chapter.
function migrateSave(s){
 if(!s||![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21].includes(s.version)||!Number.isInteger(s.stage)||s.stage<0||s.stage>=LEVELS.length)return null;
 // A previously completed Éclair finale is an earned entitlement, not a reset.
 if(s.version===8&&s.complete&&s.stage===17)return {...s,version:9,stage:18,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:false};
 if(s.version===9&&s.complete&&s.stage===21)return {...s,version:10,stage:22,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:false};
 if(s.version===10&&s.complete&&s.stage===25)return {...s,version:11,stage:26,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:false};
 if(s.version===11&&s.complete&&s.stage===29)return {...s,version:12,stage:30,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:false};
 if(s.version===12&&s.complete&&s.stage===33)return {...s,version:13,stage:34,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:false};
 if(s.version===13&&s.complete&&s.stage===37)return {...s,version:14,stage:38,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:false};
 if(s.version===14&&s.complete&&s.stage===41)return {...s,version:15,stage:42,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:false};
 if(s.version===15&&s.complete&&s.stage===45)return {...s,version:16,stage:46,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:false};
 if(s.version===16&&s.complete&&s.stage===50)return {...s,version:17,stage:51,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:false};
 if(s.version===17&&s.complete&&s.stage===55)return {...s,version:18,stage:56,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:false};
 if(s.version===18&&s.complete&&s.stage===60)return {...s,version:19,stage:61,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:true,bienen:false};
 if(s.version===19&&s.complete&&s.stage===65)return {...s,version:20,stage:66,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:true,bienen:true,grain:false};
 if(s.version===20&&s.complete&&s.stage===70)return {...s,version:21,stage:71,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:true,bienen:true,grain:true,pretzel:false};
 if(s.version===21&&s.stage>=71)return {...s,version:21,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:true,bienen:true,grain:true,pretzel:!!s.pretzel||!!(s.complete&&s.stage===75),complete:!!(s.complete&&s.stage===75)};
 if(s.stage>=71)return null;
 if(s.version===20&&s.stage>=66)return {...s,version:20,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:true,bienen:true,grain:!!s.grain||!!(s.complete&&s.stage===70),complete:!!(s.complete&&s.stage===70)};
 if(s.stage>=66)return null;
 if(s.version===19&&s.stage>=61)return {...s,version:19,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:true,bienen:!!s.bienen||!!(s.complete&&s.stage===65),complete:!!(s.complete&&s.stage===65)};
 if(s.stage>=61)return null;
 if(s.version===18&&s.stage>=56)return {...s,version:18,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:true,strudel:!!s.strudel||!!(s.complete&&s.stage===60),complete:!!(s.complete&&s.stage===60)};
 if(s.stage>=56)return null;
 if(s.version===17&&s.stage>=51)return {...s,version:17,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:true,citron:!!s.citron||!!(s.complete&&s.stage===55),complete:!!(s.complete&&s.stage===55)};
 if(s.stage>=51)return null;
 if(s.version===16&&s.stage>=46)return {...s,version:16,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:true,craquelin:!!s.craquelin||!!(s.complete&&s.stage===50),complete:!!(s.complete&&s.stage===50)};
 if(s.stage>=46)return null;
 if(s.version===15&&s.stage>=42)return {...s,version:15,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:true,galette:!!s.galette||!!(s.complete&&s.stage===45),complete:!!(s.complete&&s.stage===45)};
 if(s.stage>=42)return null;
 if(s.version===14&&s.stage>=38)return {...s,version:14,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:true,cake:!!s.cake||!!(s.complete&&s.stage===41),complete:!!(s.complete&&s.stage===41)};
 if(s.stage>=38)return null;
 if(s.version===13&&s.stage>=34)return {...s,version:13,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:true,bread:!!s.bread||!!(s.complete&&s.stage===37),complete:!!(s.complete&&s.stage===37)};
 if(s.stage>=34)return null;
 if(s.version===12&&s.stage>=30)return {...s,version:12,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:true,macaron:!!s.macaron||!!(s.complete&&s.stage===33),complete:!!(s.complete&&s.stage===33)};
 if(s.stage>=30)return null;
 if(s.version===11&&s.stage>=26)return {...s,version:11,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:true,bretzel:!!s.bretzel||!!(s.complete&&s.stage===29),complete:!!(s.complete&&s.stage===29)};
 if(s.stage>=26)return null;
 if(s.version===10&&s.stage>=22)return {...s,version:10,croissant:true,brioche:true,chocolate:true,eclair:true,tart:true,cinnamonroll:!!s.cinnamonroll||!!(s.complete&&s.stage===25),complete:!!(s.complete&&s.stage===25)};
 if(s.version===9&&s.stage>=22)return null;
 if(s.version===9&&s.stage>=18)return {...s,version:9,croissant:true,brioche:true,chocolate:true,eclair:true,tart:!!s.tart||!!(s.complete&&s.stage===21),complete:!!(s.complete&&s.stage===21)};
 if(s.stage>=18)return null;
 // Legacy completed recipes keep their entitlement and resume the next chapter.
 if(s.version<6&&s.complete&&s.stage===5)return {...s,version:8,stage:6,complete:false,mid:null,croissant:true,brioche:false,chocolate:false,eclair:false};
 if(s.version<7&&s.complete&&s.stage===9)return {...s,version:8,stage:10,complete:false,mid:null,croissant:true,brioche:true,chocolate:false,eclair:false};
 if(s.version<8&&s.complete&&s.stage===13)return {...s,version:8,stage:14,complete:false,mid:null,croissant:true,brioche:true,chocolate:true,eclair:false};
 if(s.version<8&&s.stage>=14)return null;
 return {...s,version:8,croissant:!!s.croissant||s.stage>=6,brioche:!!s.brioche||s.stage>=10,chocolate:!!s.chocolate||s.stage>=14,eclair:!!s.eclair||!!(s.complete&&s.stage===17)};
}
// A predictable, non-homing flight. Above the walking lane, clearly warns before a
// fixed downward sweep, then retreats; only the marked sweep can hurt Bounzy.
function dronePose(d,t){const cycle=((t+d.phase)%5+5)%5;let u=0,phase='hover';
 if(cycle>=2.1&&cycle<3.1)phase='warning';
 else if(cycle>=3.1&&cycle<4.2){phase='sweep';u=Math.sin(Math.PI*(cycle-3.1)/1.1);}
 else if(cycle>=4.2)phase='recover';
 const x=d.baseX+Math.sin((cycle/5)*Math.PI*2)*42,y=d.baseY+Math.sin(cycle*2.7)*8+u*196;
 return {x,y,w:d.w,h:d.h,phase,danger:phase==='sweep'&&u>.55};
}
function buildLevel(n){
 const d=LEVELS[n], floor=[];let s=0;
 for(const [a,b] of d.gaps){floor.push({x:s,y:GROUND,w:a-s,h:H-GROUND+90,type:'ground'});s=b}
 floor.push({x:s,y:GROUND,w:d.length-s,h:H-GROUND+90,type:'ground'});
 const platforms=[],routes=[],items=[],powerups=[],enemies=[],drones=[],tokens=[],ferries=[];
 function makeRoute(start,count=3,lower=0){
  const route=routes.length;
  for(let i=0;i<count;i++){
   const p={x:start+i*168,y:GROUND-(i+1)*121+lower,w:145+(i===0?10:0),h:54,type:'platform',route,tier:i};
   platforms.push(p);
  }
  routes.push(platforms.filter(p=>p.route===route));
 }
 function power(key,x,y=GROUND-58){powerups.push({key,x,y,w:48,h:52,taken:false})}
 function crate(x){platforms.push({x,y:GROUND-56,w:56,h:56,type:'crate'})}
 if(!isFinal(n)){
  makeRoute(540,3,0);
  if(n>=2){const f=floor.find((p,i)=>i>0&&p.w>=760);if(f)makeRoute(f.x+140,n>=3?3:2,18)}
  if(n>=6){const f=floor.find((p,i)=>i===2&&p.w>=650);if(f)makeRoute(f.x+140,3,12)}
  if(n>=3)for(const [a,b] of d.gaps.slice(2,4))platforms.push({x:(a+b)/2-51,y:GROUND+3,w:102,h:38,type:'bridge',oneway:true});
  // A real physical crate to step or jump on, placed before the first stair (not an illusion).
  crate(459);
  const mid=floor.find((p,i)=>i>1&&p.w>=500);if(mid&&n>=1)crate(mid.x+115);
  const required=d.target.flatMap(([k,c])=>Array(c).fill(k)), spots=[];
  // Always a ground ingredient near the start, then visible elevated routes with
  // progressively taller tiers, so players really have to climb.
  spots.push({x:310,y:GROUND-55});
  for(const [ri,r] of routes.entries()){
   for(const ti of (ri===0?[0,r.length-1]:[r.length-1])){
    const p=r[ti];spots.push({x:p.x+p.w/2-25,y:p.y-60,route:ri,tier:ti});
   }
  }
  // Fill the rest across increasingly distant sections; avoid physical objects and pit edges.
  const groundSpots=[];
  for(const f of floor){
   for(let x=Math.max(410,f.x+110);x<f.x+f.w-120&&x<d.length-320;x+=(n>=18?150:210)){
    if(x>=350&&x<1160)continue;
    if(platforms.some(p=>p.type!=='bridge'&&safeOverlap(x,72,p)))continue;
    if(spots.some(p=>Math.abs(p.x-x)<155))continue;
    groundSpots.push(x);
   }
  }
  while(spots.length<required.length){
   const remain=required.length-spots.length, targetX=1200+(d.length-1650)*(1-(remain-1)/Math.max(1,required.length-2));
   groundSpots.sort((a,b)=>Math.abs(a-targetX)-Math.abs(b-targetX));let x=groundSpots.shift();
   if(x===undefined&&n>=18){const fallback=floor.flatMap(f=>{let xs=[];for(let v=f.x+85;v<f.x+f.w-100&&v<d.length-220;v+=110)if(!platforms.some(p=>p.type!=='bridge'&&safeOverlap(v,72,p))&&!spots.some(i=>Math.abs(i.x-v)<95))xs.push(v);return xs;});x=fallback.sort((a,b)=>Math.abs(a-targetX)-Math.abs(b-targetX))[0];if(x===undefined)throw Error('Not enough safe ingredient positions in level '+(n+1));}
   if(x===undefined) x=d.length-420-((required.length-spots.length)-1)*78;
   if(spots.some(p=>Math.abs(p.x-x)<90))continue;
   spots.push({x,y:GROUND-58});
  }
  spots.sort((a,b)=>a.x-b.x).forEach((spot,i)=>items.push({id:i,key:required[i],x:spot.x,y:spot.y,w:50,h:60,taken:false,route:spot.route??null,tier:spot.tier??null}));
  // Collectible heart and optional abilities; user can complete every stage without requiring their power.
  power('feather',180);power('heart',1190,GROUND-54);
  const free=floor.filter((p,i)=>i>0).flatMap(f=>[f.x+90,f.x+f.w-130]).filter(x=>x>1250&&x<d.length-350&&!platforms.some(p=>safeOverlap(x,50,p))&&!items.some(i=>Math.abs(i.x-x)<90));
  if(free[0])power('shield',free[0]);if(free[1])power('star',free[1]);if(n>=2&&free[3])power('heart',free[3]);
  // Small ordinary pastry enemies in open lower passages. They do not gate levels.
  for(let i=1;i<floor.length;i++){
   const f=floor[i];let x=f.x+Math.min(f.w-100,170+(i*87)%260);
   const clear=x2=>x2>f.x+70&&x2<f.x+f.w-85&&!platforms.some(p=>safeOverlap(x2,90,p))&&!items.some(p=>Math.abs(p.x-x2)<130)&&!powerups.some(p=>Math.abs(p.x-x2)<110);
   const cs=[x,x+110,x-110,x+230,x-210];x=cs.find(clear);if(x===undefined)continue;
   let left=Math.max(f.x+35,x-105),right=Math.min(f.x+f.w-80,x+125);
   enemies.push({kind:n===0?'pastry':(n<=2?'brioche':'swirl'),id:i,x,y:GROUND-58,w:70,h:58,left,right,dir:i%2?1:-1,speed:45+11*Math.min(n,21),stun:0});
  }
  if(n>=3){drones.push({baseX:1210,baseY:242,x:1210,y:242,w:58,h:52,phase:0,stun:0,flight:'hover',danger:false,noticed:false});
  if(n>=7){const f=floor.find((p,i)=>i===2&&p.w>=600);if(f)drones.push({baseX:f.x+f.w*.67,baseY:238,x:f.x+f.w*.67,y:238,w:58,h:52,phase:1.5,stun:0,flight:'hover',danger:false,noticed:false});}}
 
 }else{
  // Final, separate arena. No ingredient pickups, no redoing the five worlds.
  power('feather',185);power('shield',405);power('star',610);power('heart',920);
  platforms.push({x:760,y:GROUND-128,w:180,h:54,type:'platform',route:0,tier:0});
  platforms.push({x:1060,y:GROUND-120,w:165,h:54,type:'platform',route:1,tier:0});
  // Tactical ledges in the approach: one-way tops preserve a ground escape lane.
  // They let a player jump over ground dough, but are exposed to airborne dough.
  platforms.push({x:1370,y:GROUND-62,w:118,h:30,type:'platform',oneway:true,route:2,tier:0});
  platforms.push({x:1630,y:GROUND-110,w:145,h:30,type:'platform',oneway:true,route:3,tier:0});
  power('heart',1180,GROUND-68);
 }
 if(!isFinal(n)){
  const candidates=[];
  for(const p of platforms.filter(p=>p.type==='platform')){const x=p.x+p.w/2-18,y=p.y-50;if(!items.some(i=>Math.abs(i.x-x)<80&&Math.abs(i.y-y)<80))candidates.push({x,y});}
  for(const f of floor){
   for(const frac of [.29,.54,.73]){const x=Math.round(f.x+f.w*frac)-18,y=GROUND-45;
    if(x-f.x<100||f.x+f.w-x<120||platforms.some(p=>p.y>GROUND-120&&safeOverlap(x,40,p))||items.some(i=>Math.abs(i.x-x)<90&&Math.abs(i.y-y)<100)||powerups.some(i=>Math.abs(i.x-x)<70&&Math.abs(i.y-y)<100))continue;
    candidates.push({x,y});
   }
  }
  candidates.sort((a,b)=>a.x-b.x);
  const target=[d.length*.18,d.length*.48,d.length*.78];
  for(let id=0;id<3;id++){const eligible=candidates.filter(x=>!tokens.some(t=>Math.abs(t.x-x.x)<175));eligible.sort((a,b)=>Math.abs(a.x-target[id])-Math.abs(b.x-target[id]));const v=eligible[0];if(v)tokens.push({id,x:v.x,y:v.y,w:36,h:42,taken:false});}
 }
 // The optional bakery ferries travel between real banks. Their top is a one-way
 // moving collision surface, distinct from the original platforms and item IDs.
 if(!isFinal(n))for(const id of (n<2?[0]:n<4?[0,1]:[0,1,3])){
   const [a,b]=d.gaps[id],left=a-102,right=b-14,period=n>=18?Math.max(4.8,8.2-n*.35):8.2-n*.35;
   ferries.push({id,x:left,y:GROUND-30,w:118,h:30,type:'ferry',oneway:true,left,right,period,phase:id*.19,used:false,ridingFrom:null});
 }
 const checkpoints=isFinal(n)?[]:floor.slice(1).map((f,i)=>{
   let x=f.x+Math.min(230,Math.max(92,f.w*.28));
   while(platforms.some(q=>q.type==='crate'&&Math.abs(q.x-x)<110)&&x<f.x+f.w-210)x+=85;
   return {id:i,x:Math.round(x),y:GROUND-96,w:70,h:96,active:false};
 });
 // A restored checkpoint must never be within an enemy's patrol. Recalculate
 // each patrol on free solid ground, with a quiet safe radius around the flag.
 for(let i=enemies.length-1;i>=0;i--){
  const e=enemies[i],f=floor.find(f=>e.x>=f.x&&e.x+e.w<=f.x+f.w);if(!f){enemies.splice(i,1);continue;}
  let ranges=[[f.x+35,f.x+f.w-e.w-35]];
  for(const c of checkpoints.filter(c=>c.x>=f.x&&c.x<f.x+f.w)){
   const a=c.x-155-e.w,b=c.x+PLAYER.w+155;
   ranges=ranges.flatMap(([l,r])=>r<a||l>b?[[l,r]]:[[l,Math.min(r,a)],[Math.max(l,b),r]].filter(([x,y])=>y-x>=100));
  }
  for(const o of platforms.filter(o=>o.type==='crate'&&o.x>=f.x&&o.x<f.x+f.w)){
   const a=o.x-e.w-12,b=o.x+o.w+12;
   ranges=ranges.flatMap(([l,r])=>r<a||l>b?[[l,r]]:[[l,Math.min(r,a)],[Math.max(l,b),r]].filter(([x,y])=>y-x>=100));
  }
  ranges.sort((a,b)=>Math.max(a[0]-e.x,e.x-a[1],0)-Math.max(b[0]-e.x,e.x-b[1],0));
  const q=ranges.find(([l,r])=>r-l>=100);if(!q){enemies.splice(i,1);continue;}
  e.left=clamp(e.x-105,q[0],q[1]-100);e.right=Math.min(q[1],e.left+230);e.x=clamp(e.x,e.left,e.right);
 }
 const boss=isFinal(n)?{x:1990,y:GROUND-154,w:174,h:154,hp:d.boss,max:d.boss,clock:0,phase:'closed',phaseClock:0,open:false,stun:0,active:false,done:false,round:0,attackKind:'roll',warningX:0,openHits:0,openCap:2,master:n>=9,...(n===75?{ultimate:true,pretzel:true,warningX2:0}:n===70?{ultimate:true,grain:true,warningX2:0,warningX3:0}:n===65?{ultimate:true,bienen:true,warningX2:0}:n===60?{ultimate:true,strudel:true,warningX2:0}:n===55?{ultimate:true,citron:true,warningX2:0}:n===50?{ultimate:true,craquelin:true,warningX2:0}:n===45?{ultimate:true,galette:true,warningX2:0}:n===41?{ultimate:true,cake:true,warningX2:0}:n===37?{ultimate:true,bread:true,warningX2:0}:n===33?{ultimate:true,macaron:true}:n===29?{ultimate:true,bretzel:true}:n===25?{ultimate:true,cinnamon:true}:n===13?{ultimate:true}:n===17?{ultimate:true,eclair:true,warningX2:0}:n===21?{ultimate:true,tart:true,warningX2:0}:{})}:null;
 return expandWorld({...d,floor,platforms,routes,items,powerups,enemies,drones,tokens,ferries,checkpoints,boss,vents:[],lifts:[],conveyors:[],gate:d.length-100,final:isFinal(n)},n);
}

// Every pre-existing item, route, checkpoint and pickup retains its position and ID.
// Expanded sections begin strictly after the former finish, even for mid-level saves.
const EXTRA_SECTIONS=[0,2,2,3,3,0,3,4,4,0,5,5,6,0,4,5,6,0,4,5,6,0,5,6,7,0,6,7,8,0,8,9,10,0,9,10,11,0,10,11,12,0,11,12,13,0,12,13,14,15,0,14,15,16,17,0,15,16,17,18,0,16,17,18,19,0,17,18,19,20,0,18,19,20,21,0];
function expandWorld(w,n){
 const sections=EXTRA_SECTIONS[n]||0;if(!sections)return w;
 const initialLength=w.length,keys=w.target.map(v=>v[0]),counts=new Map(w.target);w.target=w.target.map(a=>[...a]);let end=initialLength;
 for(let j=0;j<sections;j++){
  const gap=140+Math.min(n*4+j*5,42),a=end,b=a+gap,span=920+Math.min(n*12+j*32,160);
  w.gaps=[...w.gaps,[a,b]];
  const bank={x:b,y:GROUND,w:span,h:H-GROUND+90,type:'ground'};
  w.floor.push(bank);end=b+span;
  // A checkpoint is placed on a spacious landing, then a raised two-stage route.
  const ci=w.checkpoints.length;
  w.checkpoints.push({id:ci,x:b+95,y:GROUND-96,w:70,h:96,active:false});
  const ri=w.routes.length,tiers=n>=6&&j%2===1?3:2,route=[];
  for(let i=0;i<tiers;i++){
   const plat={x:b+225+i*168,y:GROUND-(i+1)*121,w:i===0?155:145,h:54,type:'platform',route:ri,tier:i};
   route.push(plat);w.platforms.push(plat);
  }
  w.routes.push(route);
  const top=route.at(-1);
  // A true physical bakery elevator replaces only an unoccupied intermediate
  // rung. Existing ingredient IDs and fixed top platform all stay unchanged.
  if(n>=3&&(n>=6||j%2===1)){
   const k=tiers-2,l=route[k],low=tiers===2?GROUND-55:route[k-1].y,high=top.y;
   Object.assign(l,{id:ri,type:'lift',x:l.x+22,w:l.w-44,h:30,oneway:true,low,high,period:6.5-Math.min(n*.10,.75),phase:j*.13,used:false,ridingFrom:null});
   l.y=liftPose(l,0);w.lifts.push(l);
  }
  // Opposed/mechanical conveyor lanes stay safely inland, with ample runway
  // before gaps; only ground contact is pushed, so jumps counter the belt.
  if(n>=4&&(n>=7||j%2===0))w.conveyors.push({x:b+span-340,y:GROUND,w:165,h:14,speed:(n+(n>=7?j:Math.floor(j/2)))%2===0?-(92+n*3):(92+n*3)});
  const positions=[{x:top.x+top.w/2-25,y:top.y-60,route:ri,tier:tiers-1},{x:b+span-125,y:GROUND-58,route:null,tier:null}];
  for(let k=0;k<positions.length;k++){
   const key=keys[(j*2+k)%keys.length],id=w.items.length;
   w.items.push({id,key,...positions[k],w:50,h:60,taken:false});counts.set(key,counts.get(key)+1);
  }
  // The landing and starting steps are safe; progressively faster pastry opponents
  // occupy the open far end of each bank. Jumpers have a visible anticipation phase.
  const cakeVent=n>=42||n===40&&ci===22,ventEdge=b+span-235;const left=cakeVent?Math.min(Math.max(b+590,top.x+top.w-20),ventEdge-228):Math.max(b+590,top.x+top.w+35),right=cakeVent?Math.max(left+42,ventEdge-158):b+span-150,base=GROUND-58,hopper=n>=2||j>0;
  w.enemies.push({kind:n<4?'brioche':'swirl',id:1000+ci,x:left+18,y:base,baseY:base,w:68,h:58,left,right,dir:1,speed:82+Math.min(58,n*6+j*5),stun:0,hopper,phase:(j*.65+n*.23)%4.2,flight:'ground',warned:false});
  // Later chapters add a second lower-lane opponent. The upper staircase is
  // a deliberate alternative route, so the two opponents never trap the landing.
  if(n>=3){const left2=b+365,right2=b+500;
   w.enemies.push({kind:'brioche',id:2000+ci,x:left2+15,y:base,w:62,h:58,left:left2,right:right2,dir:j%2?1:-1,speed:70+Math.min(n,21)*5,stun:0});
  }
  if(n>=3&&j%2===0){
   // Hovering over the far half of the route, never over the arrival checkpoint.
   const x=b+span-290;w.drones.push({baseX:x,baseY:230,x,y:230,w:58,h:52,phase:1.55+j*.75,stun:0,flight:'hover',danger:false,noticed:false});
  }
  if(n>=4&&j%2===1){
   // Small bakery steam vent. The entire red column is the damage box; the
   // yellow warning gives a full second to stop, jump, or let it cool.
   const x=b+span-235;w.vents.push({x,y:GROUND-146,w:62,h:146,phase:(j*.91+n*.3)%4.5,flight:'cool',danger:false,noticed:false});
  }
  if(j===0||j===2)w.powerups.push({key:'heart',x:b+190,y:GROUND-54,w:48,h:52,taken:false});
  if(n>=6&&j===1)w.powerups.push({key:'shield',x:b+182,y:GROUND-58,w:48,h:52,taken:false});
  // Optional high-skill sequence. Extra one-way wafer steps only, with the
  // old ingredient route untouched and wide solid terrain below the challenge.
  if([7,8,11,12].includes(n)&&(j===2||n===12&&j===4)){
   if(!w.crumbs){w.crumbs=[];w.crumbRoutes=[];}
   const difficulty=n===7?0:n===8?1:n===11?2:3,hold=[1.20,1.08,.96,.84][difficulty],limit=[10,9,8,7][difficulty],narrow=difficulty*4;
   const q=[{x:b+600,y:GROUND-310,w:108-narrow},{x:b+775,y:GROUND-365,w:90-narrow},{x:b+930,y:GROUND-405,w:82-narrow}]
    .map((v,k)=>({...v,h:25,type:'crumb',oneway:true,routeId:ci,part:k,hold,state:'solid',until:0}));
   const last=q[2],reward={x:last.x+(last.w-54)/2,y:last.y-62,w:54,h:62};
   w.crumbs.push(...q);w.crumbRoutes.push({id:ci,limit,next:0,deadline:0,done:false,noticed:false,steps:q,reward});
  }
  // The windy mill courtyard gets three carefully bounded high-air regions.
  // All have solid lower ground, a usable lift, no gap/checkpoint overlap;
  // wind changes horizontal movement only while airborne.
  if(n===10&&j%2===0){
   if(!w.winds)w.winds=[];
   w.winds.push({id:ci,x:b+395,y:GROUND-365,w:245,h:245,speed:j%4===0?105:-105,phase:j*.73,flight:'calm',active:false,noticed:false});
  }
  // In the late chocolate worlds a brass flour-lock divides the lower lane.
  // Three-tier routes also permit bypassing it from above. Never placed on
  // a checkpoint, ingredient, conveyor, vent or moving deck.
  if(n>=10&&n<=12&&j%2===1){
   if(!w.shutters)w.shutters=[];
   w.shutters.push({id:ci,x:b+548,y:GROUND-136,w:42,h:136,type:'shutter',height:136,opened:false,noticed:false});
  }
  // Ferry only on alternating expansion gaps, leaving other gaps to jump.
  if(j%2===0){const id=w.gaps.length-1;w.ferries.push({id,x:a-102,y:GROUND-30,w:118,h:30,type:'ferry',oneway:true,left:a-102,right:b-14,period:7.3-Math.min(n*.15,1.2),phase:j*.13,used:false,ridingFrom:null});}
 }
 w.length=end;w.gate=end-100;w.target=w.target.map(([key])=>[key,counts.get(key)]);w.expansion=sections;w.initialLength=initialLength;
 return w;
}
function liftPose(l,t){
 const q=((t/l.period+l.phase)%1+1)%1,edge=.14,travel=.36;
 const u=q<edge?0:q<edge+travel?(q-edge)/travel:q<edge+travel+edge?1:1-(q-edge-travel-edge)/travel;
 return l.low+(l.high-l.low)*(u*u*(3-2*u));
}
function hopperPose(e,t){
 const c=((t+e.phase)%4.2+4.2)%4.2;
 if(c>=1.15&&c<2.1)return {phase:'warning',height:0,speedFactor:0};
 if(c>=2.1&&c<3.25)return {phase:'jump',height:Math.sin(Math.PI*(c-2.1)/1.15)*152,speedFactor:1.16};
 return {phase:'ground',height:0,speedFactor:1};
}
// The baking-tray guards replace a few ordinary lower-lane opponents in the
// advanced campaign, not its geometry or required ingredients. Front shots
// bounce while the tray is raised; rear shots and a descending stomp can win.
function trayPose(e,t){const cycle=((t+e.guardPhase)%4.8+4.8)%4.8;
 if(cycle<2.35)return {phase:'closed',protected:true,speedFactor:.78};
 if(cycle<3.10)return {phase:'warning',protected:true,speedFactor:0};
 if(cycle<4.45)return {phase:'open',protected:false,speedFactor:.23};
 return {phase:'closing',protected:true,speedFactor:.5};
}
// Older checkpoint positions were occasionally inside a solid low rung. An
// existing save stores the checkpoint ID, not coordinates, so move only the
// blocked flags along the same bank to safe ground; retain IDs, layouts and
// enemy patrol ranges. This also ensures a normal grounded player can reach it.
function relocateBlockedCheckpoints(w){
 const solids=w.platforms.filter(q=>!q.oneway&&q.type!=='lift');
 for(const c of w.checkpoints){const body={x:c.x,w:PLAYER.w,y:GROUND-PLAYER.h,h:PLAYER.h};
  const blocking=solids.filter(q=>hit(body,q));if(!blocking.length)continue;
  const bank=w.floor.find(q=>c.x>=q.x&&c.x<q.x+q.w);if(!bank)continue;
  const clear=x=>x>=bank.x+35&&x+c.w<=bank.x+bank.w-35&&
   !solids.some(q=>hit({x:x-8,w:Math.max(c.w,PLAYER.w)+16,y:body.y,h:body.h},q))&&
   !w.enemies.some(e=>x+c.w+155>e.left&&x-155<e.right+e.w);
  // Prefer the safe arrival side, before the blocking rung, so the player
  // naturally reaches the flag *before* tackling the staircase. If that
  // side is truly unavailable, use the nearest other safe ground.
  const before=Math.min(...blocking.map(q=>q.x))-c.w-8;
  let nearest=null;for(let x=Math.min(c.x,before);x>=bank.x+35;x--)if(clear(x)){nearest=x;break;}
  if(nearest===null)for(let dx=0;dx<=bank.w&&nearest===null;dx++)for(const x of [c.x-dx,c.x+dx])if(clear(x)){nearest=x;break;}
  if(nearest!==null)c.x=nearest;
 }
}
function addTrayGuards(w,n){if(![7,8,10,11,12,15,16].includes(n))return;
 const ordinary=w.enemies.filter(e=>e.id>=2000&&e.id<3000&&!e.hopper);
 // Two in the Brioche late worlds, three in the more advanced chocolate branch.
 for(const [j,e] of ordinary.entries())if(j%2===0){e.trayGuard=true;e.guardPhase=(j*1.17+n*.31)%4.8;e.guardState='closed';e.guardNotice=false;}
}
// Distinct movement in the opening worlds. Chasers cannot leave their
// previously validated safe patrol interval or approach a saved checkpoint.
function addOpeningVariety(w,n){
 if(n<0||n>4||w.final)return;
 const types=['pastry','brioche','swirl'];
 for(let i=0;i<w.enemies.length;i++){const e=w.enemies[i];if(n>=3&&(e.roller||e.hopper||e.trayGuard))continue;e.kind=types[(i+n)%types.length];
  if(i%3===0)Object.assign(e,{chaser:true,chaseState:'patrol',chaseClock:0,chaseNotice:false,trackTarget:n>=3});
  if(n>0&&i%3===1)Object.assign(e,{hopper:true,baseY:e.y,phase:(i+n)*.57,flight:'ground',warned:false});
  if(n>=2&&i%3===2)Object.assign(e,{trayGuard:true,guardPhase:(i+1)*.52,guardState:'closed',guardNotice:false});
 }
 // Second world: a moving hayloft rung, its neighbouring ingredient ledges
 // stay fixed. Third world: a spring platform above the mill's first bank.
 if(n===1){const q=w.routes[0][1];if(q?.type==='platform'&&!w.items.some(i=>i.route===0&&i.tier===1)){Object.assign(q,{type:'glider',oneway:true,baseX:q.x,travel:32,period:4.7,gliderNotice:false});(w.gliders||=[]).push(q)}}
 if(n===2){const q=w.routes[1]?.[0],top=w.routes[1]?.[1];if(q?.type==='platform'&&top&&!w.items.some(i=>i.route===1&&i.tier===0)){Object.assign(q,{type:'spring',oneway:true,originalX:q.x,originalW:q.w,originalTopY:top.y,originalItemY:w.items.find(i=>i.route===1&&i.tier===1)?.y,springNotice:false});(w.springs||=[]).push(q)}}
 if(n===3){for(const [x,y,width] of [[3910,472,140],[4090,388,160]])w.platforms.push({x,y,w:width,h:32,type:'platform',oneway:true,castleBypass:true});}
 if(n===4){w.conveyors.push({x:2860,y:GROUND,w:205,h:14,speed:-92,openingVariety:true},{x:3980,y:GROUND,w:165,h:14,speed:94,openingVariety:true});}

}
// Brioche chapter: each approach has a distinct tactical identity. All
// ingredient, checkpoint, patrol and existing platform IDs remain untouched.
function addBriocheVariety(w,n){
 if(n<6||n>8||w.final)return;
 const chaser=e=>{if(e.hopper||e.roller||e.trayGuard)return;Object.assign(e,{kind:'brioche',briocheOriginalKind:e.kind,briocheVariety:true,chaser:true,chaseState:'patrol',chaseClock:0,chaseNotice:false,trackTarget:true});};
 const roller=e=>{if(e.hopper||e.roller||e.trayGuard||e.right-e.left<175)return;Object.assign(e,{kind:'swirl',briocheOriginalKind:e.kind,briocheVariety:true,roller:true,rollState:'patrol',rollClock:1.55,rollStart:e.x,rollTarget:e.x,rollNotice:false});};
 // Level 7: two trackers in the flour mill. Level 8: the shielded
 // lower lane has an escape ledge; level 9 mixes trackers and rolling dough.
 if(n===6){for(const e of w.enemies.filter(e=>e.id===4||e.id===2004||e.id===2006))chaser(e);}
 if(n===7){for(const e of w.enemies.filter(e=>e.id===4||e.id===2006))chaser(e);
  for(const [x,y,width] of [[3990,455,145],[4185,375,135]])w.platforms.push({x,y,w:width,h:32,type:'platform',oneway:true,briocheBypass:true});
 }
 if(n===8){for(const e of w.enemies.filter(e=>e.id===4||e.id===2006||e.id===2008))chaser(e);
  for(const e of w.enemies.filter(e=>e.id===5))roller(e);
  // Alternating faster belts on the existing inland landings; preserve the
  // 175px safe approach to each subsequent gap and all floor geometry.
  for(const [j,c] of w.conveyors.entries())Object.assign(c,{briocheOriginalSpeed:c.speed,speed:(j%2===0?-1:1)*(142+j*8),briocheVariety:true});
 }
}
// Chocolate workshop: stage-specific opponents, stronger crosswinds and
// alternating timed routes. Keep all existing required pickups/checkpoints.
function addChocolateVariety(w,n){
 if(n<10||n>12||w.final)return;
 const track=e=>{if(e.hopper||e.roller||e.trayGuard||e.right-e.left<100)return;
  Object.assign(e,{kind:'brioche',briocheOriginalKind:e.kind,briocheVariety:true,chaser:true,chaseState:'patrol',chaseClock:0,chaseNotice:false,trackTarget:true});};
 const roll=e=>{if(e.hopper||e.roller||e.trayGuard||e.right-e.left<175)return;
  Object.assign(e,{kind:'swirl',briocheOriginalKind:e.kind,briocheVariety:true,roller:true,rollState:'patrol',rollClock:1.55,rollStart:e.x,rollTarget:e.x,rollNotice:false});};
 // Flour mill: alternating crosswind and pursuing dough. Lower lane remains open.
 if(n===10){for(const e of w.enemies.filter(e=>[4,5,2006,2008].includes(e.id)))track(e);
  for(const [j,z] of (w.winds||[]).entries())Object.assign(z,{chocolateOldSpeed:z.speed,speed:(j%2? -1:1)*135});
 }
 // Butter lane: fast belts alternate by bank, plus a second dough roller.
 if(n===11){for(const e of w.enemies.filter(e=>[5].includes(e.id)))roll(e);
  for(const [j,c] of w.conveyors.entries())Object.assign(c,{briocheOriginalSpeed:c.speed,speed:(j%2?-1:1)*(158+5*j),briocheVariety:true});
  for(const e of w.enemies.filter(e=>[2006,2008].includes(e.id)))track(e);
 }
 // Cocoa market: more pursuers and a higher optional escape route on one
 // solid bank. The route has no required item and leaves the lower lane open.
 if(n===12){for(const e of w.enemies.filter(e=>[6,2007,2009,2011].includes(e.id)))track(e);
  for(const [x,y,wid] of [[6910,450,125],[7100,370,135]])w.platforms.push({x,y,w:wid,h:28,type:'platform',oneway:true,briocheBypass:true});
 }
}
function addEclairVariety(w,n){
 if(n<14||n>16||w.final)return;
 const track=e=>{if(e.hopper||e.roller||e.trayGuard||e.right-e.left<100)return;Object.assign(e,{kind:'brioche',briocheOriginalKind:e.kind,briocheVariety:true,chaser:true,chaseState:'patrol',chaseClock:0,chaseNotice:false,trackTarget:true});};
 const roll=e=>{if(e.hopper||e.roller||e.trayGuard||e.right-e.left<175)return;Object.assign(e,{kind:'swirl',briocheOriginalKind:e.kind,briocheVariety:true,roller:true,rollState:'patrol',rollClock:1.55,rollStart:e.x,rollTarget:e.x,rollNotice:false});};
 if(n===14){for(const e of w.enemies){if(e.id===5)roll(e);if([2006,2008].includes(e.id))track(e);}}
 if(n===15){for(const e of w.enemies.filter(e=>[2007,2009].includes(e.id)))track(e);for(const [j,c] of w.conveyors.entries())Object.assign(c,{briocheOriginalSpeed:c.speed,speed:(j%2?1:-1)*(150+5*j),briocheVariety:true});}
 if(n===16){for(const e of w.enemies.filter(e=>[2007,2009,2011].includes(e.id)))track(e);for(const [x,y,wid] of [[8645,445,125],[8830,360,130]])w.platforms.push({x,y,w:wid,h:28,type:'platform',oneway:true,briocheBypass:true});}
}
// Physical cooling-tray passages in the three Quetschentaart campaign stages.
// A baking rack crosses the lane at red; visible green time and a safety
// sensor prevent crushing or blocking a player inside the passage.
const COOLING_GATE_LEVELS={18:[[4480,2.1,3.8,0.8,0]],19:[[4640,2.7,3.0,.75,.4],[5530,2.8,2.6,.7,1.7]],20:[[1110,3.0,2.3,.65,0],[11486,3.1,2.0,.65,1.1]]};
function coolingGatePose(q,t,p){
 const cycle=q.closed+q.green+q.warn,phase=((t+q.offset)%cycle+cycle)%cycle;
 const occupied=(!q.blocked&&p.x+p.w>q.x-16&&p.x<q.x+q.w+16)||(p.x+p.w>q.x&&p.x<q.x+q.w);
 const state=phase<q.closed?(occupied?'hold':'closed'):phase<q.closed+q.green?'green':'warn';
 const remain=state==='closed'?q.closed-phase:state==='green'?q.closed+q.green-phase:state==='warn'?cycle-phase:0;
 return {state,remain,blocked:state==='closed',fraction:phase/cycle};
}
function addCoolingGates(w,n){const defs=COOLING_GATE_LEVELS[n];if(!defs||w.final)return;
 w.coolingGates=defs.map(([x,closed,green,warn,offset],id)=>({id,x,y:-700,w:40,h:GROUND+700,closed,green,warn,offset,noticed:false,state:'closed',remain:closed,blocked:true,fraction:0,type:'coolingGate'}));
 // The later workshop has a pursuing pastry and a rolling dough opponent;
 // their previously safe patrol bounds and stable IDs are unchanged.
 if(n===20){const e=w.enemies.find(q=>q.id===3&&!q.hopper&&!q.roller&&!q.trayGuard);if(e)Object.assign(e,{kind:'brioche',chaser:true,chaseState:'patrol',chaseClock:0,chaseNotice:false,trackTarget:true});const r=w.enemies.find(q=>q.id===4&&!q.hopper&&!q.roller&&!q.trayGuard);if(r&&r.right-r.left>=175)Object.assign(r,{kind:'swirl',roller:true,rollState:'patrol',rollClock:1.55,rollStart:r.x,rollTarget:r.x,rollNotice:false});}
}
function updateCoolingGates(g){for(const q of g.world.coolingGates||[]){Object.assign(q,coolingGatePose(q,g.clock,g.player));if(!q.noticed&&Math.abs(g.player.x+g.player.w/2-(q.x+q.w/2))<265){q.noticed=true;g.msg('Kühlblech-Schleuse: ROT = warten. GRÜN = durchlaufen! Gelb warnt vor dem nächsten Blech.');}}}
// Warm cinnamon filling on the workshop floor. Foot contact reduces speed,
// but never damage, momentum in the air or the ability to jump. Dry phases
// permit a fast passage. Safe banks leave generous space before every gap.
const GLAZE_LEVELS={22:[[765,325,.66,3.8,2.4,0]],23:[[765,325,.58,4.2,2.0,.6],[1945,275,.54,4.6,1.8,1.6]],24:[[765,325,.45,4.8,1.65,0],[1945,275,.42,5.1,1.5,1.3],[4285,435,.38,5.2,1.4,2.4]]};
function glazePose(q,t){const cycle=q.wet+q.dry,phase=((t+q.offset)%cycle+cycle)%cycle;return {sticky:phase<q.wet,remain:phase<q.wet?q.wet-phase:cycle-phase};}
function addGlaze(w,n){if(!GLAZE_LEVELS[n]||w.final)return;w.glazes=GLAZE_LEVELS[n].map(([x,width,ratio,wet,dry,offset],id)=>({id,x,w:width,ratio,wet,dry,offset,noticed:false,...glazePose({wet,dry,offset},0)}));
 if(n===23||n===24){for(const e of w.enemies.filter(e=>n===23?[7,2007].includes(e.id):[8,2008,2011].includes(e.id)))if(!e.hopper&&!e.roller&&!e.trayGuard)Object.assign(e,{kind:'brioche',chaser:true,chaseState:'patrol',chaseClock:0,chaseNotice:false,trackTarget:true});}}
function glazeSpeed(g){let scale=1,p=g.player;for(const q of g.world.glazes||[]){Object.assign(q,glazePose(q,g.clock));if(!q.noticed&&Math.abs(p.x+p.w/2-(q.x+q.w/2))<q.w/2+190){q.noticed=true;g.msg('Zimtglasur: Warm klebt sie am Boden. Spring darüber oder nutze die trockene Phase!');}if(q.sticky&&p.ground&&Math.abs(p.y+p.h-GROUND)<3&&p.x+p.w/2>=q.x&&p.x+p.w/2<q.x+q.w)scale=Math.min(scale,q.ratio);}return scale;}
function stepChaser(e,p,right,dt){
 const dx=(p.x+p.w/2)-(e.x+e.w/2),close=Math.abs(dx)<245&&p.y+p.h>e.y-45&&p.x+p.w/2>=e.left-70&&p.x+p.w/2<=right+e.w+70;
 e.chaseClock=Math.max(0,e.chaseClock-dt);
 if(e.chaseState==='patrol'&&close){e.chaseState='warn';e.chaseClock=.65;e.dir=dx>=0?1:-1}
 if(e.chaseState==='warn'){if(e.chaseClock>0)return;e.chaseState='chase';e.chaseClock=1.35;}
 if(e.chaseState==='chase'){if(!close||e.chaseClock<=0){e.chaseState='cool';e.chaseClock=.85;return;}if(e.trackTarget)e.dir=dx>=0?1:-1;e.x=clamp(e.x+e.dir*(e.speed+72)*dt,e.left,right);return}
 if(e.chaseState==='cool'){if(e.chaseClock>0)return;e.chaseState='patrol'}
 e.x+=e.dir*e.speed*dt;if(e.x<e.left||e.x>right){e.x=clamp(e.x,e.left,right);e.dir*=-1}
}
function removeTrayGuards(w){for(const e of w.enemies){delete e.trayGuard;delete e.guardPhase;delete e.guardState;delete e.guardNotice;}}
// New campaign-only movement: one real moving rung and a deliberately
// telegraphed dough roller per selected advanced ingredient world.
const ACTIVE_MECHANICS=[3,4,6,7,8,10,11,12,14,15,16,22,23,24];
function gliderPose(q,t){return q.baseX+Math.sin(t*2*Math.PI/q.period)*q.travel;}
function addCampaignMovement(w,n){
 if(!ACTIVE_MECHANICS.includes(n))return;
 const q=w.routes[0][1];if(q?.type==='platform'&&!w.items.some(i=>i.route===0&&i.tier===1)){
  Object.assign(q,{type:'glider',oneway:true,baseX:q.x,travel:n<5?28:n<10?40:48,period:n<5?4.8:n<10?4.4:4,gliderNotice:false});w.gliders=[q];
 }
 const e=w.enemies.find(e=>e.kind==='swirl'&&!e.hopper&&!e.trayGuard&&e.right-e.left>=200);
 if(e)Object.assign(e,{roller:true,rollState:'patrol',rollClock:1.55,rollStart:e.x,rollTarget:e.x,rollNotice:false});
}
// Higher routes in later chapters now have a real bakery springboard.
// A normal grounded jump on the cushion is stronger; no automatic launch
// and no compulsory feather. Existing ingredient IDs and save schema remain stable.
const SPRING_ROUTES={7:[1],8:[2],10:[1],11:[2],12:[1,2],14:[1],15:[1,2],16:[1,2],22:[1],23:[1,2],24:[1,2],26:[1,2],27:[1,2],28:[1,2],30:[1,2],31:[1,2],32:[1,2],34:[1,2],35:[1,2],36:[1,2],38:[1,2],39:[1,2],40:[1,2]};
function addSpringRoutes(w,n){
 const routes=SPRING_ROUTES[n];if(!routes)return;
 for(const ri of routes){
  const r=w.routes[ri],q=r?.[1],top=r?.[2],item=w.items.find(i=>i.route===ri&&i.tier===2);
  if(!q||!top||!item||q.type!=='platform'||top.type!=='platform'||w.items.some(i=>i.route===ri&&i.tier===1))continue;
  const width=n===7?128:n===8?118:108,rise=n===7?94:n===8?105:112;
  Object.assign(q,{type:'spring',oneway:true,originalX:q.x,originalW:q.w,originalTopY:top.y,originalItemY:item.y,springNotice:false});
  q.x+=(q.w-width)/2;q.w=width;top.y-=rise;item.y-=rise;
  (w.springs||=[]).push(q);
 }
}
// Four original Croissant districts now have a real optional upper route.
// First level is untouched. Earlier ingredient geometry and the original three
// Goldähren IDs stay identical; the optional third token moves to the new deck.
// The unaltered ground/ingredient route remains open and safe after any fall.
const EARLY_ROOFS={
 1:{name:'Heuboden',art:'hay-deck',steps:[[168,216,145,0,0]]},
 2:{name:'Molkerei-Höhenweg',art:'dairy-deck',steps:[[168,216,118,28,4.2],[327,126,126,0,0]]},
 3:{name:'Mehllager-Galerie',art:'grain-deck',steps:[[168,216,116,0,0],[312,120,99,0,0],[418,205,96,0,0]]},
 4:{name:'Backblech-Galerie',art:'oven-deck',steps:[[162,216,116,25,3.8],[313,126,99,22,3.1],[437,205,96,0,0]]}
};
function addEarlyRoof(w,n){const d=EARLY_ROOFS[n],t=w.tokens.find(q=>q.id===2),r=w.routes.at(-1),start=r?.at(-1);if(!d||!t||!start)return;
 const roof={name:d.name,art:d.art,tokenId:t.id,oldToken:{x:t.x,y:t.y},stages:[],notice:false,removedGlider:!w.gliders};
 for(const [i,[dx,y,width,travel,period]] of d.steps.entries()){
  const q={x:start.x+dx,y,w:width,h:32,type:travel?'glider':'roof',oneway:true,earlyRoof:true,roofIndex:i,roofArt:d.art};
  if(travel){Object.assign(q,{baseX:q.x,travel,period,gliderNotice:false});(w.gliders||=[]).push(q);}
  w.platforms.push(q);roof.stages.push(q);
 }
 const last=roof.stages.at(-1);t.x=last.x+last.w/2-t.w/2;t.y=last.y-49;w.earlyRoof=roof;
}
function removeEarlyRoof(w){const r=w.earlyRoof;if(!r)return;const t=w.tokens.find(q=>q.id===r.tokenId);if(t){t.x=r.oldToken.x;t.y=r.oldToken.y;}
 w.platforms=w.platforms.filter(q=>!q.earlyRoof);if(w.gliders){w.gliders=w.gliders.filter(q=>!q.earlyRoof);if(r.removedGlider&&!w.gliders.length)delete w.gliders;}delete w.earlyRoof;
}
// Mechanical flour-sack pendulums: deliberately telegraphed, physical timed
// hazards in nine late expansion banks. A former hopper is replaced, rather
// than stacking it under the pendulum. Old ingredient/checkpoint IDs stay exact.
// A safe green corridor lasts over 3 seconds even in the final advanced world.
const PENDULUM_LEVELS={10:[0],11:[2],12:[4],14:[0],15:[2],16:[4],18:[0],19:[2],20:[4]};
function pendulumPose(q,t){
 const time=Math.max(0,(Number(t)||0)+q.phase),cycle=Math.floor(time/q.period),local=time-cycle*q.period,side=cycle%2?1:-1,rest=q.rest,warn=q.warning,sweep=q.sweep;
 let phase='rest',angle=side*q.angle,safeFor=Math.max(0,rest-local),progress=clamp(safeFor/(q.recover+rest),0,1);
 if(local>=rest&&local<rest+warn){phase='warning';safeFor=0;progress=clamp((rest+warn-local)/warn,0,1);angle+=side*Math.sin((local-rest)/warn*3*Math.PI)*.035;}
 else if(local>=rest+warn&&local<rest+warn+sweep){phase='swing';safeFor=0;const u=(local-rest-warn)/sweep;angle=side*q.angle*Math.cos(Math.PI*u);progress=1-u;}
 else if(local>=rest+warn+sweep){phase='recover';angle=-side*q.angle;safeFor=q.period-local+q.rest;progress=clamp(safeFor/(q.recover+rest),0,1);}
 return {x:q.pivotX+Math.sin(angle)*q.length,y:q.pivotY+Math.cos(angle)*q.length,angle,phase,cycle,local,side,danger:phase==='swing',safeFor,progress};
}
function pendulumHits(q,p){const l=p.x+9,r=p.x+p.w-9,t=p.y+13,b=p.y+p.h-10,cx=q.x,cy=q.y+6,x=clamp(cx,l,r),y=clamp(cy,t,b);return q.danger&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<q.radius*q.radius;}
function addPendulums(w,n){const indices=PENDULUM_LEVELS[n];if(!indices)return;
 const banks=w.floor.filter(f=>f.x>=w.initialLength);for(const j of indices){const bank=banks[j];if(!bank)continue;const c=w.checkpoints.find(q=>q.x>=bank.x&&q.x<bank.x+bank.w),oldIndex=w.enemies.findIndex(e=>e.id===1000+c?.id);if(!c||oldIndex<0)continue;
 const oldEnemy=w.enemies[oldIndex],px=bank.x+Math.min(730,bank.w-325),hard=(n-10)/10,angle=.79+hard*.10,len=215,radius=30,span=Math.sin(angle+.035)*len+radius+7,lo=px-span,hi=px+span;
 // A clear lower walkway: no ingredient, checkpoint, vent, station, gate or edge is moved into the swing arc.
 if(lo<bank.x+500||hi>bank.x+bank.w-128||w.items.some(k=>k.x<=hi&&k.x+k.w>=lo&&k.y>GROUND-220)||w.vents.some(v=>v.x<hi+22&&v.x+v.w>lo-22)||w.stations?.some(v=>v.x<hi+80&&v.x+v.w>lo-80))continue;
 const rest=2.40-hard*.45,warning=1.12-hard*.12,sweep=1.40-hard*.22,recover=1.70-hard*.20,q={id:oldEnemy.id,oldIndex,oldEnemy,pivotX:px,pivotY:GROUND-295,length:len,angle,radius,lo,hi,rest,warning,sweep,recover,period:rest+warning+sweep+recover,phase:j*.47+((n%3)*.51),noticed:false,hitCycle:-1};
 // The existing lower pastry must not patrol into the new waiting bay. Keep its ID and mechanics, but shorten the lane; restoring side modes reverses this.
 const lower=w.enemies.find(e=>e.id===2000+c.id);if(lower){const guardBefore={x:lower.x,left:lower.left,right:lower.right};const bound=lo-82-lower.w;lower.right=Math.max(lower.left,Math.min(lower.right,bound));lower.x=clamp(lower.x,lower.left,lower.right);q.lowerId=lower.id;q.lowerBefore=guardBefore;}
 q.pose=pendulumPose(q,0);Object.assign(q,{x:q.pose.x,y:q.pose.y,danger:q.pose.danger});w.enemies.splice(oldIndex,1);(w.pendulums||=[]).push(q);}
}
function removePendulums(w){for(const q of [...(w.pendulums||[])].reverse()){const lower=w.enemies.find(e=>e.id===q.lowerId);if(lower&&q.lowerBefore)Object.assign(lower,q.lowerBefore);w.enemies.splice(q.oldIndex,0,q.oldEnemy);}delete w.pendulums;}
function updatePendulums(g){const p=g.player;for(const q of g.world.pendulums||[]){q.pose=pendulumPose(q,g.clock);Object.assign(q,{x:q.pose.x,y:q.pose.y,danger:q.pose.danger});if(!q.noticed&&Math.abs(p.x+p.w/2-q.pivotX)<440){q.noticed=true;g.msg('Mehlsack-Pendel: GELB = stehen bleiben. ROT = Schwung. GRÜN = sicher unten vorbeilaufen!');}
 if(q.hitCycle!==q.pose.cycle&&p.inv<=0&&pendulumHits(q,p)){if(g.hurt('pendulum'))q.hitCycle=q.pose.cycle;}}
}
// Optional, real elevated proofing chambers. Only the added bonus steps become
// solid after the player balances a simulated temperature; required ingredients,
// the normal route, checkpoint IDs and previous scores are never moved.
const PROOF_LEVELS={4:{bank:0,lo:26,hi:30,hold:2.8,limit:8.2,reward:250,count:2},6:{bank:2,lo:26.4,hi:29.4,hold:3.8,limit:7.5,reward:300,count:2},8:{bank:0,lo:26.8,hi:29,hold:4.6,limit:8.4,reward:350,count:3},12:{bank:0,lo:27,hi:28.7,hold:5.5,limit:7.6,reward:400,count:3}};
function addProofChambers(w,n){const d=PROOF_LEVELS[n];if(!d)return;const bank=w.floor.filter(f=>f.x>=w.initialLength)[d.bank],route=bank&&w.routes.find(r=>r[0].x>=bank.x&&r[0].x<bank.x+bank.w),top=route?.at(-1);if(!top||top.y!==GROUND-242)return;const c=w.checkpoints.find(q=>q.x>=bank.x&&q.x<bank.x+bank.w);if(!c)return;
 const hard=[4,6,8,12].indexOf(n),positions=[[593,top.y-118,122-hard*7],[759,top.y-212,108-hard*6],[Math.min(925,bank.w-50-(96-hard*4)),top.y-278,96-hard*4]].slice(0,d.count),steps=positions.map(([x,y,width],j)=>({x:bank.x+x,y,w:width,h:32,type:'proofStep',oneway:true,index:j,chamberId:c.id}));
 if(steps.some(q=>q.x+q.w>bank.x+bank.w-50||w.platforms.some(p=>hit(p,q))||w.items.some(k=>hit(k,q))))return;
 const q={id:c.id,center:top.x+106,y:top.y,support:top,steps,ambient:22,temp:22,lo:d.lo,hi:d.hi,hold:d.hold,stable:0,heatRate:4.2+hard*.35,coolRate:2.25+hard*.18,limit:d.limit,reward:d.reward,open:false,done:false,expired:false,until:0,next:0,noticed:false,near:false,lastTouch:-1};w.proofChambers=[q];
}
function removeProofChambers(w){delete w.proofChambers;}
function proofNear(p,q){return !!(p.ground&&Math.abs(p.y+p.h-q.y)<3&&Math.abs(p.x+p.w/2-q.center)<=43&&Math.abs(p.vx)<=85);}
function proofOn(p,q){if(!p.ground)return null;return q.steps.find(a=>Math.abs(p.y+p.h-a.y)<3&&p.x+p.w-5>a.x&&p.x+5<a.x+a.w)||null;}
function activeProofSteps(w){return (w.proofChambers||[]).flatMap(q=>q.open||q.done?q.steps:[]);}
function updateProofChambers(g,input,dt){const p=g.player;for(const q of g.world.proofChambers||[]){
 q.near=proofNear(p,q);if(q.done)continue;const on=proofOn(p,q);
 if(!q.noticed&&Math.abs(p.x+p.w/2-q.center)<215&&Math.abs(p.y+p.h-q.y)<160){q.noticed=true;g.msg('Gärkammer-Bonus: oben stehen. HEIZEN halten / loslassen und Temperatur im Grünfeld halten. Dann über die neuen Podeste!');}
 if(q.open){
  if(!q.expired&&g.clock>q.until){q.expired=true;g.emit('proofTimeout',{id:q.id});}
  if(q.expired){if(p.ground&&!on){q.open=false;q.expired=false;q.stable=0;q.temp=q.ambient;q.next=0;q.lastTouch=-1;}continue;}
  if(on&&on.index!==q.lastTouch){q.lastTouch=on.index;if(on.index===q.next){q.next++;g.emit('proofStep',{id:q.id,step:q.next,total:q.steps.length,x:on.x+on.w/2,y:on.y});}else if(on.index>q.next)g.emit('proofOrder',{id:q.id,next:q.next+1});}else if(!on)q.lastTouch=-1;
  if(q.next===q.steps.length){q.done=true;q.open=true;q.expired=false;q.temp=(q.lo+q.hi)/2;g.score+=q.reward;g.emit('proofReward',{id:q.id,score:q.reward,x:on.x+on.w/2,y:on.y});g.checkpointSave=g.snapshot();}continue;
 }
 const heating=q.near&&!!input.act;q.temp=clamp(q.temp+(heating?q.heatRate:-q.coolRate)*dt,q.ambient,34.5);
 const green=q.temp>=q.lo&&q.temp<=q.hi;if(q.near&&green)q.stable=Math.min(q.hold,q.stable+dt);else q.stable=Math.max(0,q.stable-dt*(q.near?1.8:2.6));
 if(q.near&&q.stable>=q.hold-1e-8){q.open=true;q.until=g.clock+q.limit;q.next=0;q.lastTouch=-1;if(input.act)g.proofSuppress=true;g.emit('proofOpen',{id:q.id,count:q.steps.length,seconds:q.limit,x:q.center,y:q.y});}
 }}
// Optional real mill-wheel baskets. The stationary spokes are scenic;
// only the visible upright baskets of an activated wheel are solid.
const WHEEL_LEVELS={10:{gap:6,period:7.6,reward:125},12:{gap:11,period:6.8,reward:150},14:{gap:6,period:6.2,reward:175},18:{gap:7,period:5.6,reward:200}};
function wheelPose(q,i,clock){const angle=(clock-q.start)/q.period*Math.PI*2+i*Math.PI/2,center=q.center+Math.cos(angle)*q.radius;return {x:center-q.width/2,y:q.pivotY+Math.sin(angle)*q.radius-15,center,angle};}
function addWheelRoutes(w,n){const d=WHEEL_LEVELS[n];if(!d)return;const gap=w.gaps[d.gap];if(!gap)return;const a=gap[0],b=gap[1];if(!(b-a>160&&b-a<220))return;
 const q={id:d.gap,a,b,center:(a+b)/2,pivotY:GROUND-168,radius:(b-a)/2+46,width:102,period:d.period,reward:d.reward,start:0,active:false,done:false,noticed:false,baskets:[]};
 for(let i=0;i<4;i++){const pose=wheelPose(q,i,0);q.baskets.push({id:i,x:pose.x,y:pose.y,w:q.width,h:30,oneway:true,type:'wheelBasket',ridingFrom:null});}w.wheelRoutes=[q];
}
function removeWheelRoutes(w){delete w.wheelRoutes;}
function wheelLeverNear(p,q){const x=p.x+p.w/2;return p.ground&&Math.abs(p.y+p.h-GROUND)<3&&Math.abs(p.vx)<=85&&Math.min(Math.abs(x-(q.a-64)),Math.abs(x-(q.b+64)))<=58;}
function wheelAboard(p,q){return q.active&&p.ground?q.baskets.find(b=>Math.abs(p.y+p.h-b.y)<2&&p.x+p.w-5>b.x&&p.x+5<b.x+b.w)||null:null;}
function wheelSide(q,x){return x<=q.a-15?'left':x>=q.b+15?'right':null;}
function wheelBoardCandidate(q,p,t,delay=0){if(!q.active||!p.ground||Math.abs(p.y+p.h-GROUND)>3||Math.abs(p.vx)>85||!wheelSide(q,p.x+p.w/2))return null;
 const x=p.x,side=wheelSide(q,x+p.w/2);if(Math.abs(x+p.w/2-(side==='left'?q.a-64:q.b+64))>92)return null;
 let feet=GROUND,vy=-780;const dt=1/60;
 for(let j=1;j<=64;j++){const old=feet;vy+=1530*dt;feet+=vy*dt;if(vy<0)continue;for(let i=0;i<4;i++){const b=wheelPose(q,i,t+delay+j*dt);if(old<=b.y+7&&feet>=b.y&&x+p.w-5>b.x&&x+5<b.x+q.width&&wheelSide(q,b.center)===side)return {id:i,seconds:j*dt};}if(feet>=GROUND)break;}return null;}
function activeWheelBaskets(w){return (w.wheelRoutes||[]).flatMap(q=>q.active?q.baskets:[]);}
function moveWheels(g){const p=g.player;for(const q of g.world.wheelRoutes||[]){const on=wheelAboard(p,q),cx=p.x+p.w/2;if(!q.noticed&&Math.abs(cx-q.center)<340){q.noticed=true;g.msg('Mühlenrad: freiwillig! Am Ufer stehen, RAD STARTEN tippen. Bei GRÜN springen, mitfahren und am anderen Ufer abspringen.');}if(!q.active)continue;
 for(const b of q.baskets){const previous=b.x+b.w/2,oldX=b.x,oldY=b.y,next=wheelPose(q,b.id,g.clock);b.x=next.x;b.y=next.y;
  if(b===on){p.x+=b.x-oldX;p.y+=b.y-oldY;const side=wheelSide(q,next.center);if(!b.ridingFrom)b.ridingFrom=wheelSide(q,previous)||side;if(side&&b.ridingFrom&&side!==b.ridingFrom&&!q.done){q.done=true;g.score+=q.reward;g.emit('wheelReward',{id:q.id,score:q.reward,x:b.x+b.w/2,y:b.y});g.checkpointSave=g.snapshot();}}else b.ridingFrom=null;
 }} }
// Actual optional mechanical scales: select gram weights on a real overhead
// sorting ledge, then use a physical counterweighted lift. No required path changes.
const SCALE_LEVELS={7:{weights:[100,250,450],target:350,reward:225,speed:94},11:{weights:[100,200,300,450],target:600,reward:300,speed:105},15:{weights:[50,125,225,350,500],target:675,reward:375,speed:116},19:{weights:[125,150,225,300,400],target:775,reward:450,speed:129}};
function addScaleRoutes(w,n){const d=SCALE_LEVELS[n];if(!d)return;const bank=w.floor.find(b=>b.x>=w.initialLength),route=bank&&w.routes.find(r=>r[0].x>=bank.x&&r[0].x<bank.x+bank.w),support=route?.at(-1);if(!support||support.y!==GROUND-242||bank.w<1000)return;const c=w.checkpoints.find(q=>q.x>=bank.x&&q.x<bank.x+bank.w);if(!c)return;
 const tray={x:bank.x+550,y:GROUND-363,w:322,h:34,type:'scaleTray',oneway:true},deck={x:bank.x+888,y:tray.y,w:96,h:33,type:'scaleDeck',oneway:true};
 if(deck.x+deck.w>bank.x+bank.w-16||[tray,deck].some(a=>w.platforms.some(p=>hit(p,a))||w.items.some(i=>hit(i,a))))return;
 const pads=d.weights.map((g,i)=>({i,grams:g,x:tray.x+35+i*(tray.w-70)/(d.weights.length-1),chosen:false}));w.scaleRoutes=[{id:c.id,center:support.x+106,support,bankX:bank.x,tray,deck,pads,target:d.target,reward:d.reward,speed:d.speed,low:tray.y,high:tray.y-112,active:false,done:false,noticed:false,phase:'idle',armed:true,until:0}];}
function removeScaleRoutes(w){delete w.scaleRoutes;}
function scaleWeight(q){return q.pads.reduce((v,p)=>v+(p.chosen?p.grams:0),0);}
function scaleStartNear(p,q){return !q.active&&p.ground&&Math.abs(p.y+p.h-q.support.y)<3&&Math.abs(p.x+p.w/2-q.center)<49&&Math.abs(p.vx)<=85;}
function scaleSelected(p,q){if(!q.active||!p.ground||Math.abs(p.y+p.h-q.tray.y)>3||Math.abs(p.vx)>90)return null;const cx=p.x+p.w/2;return q.pads.find(a=>Math.abs(cx-a.x)<=27)||null;}
function scaleAboard(p,q){const d=q.deck,c=p.x+p.w/2;return q.active&&p.ground&&Math.abs(p.y+p.h-d.y)<2&&c>=d.x+6&&c<=d.x+d.w-6;}
function activeScalePlatforms(w){return (w.scaleRoutes||[]).flatMap(q=>q.active?[q.tray,q.deck]:[]);}
function moveScales(g,dt){const p=g.player;for(const q of g.world.scaleRoutes||[]){const cx=p.x+p.w/2;if(!q.noticed&&Math.abs(cx-q.center)<218&&Math.abs(p.y+p.h-q.support.y)<150){q.noticed=true;g.msg('Backwaage: oben an der Waage stehen, WAAGE STARTEN tippen. Gewichte passend zusammenstellen und rechts auf das Podest gehen. Freiwilliger Bonus!');}if(!q.active)continue;
 const d=q.deck,old=d.y,on=scaleAboard(p,q);
 if(q.phase==='rest'&&!on){q.phase='idle';q.armed=true;}
 if(q.phase==='idle'&&q.armed&&on&&Math.abs(p.vx)<=90&&scaleWeight(q)===q.target){q.phase='rise';q.armed=false;g.emit('scaleRise',{id:q.id});}
 if(q.phase==='rise'){if(!on){q.phase='return';}else{d.y=Math.max(q.high,d.y-q.speed*dt);if(d.y<=q.high+1e-8){q.phase='hold';q.until=g.clock+1.45;if(!q.done){q.done=true;g.score+=q.reward;g.emit('scaleReward',{id:q.id,score:q.reward,x:d.x+d.w/2,y:d.y});g.checkpointSave=g.snapshot();}}}}
 if(q.phase==='hold'&&g.clock>=q.until)q.phase='return';
 if(q.phase==='return'){d.y=Math.min(q.low,d.y+q.speed*dt);if(d.y>=q.low-1e-8)q.phase='rest';}
 if(on)p.y+=d.y-old;
 }}
// Eight new REQUIRED late-campaign banks, appended only after all historic
// geometry and stations are built. Old items, checkpoint IDs and unlocks remain.
const LATE_EXTENSIONS={15:['flour','egg','egg','flour'],16:['milk','cream','chocolate','vanilla'],19:['flour','butter','egg','sugar'],20:['plum','flour','butter','sugar']};
function addLateExtension(w,n){const keys=LATE_EXTENSIONS[n];if(!keys||w.final)return;const oldLength=w.length,oldGate=w.gate,fields=['floor','platforms','routes','items','enemies','drones','vents','lifts','conveyors','powerups','checkpoints','ferries','stationGates','gliders','springs'],counts=Object.fromEntries(fields.map(k=>[k,w[k]?.length??null])),meta={oldLength,oldGate,oldTarget:w.target,oldGaps:w.gaps,oldExpansion:w.expansion,counts,banks:[],stationId:null};w.lateExtension=meta;
 // A formerly final preparation station moves no position or requirement: its
 // completion now opens the real transition at the old exit, so it cannot be
 // missed while going into the appended district. Already saved states open it.
 const station=w.stations?.find(q=>q.gateX===null);if(station){meta.stationId=station.id;station.gateX=oldLength-40;const fullH=GROUND+790;w.stationGates.push({id:station.id,x:station.gateX,y:-700,w:36,h:fullH,fullH,opened:false,travel:0,type:'prepGate'});}
 const target=new Map(w.target);w.target=w.target.map(a=>[...a]);let end=oldLength;
 for(let j=0;j<2;j++){const hard=[15,16,19,20].indexOf(n),a=end,b=a+182+hard*3+j*5,span=1120+j*60+hard*12,bank={x:b,y:GROUND,w:span,h:H-GROUND+90,type:'ground'};w.gaps=[...w.gaps,[a,b]];w.floor.push(bank);end=b+span;
  const ci=w.checkpoints.length;w.checkpoints.push({id:ci,x:b+95,y:GROUND-96,w:70,h:96,active:false});const ri=w.routes.length;
  let first={x:b+225,y:GROUND-121,w:155,h:46,type:'platform',route:ri,tier:0},mid,top;
  if(j===0){mid={x:b+393,y:GROUND-242,w:117-hard*3,h:30,type:'glider',oneway:true,baseX:b+393,travel:27+hard*4,period:4.7-hard*.27,gliderNotice:false,route:ri,tier:1};top={x:b+568,y:GROUND-363,w:126-hard*3,h:46,type:'platform',route:ri,tier:2};(w.gliders||=[]).push(mid);}
  else{mid={x:b+412,y:GROUND-242,w:108-hard*3,h:33,type:'spring',oneway:true,route:ri,tier:1,originalX:b+393,originalW:145,originalTopY:GROUND-363,originalItemY:GROUND-423,springNotice:false};top={x:b+566,y:GROUND-363-90-hard*5,w:123-hard*3,h:46,type:'platform',route:ri,tier:2};(w.springs||=[]).push(mid);}
  w.routes.push([first,mid,top]);w.platforms.push(first,mid,top);
  const loc=[{x:top.x+top.w/2-25,y:top.y-60,route:ri,tier:2},{x:b+span-125,y:GROUND-58,route:null,tier:null}];for(let k=0;k<2;k++){const key=keys[j*2+k];w.items.push({id:w.items.length,key,...loc[k],w:50,h:60,taken:false});target.set(key,target.get(key)+1);}
  // The new arrival checkpoints and initial staircase have ample safe space.
  // A telegraphed roller and overhead oven attack are separated from the final
  // ground pickup. A distinct second-bank steam hazard has a safe waiting bay.
  const base=GROUND-58;if(j===0){const left=b+675,right=b+span-245,x=left+30;w.enemies.push({kind:'swirl',id:1000+ci,x,y:base,baseY:base,w:68,h:58,left,right,dir:1,speed:94+hard*9,stun:0,hopper:false,flight:'ground',roller:true,rollState:'patrol',rollClock:1.55,rollStart:x,rollTarget:x,rollNotice:false});const x2=b+span-260;w.drones.push({baseX:x2,baseY:224,x:x2,y:224,w:58,h:52,phase:2.1+hard*.33,stun:0,flight:'hover',danger:false,noticed:false});}
  else{const left=b+650,right=b+span-465;w.enemies.push({kind:'swirl',id:1000+ci,x:left+18,y:base,baseY:base,w:68,h:58,left,right,dir:-1,speed:98+hard*7,stun:0,hopper:true,phase:(n*.27)%4.2,flight:'ground',warned:false});const x=b+span-320;w.vents.push({x,y:GROUND-146,w:62,h:146,phase:1.1+hard*.34,flight:'cool',danger:false,noticed:false});}
  w.powerups.push({key:j===0?'heart':'shield',x:b+176,y:GROUND-54,w:48,h:52,taken:false});
  if(j===0){const id=w.gaps.length-1;w.ferries.push({id,x:a-102,y:GROUND-30,w:118,h:30,type:'ferry',oneway:true,left:a-102,right:b-14,period:6.4-hard*.18,phase:.14,used:false,ridingFrom:null});}
  meta.banks.push({x:b,w:span,gap:[a,b],checkpoint:ci,route:ri,items:[w.items.length-2,w.items.length-1],kind:j===0?'yard':'hall',notice:false});
 }
 w.length=end;w.gate=end-100;w.target=w.target.map(([key])=>[key,target.get(key)]);w.expansion=(w.expansion||0)+2;
}
function removeLateExtension(w){const m=w.lateExtension;if(!m)return;if(m.stationId!==null){const s=w.stations?.find(q=>q.id===m.stationId);if(s)s.gateX=null;}for(const [k,count] of Object.entries(m.counts)){if(count===null)delete w[k];else if(w[k])w[k].length=count;}w.length=m.oldLength;w.gate=m.oldGate;w.gaps=m.oldGaps;w.target=m.oldTarget;w.expansion=m.oldExpansion;delete w.lateExtension;}
function removeCampaignMovement(w){
 if(w.boss){delete w.boss.brioche;delete w.boss.chocolate;}
 for(const q of w.winds||[])if(Number.isFinite(q.chocolateOldSpeed)){q.speed=q.chocolateOldSpeed;delete q.chocolateOldSpeed;}
 removeLateExtension(w);
 removeScaleRoutes(w);
 removeWheelRoutes(w);
 removeProofChambers(w);
 removePendulums(w);
 removeEarlyRoof(w);
 removeCaramelRoutes(w);removePressureLifts(w);
 for(const q of w.springs||[]){
  const r=w.routes[q.route],top=r?.[2]||r?.[1],item=w.items.find(i=>i.route===q.route&&i.tier===top?.tier);
  q.x=q.originalX;q.w=q.originalW;q.type='platform';if(top&&Number.isFinite(q.originalTopY))top.y=q.originalTopY;if(item&&Number.isFinite(q.originalItemY))item.y=q.originalItemY;
  for(const k of ['oneway','originalX','originalW','originalTopY','originalItemY','springNotice','springFlash','springReady'])delete q[k];
 }
 delete w.springs;
 w.platforms=w.platforms.filter(q=>!q.castleBypass&&!q.briocheBypass);w.conveyors=w.conveyors.filter(q=>!q.openingVariety);
 for(const c of w.conveyors){if(c.briocheVariety){c.speed=c.briocheOriginalSpeed;delete c.briocheOriginalSpeed;delete c.briocheVariety;}}
 for(const q of w.gliders||[]){q.x=q.baseX;q.type='platform';delete q.oneway;delete q.baseX;delete q.travel;delete q.period;delete q.gliderNotice;}
 delete w.gliders;
 for(const e of w.enemies){if(e.briocheVariety){e.kind=e.briocheOriginalKind;delete e.briocheOriginalKind;delete e.chaser;delete e.chaseState;delete e.chaseClock;delete e.chaseNotice;delete e.trackTarget;delete e.briocheVariety;}delete e.roller;delete e.rollState;delete e.rollClock;delete e.rollStart;delete e.rollTarget;delete e.rollNotice;}
}
function stepRoller(e,p,right,dt){
 if(e.rollState==='patrol'){
  e.rollClock=Math.max(0,e.rollClock-dt);
  if(e.rollClock<=0&&Math.abs(p.x+p.w/2-(e.x+e.w/2))<385){
   const forward=e.dir>0?right-e.x:e.x-e.left,back=e.dir>0?e.x-e.left:right-e.x;if(forward<145&&back>forward)e.dir*=-1;
   e.rollStart=e.x;e.rollTarget=clamp(e.x+e.dir*190,e.left,right);
   e.rollClock=0;e.rollState='warning';
  }else{
   e.x+=e.dir*Math.min(100,e.speed)*.72*dt;
   if(e.x<e.left||e.x>right){e.x=clamp(e.x,e.left,right);e.dir*=-1;}
  }
 }else if(e.rollState==='warning'){
  e.rollClock+=dt;if(e.rollClock>=1.12){e.rollState='dash';e.rollClock=0;}
 }else if(e.rollState==='dash'){
  e.rollClock+=dt;const fraction=Math.min(1,e.rollClock/.68);
  e.x=clamp(e.rollStart+(e.rollTarget-e.rollStart)*fraction,e.left,right);
  if(fraction>=1){e.rollState='recover';e.rollClock=0;}
 }else if(e.rollState==='recover'){
  e.rollClock+=dt;if(e.rollClock>=1.42){e.rollState='patrol';e.rollClock=1.75;}
 }
}
// The Luxembourg orchard has genuinely pickable fruit on physical branches.
// A visible ripe window repeats; pressing too early never loses the fruit,
// health or points. A player must land on the branch and release/tap Action.
function harvestPose(i,t){const q=((t+i.harvest.offset)%i.harvest.period+i.harvest.period)%i.harvest.period/i.harvest.period;return {value:q,ripe:q>=i.harvest.lo&&q<=i.harvest.hi};}
function harvestReach(p,i){return !!(i.harvest&&!i.taken&&p.ground&&hit({x:i.x-16,y:i.y-12,w:i.w+32,h:i.h+24},p));}
function addQuetschHarvest(w,n){if(n===56){const fruit=w.items.filter(i=>i.route!==null&&i.key==='strudel-apple');fruit.forEach((i,j)=>{i.harvest={period:2.9,lo:.33,hi:.77,offset:(j*.67)%2.9,noticed:false};});w.harvest=fruit;for(const i of fruit){w.drones=w.drones.filter(d=>Math.abs(d.baseX-i.x)>185);w.enemies=w.enemies.filter(e=>!e.hopper||e.right+e.w<i.x-70||e.left>i.x+130||i.y<GROUND-260);}return;}if(n===39){const fruit=w.items.filter(i=>i.route!==null&&i.key==='cherry');fruit.forEach((i,j)=>{i.harvest={period:j<4?3.2:2.9,lo:j<4?.32:.39,hi:j<4?.78:.75,offset:(j*.67)%2.9,noticed:false};});w.harvest=fruit;for(const i of fruit){w.drones=w.drones.filter(d=>Math.abs(d.baseX-i.x)>185);w.enemies=w.enemies.filter(e=>!e.hopper||e.right+e.w<i.x-70||e.left>i.x+130||i.y<GROUND-260);}return;}if(n!==18)return;const fruit=w.items.filter(i=>i.route!==null&&i.key==='plum');fruit.forEach((i,j)=>{i.harvest={period:j<2?3.5:3.12,lo:j<2?.28:.34,hi:j<2?.83:.79,offset:(j*.67)%3,noticed:false};});w.harvest=fruit;for(const i of fruit){w.drones=w.drones.filter(d=>Math.abs(d.baseX-i.x)>185);w.enemies=w.enemies.filter(e=>!e.hopper||e.right+e.w<i.x-70||e.left>i.x+130||i.y<GROUND-260);}}
function sortBinX(s,index){return s.center+(index-1)*108;}
function sortSelected(s,p){const center=p.x+p.w/2;let best=-1,dist=Infinity;for(let i=0;i<3;i++){const d=Math.abs(center-sortBinX(s,i));if(d<dist){dist=d;best=i;}}return dist<=47?best:-1;}
function stretchSide(s,p){const d=p.x+p.w/2-s.center;return d>=55&&d<=155?1:d<=-55&&d>=-155?-1:Math.abs(d)<=32?0:null;}
function stationNear(p,s){return !!(p.ground&&Math.abs(p.y+p.h-GROUND)<4&&Math.abs(p.x+p.w/2-s.center)<=(s.type==='sort'||s.type==='stretch'||s.type==='wrap'||s.type==='caramel'||s.type==='coldFill'||s.type==='soak'||s.type==='steamBake'||s.type==='knot'?166:100)&&Math.abs(p.vx)<=(s.weighed?30:135));}
function holdStation(s){return s.type==='heat'||s.type==='rollDough'||s.type==='portion'||s.type==='eggMix'||s.type==='lemonPress';}
function weighDefinition(bank,title,key,target,weights){return {bank,title,art:'galette-scale',type:'sort',tart:true,weighed:true,bins:[key,key,key],weights,targetWeight:target,queue:[],hits:target,limit:0,period:1,lo:0,hi:1};}
function chouxDefinition(bank){return {bank,title:'Brandteig: aufkochen, Mehl zugeben, abbrennen',art:'station-kettle',type:'choux',period:1.28,lo:.41,hi:.72,hits:9,boilTarget:1.2};}
function eggDefinition(bank){return {bank,title:'Eier portionsweise einarbeiten',art:'station-mix',type:'eggMix',period:1.20,windows:[[.30,.48],[.54,.71],[.74,.90],[.37,.54],[.58,.74]],lo:.30,hi:.48,hits:5,eggGrams:[40,40,40,20,10]};}
function lemonPressDefinition(bank){return {bank,title:'Zitronen pressen: 150 ml Saft',art:'citron-press',type:'lemonPress',period:1.26,windows:[[.44,.68],[.57,.79],[.35,.59],[.64,.86],[.48,.71]],lo:.44,hi:.68,hits:5,juiceMl:[30,30,30,30,30]};}
function blindBakeDefinition(bank){return {bank,title:'Tarteboden blindbacken – Gewichte zuerst, dann entfernen',art:'citron-shell',type:'blindBake',period:1,lo:0,hi:1,hits:4,goal:180,low:177,high:183,firstHold:4,secondHold:3};}
function bathDefinition(bank,title,goal,hold,hits){return {bank,title,art:'station-kettle',type:'waterBath',period:1.36,lo:.41,hi:.73,hits,goal,low:goal-2,high:goal+2,stableTarget:hold};}
function stretchDefinition(bank){return {bank,title:'Ziehteig von beiden Seiten hauchdünn ausziehen',art:'strudel-table',type:'stretch',tart:true,period:1.55,lo:.35,hi:.63,hits:6,sides:[-1,1,-1,1,-1,1],windows:[[.35,.63],[.42,.70],[.51,.75],[.40,.64],[.58,.81],[.47,.72]]};}
function wrapDefinition(bank){return {bank,title:'Strudel: Seiten einschlagen, aufrollen, Naht schließen',art:'strudel-table',type:'wrap',tart:true,period:1.5,lo:.38,hi:.72,hits:4,sides:[-1,1,0,0]};}
function strudelOvenDefinition(bank){return {...ovenDefinition(bank),title:'Apfelstrudel bei 180°C goldbraun backen',closedOven:true,ovenPhases:[{goal:180,low:177,high:183,stable:4.6},{goal:180,low:177,high:183,stable:4.9}],low:177,high:183,stableTarget:4.6};}
function knotDefinition(bank){return {bank,title:'Teigstrang rollen, kreuzen, drehen und Enden befestigen',art:'pretzel-bench',type:'knot',tart:true,period:1.55,lo:.41,hi:.68,hits:6,sides:[-1,1,0,0,-1,1],holds:[true,true,false,true,false,false],windows:[[.41,.68],[.43,.68],[0,1],[.5,.72],[0,1],[0,1]],actions:['Linkes Ende dünner rollen','Rechtes Ende dünner rollen','Enden kreuzen','Doppelt verdrehen','Links am Bogen befestigen','Rechts am Bogen befestigen']};}
function soakDefinition(bank){return {bank,title:'Saaten mit 150 g Wasser als Quellstück ansetzen',art:'grain-soaker',type:'soak',tart:true,period:1.55,lo:.36,hi:.68,hits:4,sides:[-1,0,1,0],grams:[50,40,60],windows:[[.35,.61],[.38,.66],[.48,.76],[0,1]],wait:6};}
function steamBakeDefinition(bank){return {bank,title:'Mit Ofendampf backen, dann trocken ausbacken',art:'grain-valve',type:'steamBake',tart:true,period:1,lo:.54,hi:.74,hits:3,steamStable:4.5,dryStable:5.5};}
function caramelDefinition(bank){return {bank,title:'Honigkaramell: Hitze und Rühren abwechseln',art:'bienen-pot',type:'caramel',tart:true,period:1.55,lo:.36,hi:.76,hits:8,goal:108,low:94,high:114};}
function coldFillDefinition(bank){return {bank,title:'Bienenstich erst kalt füllen und vorgeschnittene Deckel auflegen',art:'bienen-table',type:'coldFill',tart:true,period:1.55,lo:.34,hi:.66,hits:7,wait:6,sides:[0,-1,0,1,-1,0,1],windows:[[0,1],[.34,.66],[.47,.74],[.39,.63],[0,1],[0,1],[0,1]]};}
function bienenOvenDefinition(bank){return {...ovenDefinition(bank),title:'Bienenstich bei 180°C goldbraun backen',closedOven:true,ovenPhases:[{goal:180,low:177,high:183,stable:4.7},{goal:180,low:177,high:183,stable:5.1}],low:177,high:183,stableTarget:4.7};}
function closedOvenDefinition(bank){const s=ovenDefinition(bank);return {...s,title:'Éclairs im geschlossenen Ofen stabil backen',closedOven:true,ovenPhases:[{goal:190,low:188,high:192,stable:3.3},{goal:170,low:168,high:172,stable:4.7}],low:188,high:192,stableTarget:3.3};}
function ovenDefinition(bank){return {bank,title:'Dreikönigskuchen – zweistufig goldbraun backen',art:'station-kettle',type:'ferment',tart:true,ovenCycle:true,ovenPhases:[{goal:200,low:198,high:202,stable:3.2},{goal:180,low:178,high:182,stable:4.1}],low:198,high:202,stableTarget:3.2,period:1,lo:0,hi:1,hits:2};}
function portionDefinition(bank,title,period,windows){return {bank,title,art:'tart-rolling',type:'portion',tart:true,period,windows,lo:windows[0][0],hi:windows[0][1],hits:windows.length};}
function sortDefinition(bank,title,bins,queue,limit=0){return {bank,title,art:'sort-crate',type:'sort',tart:true,bins,queue,hits:queue.length,limit,period:1,lo:0,hi:1};}
// Éclair chapter: actual in-world preparation tasks, not another menu.
// Earlier fourteen worlds contain none of these objects or save fields.
const PREP_STAGES={
 71:[weighDefinition(2,'Mehl auf 500 g abwiegen','flour',500,[50,100,150]),sortDefinition(10,'Mehl, Hefe und Salz bereitstellen',['flour','yeast','salt'],[0,1,2,0,2,1,0,1,2,0,1,2],35),weighDefinition(17,'Butter auf 30 g abwiegen','butter',30,[5,10,15]),{bank:-1,title:'Brezelteig glatt und elastisch kneten',art:'pretzel-dough',type:'rhythm',period:1.28,lo:.40,hi:.73,hits:12}],
 72:[weighDefinition(2,'Teigstücke auf 100 g abwiegen','pretzel-dough',100,[10,20,30]),{bank:10,title:'Teigstücke rundwirken und abgedeckt entspannen',art:'pretzel-dough',type:'drying',tart:true,resting:true,restDuration:9,period:1,lo:1,hi:1,hits:1},portionDefinition(18,'Stränge mit dickem Bauch und dünneren Enden ausrollen',1.40,[[.28,.47],[.48,.67],[.72,.90],[.39,.56],[.62,.80],[.31,.48]]),knotDefinition(-1)],
 73:[weighDefinition(2,'Speisenatron auf 50 g abwiegen','baking-soda',50,[5,10,20]),sortDefinition(10,'Speisenatron, Wasser und geformte Brezeln bereitstellen',['baking-soda','water','pretzel-dough'],[1,0,2,1,0,2,1,2,0,1,0,2],35),{...portionDefinition(19,'Virtuelles Natronbad: Brezeln einzeln gleichmäßig eintauchen',1.6,[[.42,.63],[.42,.63],[.42,.63],[.42,.63],[.42,.63],[.42,.63]]),art:'pretzel-pot'}, {bank:-1,title:'Getauchte Brezeln vorsichtig abtropfen',art:'pretzel-pot',type:'drying',tart:true,resting:true,restDuration:8,period:1,lo:1,hi:1,hits:1}],
 74:[sortDefinition(2,'Grobes Salz, Brezel und Blech bereitstellen',['salt','pretzel-dough','flour'],[0,1,2,1,0,2,0,1,2,0,1,2],34),portionDefinition(10,'Brezelbäuche einschneiden und gleichmäßig salzen',1.35,[[.28,.47],[.49,.65],[.72,.88],[.39,.55],[.61,.78],[.31,.48]]),{...ovenDefinition(20),title:'Brezeln bei 220°C goldbraun backen',closedOven:true,ovenPhases:[{goal:220,low:217,high:223,stable:4.7},{goal:210,low:207,high:213,stable:5.1}],low:217,high:223,stableTarget:4.7},{bank:-1,title:'Knusprige Brezeln auf dem Gitter abkühlen',art:'pretzel',type:'drying',tart:true,cooling:true,resting:true,restDuration:8,period:1,lo:1,hi:1,hits:1}],

 66:[weighDefinition(2,'Vollkornmehl auf 400 g abwiegen','wholegrain',400,[50,100,150]),sortDefinition(9,'Saaten, Mehl und Salz sortieren',['grain-mix','wholegrain','salt'],[0,1,2,0,1,0,2,1,0,2,0,1],36),portionDefinition(16,'Saaten für das Quellstück abteilen',1.40,[[.28,.47],[.48,.67],[.72,.90],[.39,.56],[.62,.80],[.31,.48]]),{bank:-1,title:'Trockene Saaten gut durchmischen',art:'grain-soaker',type:'rhythm',period:1.30,lo:.40,hi:.73,hits:10}],
 67:[weighDefinition(2,'Saaten auf 100 g abwiegen','grain-mix',100,[10,20,30]),soakDefinition(10),{bank:18,title:'Quellstück abgedeckt im Kühlschrank ruhen lassen',art:'grain-soaker',type:'drying',tart:true,resting:true,restDuration:9,period:1,lo:1,hi:1,hits:1},sortDefinition(-1,'Quellstück, Wasser und Vollkornmehl bereitstellen',['grain-mix','water','wholegrain'],[0,1,2,0,1,2,1,0,2,1],34)],
 68:[weighDefinition(2,'Teigportion auf etwa 100 g wiegen','wholegrain',100,[10,20,30]),{bank:10,title:'Vollkorn-Hefeteig langsam und gründlich kneten',art:'grain-rolls',type:'rhythm',tart:true,period:1.28,lo:.40,hi:.72,hits:12},portionDefinition(18,'Teiglinge gleichmäßig rundwirken',1.40,[[.29,.48],[.52,.68],[.74,.90],[.39,.54],[.60,.79],[.30,.48],[.50,.68],[.68,.88]]),{bank:-1,title:'Runde Teiglinge zur Stückgare abdecken',art:'grain-rolls',type:'drying',tart:true,resting:true,restDuration:10,period:1,lo:1,hi:1,hits:1}],
 69:[weighDefinition(2,'Saaten zum Bestreuen auf 40 g abwiegen','grain-mix',40,[5,10,20]),sortDefinition(10,'Feuchte Teiglinge gleichmäßig in Saaten wenden',['water','grain-mix','wholegrain'],[0,1,2,0,1,0,1,2,0,1,2,1],34),portionDefinition(19,'Brötchen auf der Backfläche einsetzen',1.30,[[.28,.47],[.49,.65],[.72,.88],[.39,.55],[.61,.78],[.31,.48]]),steamBakeDefinition(-1)],

 61:[weighDefinition(2,'Honig auf 40 g abwiegen','honey',40,[5,10,20]),sortDefinition(9,'Honig, Mandelblättchen und Butter bereitstellen',['honey','almond-flakes','butter'],[0,1,2,1,0,2,0,1,2,1,0,2],35),portionDefinition(16,'Mandelblättchen gleichmäßig abteilen',1.45,[[.28,.47],[.48,.67],[.72,.90],[.39,.56],[.62,.80],[.31,.48]]),{bank:-1,title:'Trockene und flüssige Zutaten trennen',art:'bienen-table',type:'rhythm',tart:true,period:1.45,lo:.41,hi:.75,hits:8}],
 62:[weighDefinition(2,'Mehl für Hefeteig auf 300 g wiegen','flour',300,[25,50,100]),{bank:9,title:'Mehl, Milch, Hefe, Ei und Butter elastisch kneten',art:'station-mix',type:'rhythm',tart:true,period:1.35,lo:.39,hi:.74,hits:10},{bank:17,title:'Hefeteig zugedeckt zur doppelten Größe gehen lassen',art:'station-mix',type:'drying',tart:true,resting:true,restDuration:9,period:1,lo:1,hi:1,hits:1},portionDefinition(-1,'Teig vorsichtig in die Form ausrollen',1.48,[[.29,.49],[.46,.65],[.65,.85],[.37,.59],[.55,.76]])],
 63:[weighDefinition(2,'Mandelblättchen auf 150 g wiegen','almond-flakes',150,[25,50,75]),caramelDefinition(10),portionDefinition(18,'Mandel-Honig-Masse gleichmäßig auf Hefeteig verteilen',1.35,[[.30,.48],[.52,.68],[.73,.90],[.39,.54],[.60,.78],[.32,.48]]),bienenOvenDefinition(-1)],
 64:[weighDefinition(2,'Stärke für Vanillecreme auf 35 g wiegen','starch',35,[5,10,20]),{...chouxDefinition(10),custard:true,title:'Vanillemilch aufkochen, Stärkemischung einrühren und abbinden',art:'station-finish',hits:10}, {bank:19,title:'Gebäck und Vanillecreme vollständig abkühlen',art:'bienen-table',type:'drying',tart:true,cooling:true,resting:true,restDuration:10,period:1,lo:1,hi:1,hits:1},coldFillDefinition(-1)],
 56:[weighDefinition(2,'Zucker für die Apfelfülle auf 70 g wiegen','sugar',70,[10,20,40]),sortDefinition(8,'Reife Äpfel, Zitrone und Zimt bereitstellen',['strudel-apple','lemon','cinnamon'],[0,1,0,2,0,1,2,0,2,1,0,2],35),portionDefinition(15,'Äpfel schälen, entkernen und fein schneiden',1.45,[[.27,.47],[.48,.67],[.72,.90],[.39,.56],[.62,.80],[.31,.48]]),{bank:-1,title:'Apfelscheiben mit Zitrone vermengen',art:'strudel-fill',type:'rhythm',tart:true,period:1.45,lo:.41,hi:.75,hits:8}],
 57:[weighDefinition(2,'Mehl für Ziehteig auf 250 g wiegen','flour',250,[25,50,100]),{bank:9,title:'Mehl, Wasser, Öl und Salz elastisch kneten',art:'strudel-table',type:'rhythm',tart:true,period:1.35,lo:.39,hi:.74,hits:10},{bank:16,title:'Geölte Teigkugel zugedeckt ruhen lassen',art:'strudel-table',type:'drying',tart:true,resting:true,restDuration:8,period:1,lo:1,hi:1,hits:1},stretchDefinition(-1)],
 58:[weighDefinition(2,'Butter für die Brösel auf 50 g wiegen','butter',50,[10,15,25]),{bank:9,title:'Semmelbrösel in Butter goldbraun rösten',art:'strudel-fill',type:'rhythm',tart:true,period:1.35,lo:.40,hi:.72,hits:10},sortDefinition(17,'Äpfel, Zucker und Zimt schonend vermischen',['strudel-apple','sugar','cinnamon'],[0,1,0,2,0,1,2,0,0,2,1,0],34),portionDefinition(-1,'Butterbrösel und Apfelfülle auf dem Teig verteilen',1.36,[[.30,.48],[.52,.68],[.73,.90],[.39,.54],[.60,.78],[.32,.48]])],
 59:[{bank:2,title:'Ziehteig mit geschmolzener Butter bestreichen',art:'strudel-table',type:'rhythm',tart:true,period:1.35,lo:.42,hi:.75,hits:8},wrapDefinition(10),strudelOvenDefinition(18),{bank:-1,title:'Goldbraunen Strudel kurz abkühlen lassen',art:'strudel',type:'drying',tart:true,cooling:true,resting:true,restDuration:7,period:1,lo:1,hi:1,hits:1}],
 51:[weighDefinition(2,'Puderzucker auf 70 g wiegen','sugar',70,[10,20,40]),sortDefinition(8,'Zitronen, Zucker und Eier bereitstellen',['lemon','sugar','egg'],[0,1,2,0,2,1,0,2,0,1,2,0],36),lemonPressDefinition(15),{bank:-1,title:'Zitronensaft durch ein Sieb geben',art:'citron-press',type:'rhythm',tart:true,period:1.45,lo:.42,hi:.74,hits:7}],
 52:[weighDefinition(2,'Butter auf 100 g wiegen','butter',100,[20,30,50]),portionDefinition(8,'Mürbeteig 3 mm dünn ausrollen',1.40,[[.28,.45],[.49,.66],[.73,.90],[.39,.56],[.61,.78],[.31,.48]]),{bank:15,title:'Mürbeteig in der Tarteform kalt ruhen lassen',art:'citron-shell',type:'drying',tart:true,cooling:true,resting:true,restDuration:7,period:1,lo:1,hi:1,hits:1},blindBakeDefinition(-1)],
 53:[sortDefinition(2,'Zitronensaft, Ei und Zucker vorbereiten',['lemon','egg','sugar'],[0,1,2,1,0,2,0,1,2,1,0,2],35),bathDefinition(9,'Zitronencreme im Wasserbad auf 77°C rühren',77,4.2,8),portionDefinition(16,'Butter in die warme Zitronencreme einarbeiten',1.33,[[.30,.46],[.51,.67],[.73,.90],[.37,.54],[.60,.77],[.31,.49]]),{bank:-1,title:'Zitronencreme im gebackenen Boden kühlen',art:'citron',type:'drying',tart:true,cooling:true,resting:true,restDuration:7.8,period:1,lo:1,hi:1,hits:1}],
 54:[weighDefinition(2,'Baiser-Zucker auf 120 g wiegen','sugar',120,[20,30,50]),bathDefinition(9,'Schweizer Baiser im Wasserbad auf mindestens 71°C erwärmen',73,4.6,10),portionDefinition(17,'Zehn Baiser-Spitzen formen',1.26,[[.26,.43],[.50,.65],[.74,.88],[.38,.55],[.61,.76],[.29,.46],[.52,.68],[.76,.91],[.41,.56],[.60,.76]]),{bank:-1,title:'Baiser-Spitzen goldgelb fertigstellen',art:'citron',type:'heat',tart:true,period:1.18,lo:.65,hi:.85,hits:1}],
 46:[weighDefinition(2,'Craquelin – Butter auf 45 g wiegen','butter',45,[10,15,25]),weighDefinition(7,'Braunen Zucker auf 50 g wiegen','sugar',50,[10,20,30]),portionDefinition(14,'Craquelin 2 mm dünn ausrollen',1.38,[[.28,.45],[.50,.65],[.74,.89],[.37,.54],[.60,.77],[.31,.48]]),{bank:-1,title:'Craquelinstreifen im Kühlschrank fest werden lassen',art:'craquelin-pipe',type:'drying',tart:true,resting:true,cooling:true,restDuration:6,period:1,lo:1,hi:1,hits:1}],
 47:[sortDefinition(2,'Wasser, Milch und Butter abmessen',['water','milk','butter'],[0,1,2,0,1,2,0,2,1,0,2,1],36),chouxDefinition(7),{bank:14,title:'Heißen Brandteig vor den Eiern abkühlen',art:'station-mix',type:'drying',tart:true,resting:true,cooling:true,restDuration:7,period:1,lo:1,hi:1,hits:1},eggDefinition(-1)],
 48:[portionDefinition(2,'Brandteig in zehn gleichmäßige Stangen spritzen',1.30,[[.26,.42],[.48,.63],[.72,.87],[.38,.54],[.59,.73],[.30,.45],[.51,.67],[.74,.89],[.39,.54],[.59,.75]]),{bank:8,title:'Zehn Craquelinstreifen auflegen',art:'craquelin-pipe',type:'rhythm',tart:true,period:1.22,lo:.42,hi:.71,hits:10},closedOvenDefinition(15),{bank:-1,title:'Gebäckhüllen vollständig auskühlen lassen',art:'craquelin-eclair',type:'drying',tart:true,cooling:true,restDuration:7.5,period:1,lo:1,hi:1,hits:1}],
 49:[sortDefinition(2,'Milch, Vanille und Eigelb für Creme bereitstellen',['milk','vanilla','egg'],[0,1,2,0,2,1,0,2,1,0,1,2],35),{bank:9,title:'Vanillecreme aufkochen und glatt rühren',art:'station-kettle',type:'rhythm',tart:true,period:1.25,lo:.39,hi:.70,hits:10},{bank:16,title:'Vanillecreme rasch abkühlen und kalt stellen',art:'station-finish',type:'drying',tart:true,cooling:true,resting:true,restDuration:7,period:1,lo:1,hi:1,hits:1},portionDefinition(-1,'Éclairs kalt füllen und Schokoglasur dosieren',1.28,[[.27,.42],[.50,.65],[.74,.90],[.39,.54],[.60,.75],[.29,.43],[.52,.68],[.73,.88]])],
 42:[weighDefinition(2,'Mandeln auf 120 g wiegen','almond',120,[20,30,50]),sortDefinition(7,'Blätterteig, Mandeln und Zucker bereitstellen',['puffDisc','almond','sugar'],[0,1,2,1,0,2,0,1,2,1,0],32),portionDefinition(13,'Blätterteigplatten behutsam ausrollen',1.42,[[.25,.43],[.50,.66],[.73,.90],[.37,.54],[.60,.76]]),{bank:-1,title:'Teigplatten kurz kalt stellen',art:'station-finish',type:'drying',tart:true,resting:true,cooling:true,restDuration:5.5,period:1,lo:1,hi:1,hits:1}],
 43:[weighDefinition(2,'Butter auf 90 g wiegen','butter',90,[15,35,40]),weighDefinition(6,'Zucker auf 90 g wiegen','sugar',90,[10,25,55]),{bank:12,title:'Mandelcreme, Ei und Vanille cremig rühren',art:'station-mix',type:'rhythm',tart:true,period:1.28,lo:.41,hi:.70,hits:9},portionDefinition(-1,'Mandelmasse gleichmäßig verteilen',1.38,[[.27,.44],[.49,.65],[.72,.89],[.39,.55],[.61,.77],[.30,.46],[.55,.71]])],
 44:[{bank:2,title:'Zwei Blätterteigplatten sauber zusammenlegen',art:'tart-rolling',type:'sort',tart:true,bins:['puffDisc','almond','egg'],queue:[0,1,1,2,0,2],hits:6,limit:22,period:1,lo:0,hi:1},portionDefinition(7,'Rand verschließen und Muster ritzen',1.32,[[.27,.42],[.53,.67],[.76,.91],[.41,.56],[.62,.76],[.30,.45]]),{bank:14,title:'Mit Ei dünn bestreichen',art:'station-finish',type:'rhythm',tart:true,period:1.25,lo:.42,hi:.70,hits:9},ovenDefinition(-1)],
 38:[sortDefinition(2,'Eier, Zucker und Mehl bereitstellen',['egg','sugar','flour'],[0,1,2,0,2,1,0,1,2,0],29),{bank:6,title:'Eier und Zucker luftig aufschlagen',art:'station-mix',type:'rhythm',tart:true,period:1.40,lo:.42,hi:.72,hits:7},portionDefinition(11,'Kakao und Mehl vorsichtig unterheben',1.42,[[.28,.45],[.49,.65],[.72,.88],[.38,.55],[.61,.78]]),{bank:-1,title:'Biskuit backbereit machen',art:'station-kettle',type:'heat',tart:true,period:1.33,lo:.62,hi:.83,hits:1}],
 39:[sortDefinition(2,'Kirschen, Zucker und Stärke sortieren',['cherry','sugar','starch'],[0,1,2,0,2,0,1,2,0,1,0],32),{bank:6,title:'Kirschsaft und Stärke glatt anrühren',art:'station-mix',type:'rhythm',tart:true,period:1.35,lo:.42,hi:.74,hits:7},{bank:12,title:'Kirschfüllung kurz aufkochen',art:'station-kettle',type:'heat',tart:true,period:1.32,lo:.62,hi:.83,hits:1},{bank:-1,title:'Kirschfüllung vollständig abkühlen',art:'station-finish',type:'drying',tart:true,resting:true,cooling:true,restDuration:5.8,period:1,lo:1,hi:1,hits:1}],
 40:[{bank:2,title:'Kalte Sahne luftig aufschlagen',art:'station-mix',type:'rhythm',tart:true,period:1.35,lo:.40,hi:.72,hits:8},{bank:6,title:'Torte Schicht für Schicht zusammensetzen',art:'station-finish',type:'sort',tart:true,layered:true,bins:['cakeBase','cherry','cream'],queue:[0,1,2,0,2,0,2],hits:7,limit:24,period:1,lo:0,hi:1},portionDefinition(12,'Sahnetupfen gleichmäßig spritzen',1.38,[[.26,.43],[.48,.65],[.72,.88],[.38,.55],[.59,.77],[.29,.46],[.50,.68]]),{bank:-1,title:'Torte gut durchkühlen lassen',art:'station-finish',type:'drying',tart:true,resting:true,cooling:true,restDuration:7,period:1,lo:1,hi:1,hits:1}],

 34:[sortDefinition(2,'Mehl, Wasser und aktiven Starter abwiegen',['flour','water','starter'],[0,2,1,0,1,2,1,0,2],29),{bank:6,title:'Starter füttern und vermischen',art:'station-mix',type:'rhythm',period:1.55,lo:.42,hi:.73,hits:6},{bank:11,title:'Starter bei milder Temperatur reifen lassen',art:'proof-cabinet',type:'ferment',tart:true,low:23,high:26,stableTarget:3.3,period:1,lo:0,hi:1,hits:1},{bank:-1,title:'Mehl und Wasser ruhen lassen',art:'station-mix',type:'drying',tart:true,resting:true,restDuration:3.8,period:1,lo:1,hi:1,hits:1}],
 35:[portionDefinition(2,'Wasser und Salz in den Teig einarbeiten',1.45,[[.28,.45],[.49,.66],[.73,.90],[.39,.56]]),{bank:6,title:'Dehnen und Falten – Teig stärken',art:'tart-rolling',type:'sort',tart:true,shape:true,fold:true,bins:['foldStretch','foldLay','foldTurn'],queue:[0,1,2,0,1,2,0,1,2,0,1,2],hits:12,limit:32,period:1,lo:0,hi:1},{bank:11,title:'Stockgare – gleichmäßige Teigtemperatur',art:'proof-cabinet',type:'ferment',tart:true,low:24,high:26,stableTarget:4.7,period:1,lo:0,hi:1,hits:1},{bank:-1,title:'Vorformen und Teig entspannen',art:'station-mix',type:'drying',tart:true,resting:true,restDuration:5.0,period:1,lo:1,hi:1,hits:1}],
 36:[sortDefinition(2,'Brotteig, Mehl und Wasser vorbereiten',['starter','flour','water'],[0,1,2,0,2,1,0,2,1,0,2],32),portionDefinition(6,'Brot formen und mit Spannung einschlagen',1.4,[[.28,.44],[.49,.65],[.72,.88],[.40,.56],[.61,.78]]),{bank:12,title:'Stückgare – ruhige Reifung',art:'proof-cabinet',type:'ferment',tart:true,low:24,high:25.5,stableTarget:6,period:1,lo:0,hi:1,hits:1},{bank:-1,title:'Laib einschneiden und den Ofen vorbereiten',art:'station-kettle',type:'heat',tart:true,period:1.36,lo:.62,hi:.83,hits:1}],

 30:[sortDefinition(2,'Mandeln, Puderzucker und Eiweiß bereitstellen',['almond','sugar','eggwhite'],[0,2,1,0,1,2,0,2],25),{bank:6,title:'Mandeln und Puderzucker fein sieben',art:'station-mix',type:'rhythm',period:1.55,lo:.40,hi:.73,hits:5},portionDefinition(10,'Mandelmasse gleichmäßig abwiegen',1.45,[[.27,.45],[.48,.65],[.72,.89],[.40,.56]]),{bank:-1,title:'Trockene Mischung bereitstellen',art:'station-mix',type:'rhythm',period:1.45,lo:.40,hi:.72,hits:5}],
 31:[sortDefinition(2,'Eiweiß, Zucker und Mandeln sortieren',['eggwhite','sugar','almond'],[0,1,0,2,1,0,2,0,1],29),{bank:6,title:'Glänzenden Eischnee aufschlagen',art:'station-mix',type:'rhythm',period:1.45,lo:.42,hi:.75,hits:6},portionDefinition(10,'Macaronage – Masse falten',1.40,[[.25,.44],[.49,.66],[.71,.89],[.37,.54],[.60,.77]]),portionDefinition(-1,'Gleichmäßige Macaron-Schalen spritzen',1.35,[[.29,.45],[.46,.63],[.68,.85],[.38,.55],[.55,.72]])],
 32:[{bank:2,title:'Schalen antrocknen lassen',art:'station-finish',type:'drying',restDuration:3.5,period:1,hits:1,lo:1,hi:1},portionDefinition(6,'Ganache aus Sahne und Schokolade',1.38,[[.29,.46],[.50,.66],[.74,.90],[.42,.58]]),{bank:11,title:'Schalen vor dem Ofen trocknen',art:'station-finish',type:'drying',restDuration:5.0,period:1,hits:1,lo:1,hi:1},{bank:-1,title:'Macaron-Schalen abkühlen lassen',art:'station-finish',type:'drying',restDuration:6.5,period:1,hits:1,lo:1,hi:1}],

 14:[{bank:0,title:'Wasser bereitstellen',art:'station-kettle',type:'heat',period:1.55,lo:.57,hi:.90,hits:1},
     {bank:-1,title:'Brandteig-Grundlage',art:'station-kettle',type:'heat',period:1.45,lo:.60,hi:.87,hits:1}],
 15:[{bank:0,title:'Mehl sieben',art:'station-mix',type:'rhythm',period:1.75,lo:.37,hi:.72,hits:2},
     {bank:3,title:'Eier einarbeiten',art:'station-mix',type:'rhythm',period:1.55,lo:.43,hi:.73,hits:3},
     {bank:-1,title:'Brandteig spritzen',art:'station-mix',type:'rhythm',period:1.45,lo:.44,hi:.74,hits:3}],
 16:[{bank:0,title:'Milch erwärmen',art:'station-finish',type:'heat',period:1.35,lo:.60,hi:.87,hits:1},
     {bank:4,title:'Creme mit Vanille rühren',art:'station-finish',type:'rhythm',period:1.32,lo:.44,hi:.75,hits:4},
     {bank:-1,title:'Schokoladenglasur',art:'station-finish',type:'heat',period:1.25,lo:.63,hi:.90,hits:1}],
 19:[sortDefinition(2,'Mehl, Butter, Ei sortieren',['flour','butter','egg'],[0,2,1,0,2]),sortDefinition(6,'Vorratskisten ordnen',['sugar','flour','butter'],[1,2,0,1,0,2],20),sortDefinition(10,'Backwaren-Lieferung sortieren',['egg','sugar','butter'],[0,2,1,2,0,1,2],17)],
 22:[sortDefinition(2,'Mehl, Milch, Hefe bereitstellen',['flour','milk','yeast'],[0,1,2,0,1,2]),portionDefinition(5,'Teig glatt kneten',1.45,[[.28,.49],[.48,.69],[.66,.86]]),{bank:-1,title:'Teig vorbereiten',art:'station-mix',type:'rhythm',tart:true,period:1.55,lo:.42,hi:.76,hits:4}],
 23:[portionDefinition(2,'Teig in Portionen teilen',1.50,[[.36,.55],[.55,.73],[.72,.89]]),sortDefinition(6,'Butter, Zucker, Ei sortieren',['butter','sugar','egg'],[0,2,1,0,1,2,0],21),portionDefinition(10,'Teig gleichmäßig ausrollen',1.42,[[.25,.44],[.47,.66],[.68,.87]]),{bank:-1,title:'Teigplatten bereitstellen',art:'tart-rolling',type:'rhythm',tart:true,period:1.45,lo:.41,hi:.70,hits:5}],
 24:[portionDefinition(2,'Zimtfüllung verteilen',1.55,[[.33,.50],[.53,.70],[.72,.89]]),sortDefinition(6,'Füllung vorbereiten',['cinnamon','sugar','butter'],[0,1,2,0,1,2,1,0],22),portionDefinition(10,'Spiralen abteilen',1.40,[[.30,.48],[.50,.68],[.73,.91]]),portionDefinition(-1,'Schnecken aufrollen',1.45,[[.31,.48],[.53,.70],[.72,.89]])],
 26:[sortDefinition(2,'Mehl, Hefe, Milch bereitstellen',['flour','yeast','milk'],[0,2,1,0,1,2],24),portionDefinition(6,'Butterplatten gleichmäßig ausrollen',1.50,[[.28,.47],[.48,.67],[.70,.88]]),{bank:10,title:'Teigband kneten',art:'station-mix',type:'rhythm',tart:true,period:1.55,lo:.41,hi:.75,hits:5},{bank:-1,title:'Kalter Grundteig',art:'station-mix',type:'rhythm',period:1.4,lo:.43,hi:.72,hits:5}],
 27:[portionDefinition(2,'Butter einschlagen und tourieren',1.48,[[.34,.53],[.57,.74],[.74,.90]]),sortDefinition(6,'Teig und Tourierbutter bereitstellen',['flour','butter','egg'],[1,0,2,1,0,1,2,0,1],26),portionDefinition(10,'Dreimal gleichmäßig falten',1.43,[[.25,.44],[.47,.65],[.70,.87]]),{bank:-1,title:'Plunderteig fertig tourieren',art:'tart-rolling',type:'rhythm',period:1.4,lo:.42,hi:.70,hits:6}],
 28:[portionDefinition(2,'Bretzel-Stränge gleichmäßig rollen',1.49,[[.27,.46],[.51,.69],[.71,.89]]),sortDefinition(7,'Zucker, Ei und Mandelbelag sortieren',['sugar','egg','almond'],[0,2,1,2,0,1,0,2,1,2],28),{bank:11,title:'Bretzel-Formtour – folgen, kreuzen, wenden',art:'tart-rolling',type:'sort',tart:true,shape:true,bins:['twistLeft','twistCross','twistRight'],queue:[0,1,2,1,0,2,1,2,0],hits:9,limit:19,period:1,lo:0,hi:1},portionDefinition(-1,'Zuckerglasur dosieren',1.36,[[.30,.48],[.52,.68],[.73,.90]])],
 20:[{bank:2,title:'Mürbeteig ausrollen',art:'tart-rolling',type:'rollDough',tart:true,period:1.65,lo:.70,hi:.87,hits:1},sortDefinition(6,'Fruchtbelag vorbereiten',['plum','sugar','starch'],[0,1,2,0,2,1,0],17),{bank:10,title:'Zwetschgen auflegen',art:'tart-rolling',type:'rhythm',tart:true,period:1.38,lo:.40,hi:.72,hits:5},{bank:-1,title:'Tarterand formen',art:'tart-rolling',type:'rollDough',tart:true,period:1.45,lo:.69,hi:.86,hits:1}]
};
function addPrepStations(w,n){
 const defs=PREP_STAGES[n];if(!defs)return;
 w.stations=[];w.stationGates=[];
 defs.forEach((v,id)=>{
  const bank=v.bank<0?w.floor.at(-1):w.floor[v.bank],gateX=v.bank<0?null:bank.x+bank.w-38;
  const x=gateX===null?w.gate-(v.type==='sort'?220:160):gateX-(v.type==='sort'?205:176);
  const req=w.items.filter(i=>gateX===null||i.x+i.w<=gateX).map(i=>i.id);
  const s={...v,id,x:x-65,y:GROUND-112,w:130,h:112,center:x,key:'station',required:req,gateX,done:false,available:false,near:false,heat:0,heating:false,progress:0,timingStart:null,lastBeat:-1,noticed:false,...(v.type==='sort'?{deadline:null}:{} ),...(v.ovenCycle?{ovenPhase:0,temp:160,stable:0, ...(v.closedOven?{doorClosed:false}:{} )}:{}),...(v.type==='choux'?{chouxPhase:0,temp:25,stable:0,flourAdded:false,moisture:1}:{}),...(v.type==='eggMix'?{eggTotal:0}:{} ),...(v.type==='lemonPress'?{juiceTotal:0}:{}),...(v.type==='blindBake'?{blindPhase:0,weightsPlaced:false,temp:160,stable:0,firstBaked:false}:{}),...(v.type==='waterBath'?{bathPhase:0,temp:25,stable:0}:{} ),...(v.type==='stretch'?{stretchTension:0,stretchActive:false,stretchWidth:0}:{}),...(v.type==='wrap'?{wrapTension:0,wrapActive:false}:{} ),...(v.type==='caramel'?{temp:25,caramelPhase:0,stirClock:0,stirBeat:-1}:{}),...(v.type==='coldFill'?{coolElapsed:0,fillTension:0,fillActive:false}:{} ),...(v.type==='soak'?{soakActive:false,soakFill:0,soakRest:0}:{}),...(v.type==='knot'?{knotActive:false,knotTension:0}:{}),...(v.type==='steamBake'?{steam:0,steamPhase:0,steamTimer:0,dryTimer:0}:{} )};
  w.stations.push(s);
  if(gateX!==null){const fullH=GROUND+790;w.stationGates.push({id,x:gateX,y:-700,w:36,h:fullH,fullH,opened:false,travel:0,type:'prepGate'});}
  // Give the player a real safe work area, not an unavoidable simultaneous
  // attack. Remove only foes, steam, and conveyor portions overlapping the
  // new station in these NEW worlds, never earlier geometry.
  const margin=v.type==='sort'?245:175;
  w.enemies=w.enemies.filter(e=>e.right+e.w<x-margin||e.left>x+margin);
  w.drones=w.drones.filter(d=>Math.abs(d.baseX-x)>(v.type==='sort'?310:250));
  w.vents=w.vents.filter(q=>q.x+q.w<x-(v.type==='sort'?235:170)||q.x>x+(v.type==='sort'?235:170));
  w.conveyors=w.conveyors.filter(q=>q.x+q.w<x-(v.type==='sort'?220:145)||q.x>x+(v.type==='sort'?220:145));
 });
}
function stationPosition(s,t){
 if(s.type==='knot'){const value=clamp(s.knotTension,0,1.08);return {value,beat:s.progress,inside:!s.holds[s.progress]||value>=s.lo&&value<=s.hi};}
 if(s.type==='soak'){const waiting=s.progress===3,value=waiting?clamp(s.soakRest/s.wait,0,1):clamp(s.soakFill,0,1.08);return {value,beat:s.progress,inside:waiting?s.soakRest>=s.wait:value>=s.lo&&value<=s.hi};}
 if(s.type==='steamBake')return {value:clamp(s.steam/100,0,1),beat:s.steamPhase,inside:s.steamPhase===0?s.steam>=54&&s.steam<=74:s.steam<=16};
 if(s.type==='caramel')return {value:clamp((s.temp-25)/97,0,1),beat:Math.floor(s.stirClock/s.period),inside:s.temp>=s.low&&s.temp<=s.high,stirValue:(s.stirClock/s.period)%1};
 if(s.type==='coldFill')return {value:s.progress===0?clamp(s.coolElapsed/s.wait,0,1):clamp(s.fillTension,0,1.08),beat:s.progress,inside:s.progress===0?s.coolElapsed>=s.wait:s.progress<=3?s.fillTension>=s.lo&&s.fillTension<=s.hi:true};
 if(s.type==='stretch'||s.type==='wrap'){const tension=s.type==='stretch'?s.stretchTension:s.wrapTension;return {value:clamp(tension,0,1.08),beat:s.progress,inside:tension>=s.lo&&tension<=s.hi};}
 if(s.type==='blindBake')return {value:s.blindPhase===0||s.blindPhase===2?1:clamp((s.temp-160)/40,0,1),beat:0,inside:s.blindPhase===0||s.blindPhase===2||s.temp>=s.low&&s.temp<=s.high};
 if(s.type==='waterBath'&&s.bathPhase===0)return {value:clamp((s.temp-20)/65,0,1),beat:0,inside:s.temp>=s.low&&s.temp<=s.high};
 if(s.type==='choux'&&s.chouxPhase<2)return {value:s.chouxPhase===1?1:clamp(((s.temp||25)-25)/80,0,1),beat:0,inside:s.chouxPhase===1||s.temp>=98};
 if(s.type==='ferment')return {value:s.ovenCycle?clamp(((s.temp||160)-160)/60,0,1):clamp(((s.temp||20)-18)/16,0,1),beat:0,inside:(s.temp||20)>=s.low&&(s.temp||20)<=s.high};
 if(s.type==='drying')return {value:clamp((s.restElapsed||0)/s.restDuration,0,1),beat:0,inside:(s.restElapsed||0)>=s.restDuration};
 if(holdStation(s))return {value:clamp(s.heat,0,1.08),beat:0,inside:s.heat>=s.lo&&s.heat<=s.hi};
 if(s.type==='sort')return {value:s.limit&&s.deadline!==null?clamp((s.deadline-t)/s.limit,0,1):1,beat:s.progress,inside:true};
 const cycles=s.timingStart===null?0:Math.max(0,(t-s.timingStart)/s.period),beat=Math.floor(cycles),value=cycles-beat;
 return {value,beat,inside:value>=s.lo&&value<=s.hi};
}
function stationItem(w,id){const i=w.items[id];return i?.id===id?i:w.items.find(q=>q.id===id);}
function stationRequirements(w,s){return s.required.every(id=>!!stationItem(w,id)?.taken);}
function stationDone(g,s){
 if(s.done)return;
 s.done=true;if(s.closedOven)s.doorClosed=false;s.heating=false;s.heat=0;s.progress=s.hits;s.timingStart=null;s.near=false;if(s.type==='sort')s.deadline=null;
 const q=g.world.stationGates.find(v=>v.id===s.id);if(q)q.opened=true;
 g.score+=160;g.emit('stationComplete',{id:s.id,title:s.title,x:s.center,y:GROUND-75});g.checkpointSave=g.snapshot();
}
function updateStations(g,input,edge,release,dt){
 const w=g.world,p=g.player;
 for(const q of w.stationGates||[])if(q.opened&&q.travel<1){q.travel=Math.min(1,q.travel+dt*1.65);q.h=q.fullH*(1-q.travel);}
 for(const s of w.stations||[]){
  if(s.done)continue;
  const near=stationNear(p,s)||((s.type==='caramel'||s.type==='soak'||s.type==='steamBake'||s.type==='knot')&&p.ground&&Math.abs(p.y+p.h-GROUND)<4&&Math.abs(p.x+p.w/2-s.center)<=166),wasNear=s.near;
  if(s.type==='sort'&&s.deadline!==null&&g.clock>s.deadline){s.progress=0;s.deadline=null;g.emit('stationMiss',{id:s.id,title:s.title,reason:s.layered?'Zeitfenster vorbei. Tortenschichten neu starten – Zutaten bleiben erhalten.':s.shape?'Zeitfenster vorbei. Formtour neu starten – Zutaten bleiben erhalten.':'Zeitfenster vorbei. Kistenfolge neu starten – Zutaten bleiben erhalten.'});}
  s.near=near;s.available=stationRequirements(w,s);
  if(!near){
   if(s.closedOven&&s.doorClosed){if(s.progress>0||s.stable>0||s.temp>170)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Ofentür zu früh geöffnet! Backvorgang neu starten; alle Zutaten bleiben erhalten.'});s.doorClosed=false;}
   if(s.type==='ferment'){s.temp=s.ovenCycle?160:20;s.stable=0;if(s.ovenCycle){s.ovenPhase=0;s.progress=0;const q=s.ovenPhases[0];s.low=q.low;s.high=q.high;s.stableTarget=q.stable;}}
   if(s.type==='drying')s.restElapsed=0;
   if(s.heating){s.heating=false;s.heat=0;}if(s.type==='stretch'){s.stretchTension=0;s.stretchActive=false;}if(s.type==='wrap'){s.wrapTension=0;s.wrapActive=false;}if(s.type==='caramel'){s.temp=25;s.caramelPhase=0;s.stirClock=0;s.stirBeat=-1;s.progress=0;}if(s.type==='coldFill'){s.fillTension=0;s.fillActive=false;if(s.progress===0)s.coolElapsed=0;}if(s.type==='soak'){s.soakFill=0;s.soakActive=false;if(s.progress===3)s.soakRest=0;}if(s.type==='knot'){s.knotTension=0;s.knotActive=false;}if(s.type==='steamBake'){s.steam=0;s.steamPhase=0;s.steamTimer=0;s.dryTimer=0;s.progress=0;}
   if(s.type==='rhythm'||s.type==='choux'&&s.chouxPhase===2||s.type==='waterBath'&&s.bathPhase===1){s.timingStart=null;s.lastBeat=-1;}if(s.type==='choux'&&s.chouxPhase===0||s.type==='waterBath'&&s.bathPhase===0){s.temp=25;s.stable=0;}if(s.type==='blindBake'&&(s.blindPhase===1||s.blindPhase===3)){s.temp=160;s.stable=0;}
   s.noticed=false;continue;
  }
  if(!s.available){if(edge){let missing=s.required.filter(id=>!stationItem(w,id)?.taken).length;g.msg(s.title+': Es fehlen '+missing+' Zutaten auf diesem Weg.');}continue;}
  if(!s.noticed){s.noticed=true;g.msg(s.type==='sort'?s.title+(s.weighed?': Wähle die passenden Portionen in Gramm. Stehen bleiben, ANGRIFF kurz tippen. Exakt '+s.targetWeight+' g erreichen, Übergewicht startet nur die Waage neu.':s.layered?': Zur markierten Zutat gehen, stehen bleiben und ANGRIFF tippen. Die Torte wächst Schicht für Schicht.':s.shape?': Zur markierten Formstation gehen, stehen bleiben, ANGRIFF kurz tippen.':': Zur passenden Kiste gehen, stehen bleiben, ANGRIFF kurz tippen.'):s.type==='knot'?s.title+': Zur markierten Seite laufen, stillstehen, rollen/drehen im grünen Feld loslassen – kreuzen und befestigen kurz tippen.':s.type==='soak'?s.title+': In jede markierte Schale Wasser dosieren: halten und im Grün loslassen. Dann mittig still warten und bestätigen.':s.type==='steamBake'?s.title+': LINKS die virtuelle Dampfzufuhr halten, im Grün halten. Dann RECHTS Dampf ablassen. In der Mitte trocken ausbacken.':s.type==='caramel'?s.title+': LINKS Wärme halten; am RECHTEN Rand bei grüner Temperatur und Takt rühren. Bei Bedarf zurück zur Wärme.':s.type==='coldFill'?s.title+': In der Mitte abkühlen lassen und kurz bestätigen. Links, mittig, rechts Creme dosieren, dann 3 vorgeschnittene Deckel antippen.':s.type==='stretch'?s.title+': Abwechselnd zur linken und rechten Tischseite laufen, stillstehen, ZIEHEN halten und im Grün loslassen. Zu stark reißt nur dieser Teigrand.':s.type==='wrap'?s.title+': Links und rechts die Enden mit einem kurzen Tipp einklappen. In der Mitte rollen, bei Grün loslassen, dann Naht antippen.':s.type==='lemonPress'?s.title+': Je eine halbe Zitrone kräftig pressen: Taste halten und bei Grün loslassen. Fünf Pressungen ergeben 150 ml.':s.type==='blindBake'?s.title+': Gewichte einlegen, 180°C halten, danach Gewichte entfernen und fertig backen.':s.type==='waterBath'?s.title+': Zuerst Temperatur stabil im Grün halten, dann im Grünfeld rühren.':s.type==='choux'?s.title+(s.custard?': Halten bis zum Kochen, loslassen und kurz STÄRKE-Mischung dazugeben; dann im Grün rühren.':': ANGRIFF halten bis zum Kochen, loslassen und kurz tippen für Mehl, danach im Grünfeld kräftig rühren.'):s.type==='eggMix'?s.title+': Fünf kleine Ei-Portionen einzeln bei Grün loslassen. Die Masse muss jedes Mal vollständig verbunden sein.':s.type==='ferment'?s.title+(s.ovenCycle?': Im Spiel erst '+s.ovenPhases[0].goal+'°C, dann '+s.ovenPhases[1].goal+'°C halten. ANGRIFF halten zum Heizen, loslassen zum Kühlen. '+(s.closedOven?'Stehen bleiben – die Ofentür bleibt zu. ':'')+'Die Sekunden sind nur Spielzeit.':': ANGRIFF halten zum Heizen, loslassen zum Kühlen. Anzeige einige Sekunden im Grünfeld halten.'):s.type==='drying'?s.title+': Stillstehen, ANGRIFF loslassen und auf Grün warten. Dann kurz tippen.':s.type==='portion'?s.title+': Jede Portion: ANGRIFF halten und bei Grün loslassen. Die grüne Zone wechselt.':s.type==='rollDough'?s.title+': ANGRIFF halten und im grünen Bereich LOSLASSEN.':s.type==='heat'?s.title+': ANGRIFF halten und im grünen Bereich LOSLASSEN.':s.title+': ANGRIFF im grünen Bereich kurz TIPPEN ('+s.hits+' Treffer).');}
  if(s.type==='knot'){
   const side=stretchSide(s,p),want=s.sides[s.progress],hold=s.holds[s.progress],still=Math.abs(p.vx)<45;
   const advance=()=>{s.progress++;s.knotActive=false;s.knotTension=0;if(s.progress>=s.hits)stationDone(g,s);else{[s.lo,s.hi]=s.windows[s.progress];g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});}};
   if(edge&&side===want&&still){if(hold){s.knotActive=true;s.knotTension=0;}else advance();}
   if(s.knotActive&&input.act&&side===want&&still)s.knotTension=Math.min(1.08,s.knotTension+dt/s.period);
   if(s.knotActive&&(side!==want||!still)){s.knotActive=false;s.knotTension=0;}
   if(release&&s.knotActive){s.knotActive=false;if(stationPosition(s,g.clock).inside&&side===want&&still)advance();else{g.emit('stationMiss',{id:s.id,title:s.title,reason:'Nur diesen Formschritt wiederholen. Im grünen Feld loslassen.'});s.knotTension=0;}}
  }else if(s.type==='soak'){
   const side=stretchSide(s,p),want=s.sides[s.progress];if(s.progress<3){if(edge&&side===want&&Math.abs(p.vx)<45){s.soakActive=true;s.soakFill=0;}if(s.soakActive&&input.act&&side===want)s.soakFill=Math.min(1.08,s.soakFill+dt/s.period);if(s.soakActive&&side!==want){s.soakActive=false;s.soakFill=0;}if(release&&s.soakActive){s.soakActive=false;const q=stationPosition(s,g.clock);if(q.inside&&side===want){s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress<3){const q=s.windows[s.progress];s.lo=q[0];s.hi=q[1];}else g.msg('150 g Wasser verteilt! In der Mitte quellen lassen und bestätigen.');}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Falsche Wassermenge – nur diese Schale erneut dosieren.'});s.soakFill=0;}}
   else{if(side===0&&Math.abs(p.vx)<12&&!input.act)s.soakRest=Math.min(s.wait,s.soakRest+dt);else if(side!==0)s.soakRest=0;if(edge&&side===0&&s.soakRest>=s.wait)stationDone(g,s);}
  }else if(s.type==='steamBake'){
   const side=stretchSide(s,p),active=input.act&&Math.abs(p.vx)<45;if(s.steamPhase===0){s.steam=clamp(s.steam+(side===-1&&active?38:-10)*dt,0,100);if(s.steam>=54&&s.steam<=74)s.steamTimer+=dt;else s.steamTimer=0;if(s.steam>87){s.steam=45;s.steamTimer=0;g.emit('stationMiss',{id:s.id,title:s.title,reason:'Zu viel Dampf – erneut im grünen Bereich stabil halten.'});}if(s.steamTimer>=s.steamStable){s.steamPhase=1;s.progress=1;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});g.msg('Dampfphase geschafft! RECHTS den virtuellen Dampf ablassen.');}}
   else if(s.steamPhase===1){if(side===1&&active)s.steam=Math.max(0,s.steam-45*dt);if(s.steam<=16){s.steamPhase=2;s.progress=2;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});g.msg('Dampf abgelassen. In der MITTE stillstehen und trocken ausbacken.');}}
   else{if(side===0&&Math.abs(p.vx)<12&&!input.act)s.dryTimer+=dt;else s.dryTimer=0;if(s.dryTimer>=s.dryStable)stationDone(g,s);}
  }else if(s.type==='caramel'){
   const side=stretchSide(s,p);const heating=side===-1&&input.act&&Math.abs(p.vx)<45;s.temp=clamp(s.temp+(heating?(s.temp<102?25:5):-(s.temp>94?2.8:.9))*dt,25,122);s.stirClock+=dt;
   if(s.temp>118){if(s.progress||s.caramelPhase)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Karamell zu heiß – nur die Station beginnt neu. Zutaten bleiben.'});s.temp=96;s.progress=0;s.caramelPhase=0;s.stirClock=0;s.stirBeat=-1;}
   if(s.caramelPhase===0&&s.temp>=s.goal){s.caramelPhase=1;s.stirClock=0;s.stirBeat=-1;g.msg('Honigmasse heiß. Nach RECHTS wechseln und bei Grün Mandeln einrühren.');}
   if(s.caramelPhase===1&&edge&&side===1&&Math.abs(p.vx)<45){const q=stationPosition(s,g.clock);if(q.inside&&q.stirValue>=s.lo&&q.stirValue<=s.hi&&q.beat!==s.stirBeat){s.stirBeat=q.beat;s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);}else if(!q.inside)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Zu kühl – links nachwärmen, dann weiter rühren. Fortschritt bleibt.'});else if(q.beat!==s.stirBeat)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Nur im grünen Rührtakt tippen.'});}
  }else if(s.type==='coldFill'){
   const side=stretchSide(s,p),want=s.sides[s.progress];if(s.progress===0){if(!input.act&&side===0&&Math.abs(p.vx)<12)s.coolElapsed=Math.min(s.wait,s.coolElapsed+dt);else if(side!==0)s.coolElapsed=0;if(edge&&side===0&&s.coolElapsed>=s.wait){s.progress=1;[s.lo,s.hi]=s.windows[1];g.emit('stationBeat',{id:s.id,title:s.title,progress:1,total:s.hits});}else if(edge&&s.coolElapsed<s.wait)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Creme erst vollständig abkühlen lassen. Noch nicht füllen.'});}
   else if(s.progress<=3){if(edge&&side===want&&Math.abs(p.vx)<45){s.fillActive=true;s.fillTension=0;}if(s.fillActive&&input.act&&side===want)s.fillTension=Math.min(1.08,s.fillTension+dt/s.period);if(s.fillActive&&side!==want){s.fillActive=false;s.fillTension=0;}if(release&&s.fillActive){const q=stationPosition(s,g.clock);s.fillActive=false;s.fillTension=0;if(q.inside){s.progress++;[s.lo,s.hi]=s.windows[s.progress];g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Creme gleichmäßig: im Grün loslassen. Nur diese Portion wiederholen.'});}}
   else if(edge){if(side===want&&Math.abs(p.vx)<45){s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Zum markierten Kuchenstück gehen und Deckel antippen.'});}
  }else if(s.type==='stretch'){
   const side=stretchSide(s,p),want=s.sides[s.progress];if(edge){if(side===want&&Math.abs(p.vx)<45){s.stretchActive=true;s.stretchTension=0;}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Zur markierten Tischseite laufen und stillstehen.'});}
   if(s.stretchActive&&input.act&&side===want)s.stretchTension=Math.min(1.08,s.stretchTension+dt/s.period);
   if(s.stretchActive&&side!==want){s.stretchActive=false;s.stretchTension=0;}
   if(release&&s.stretchActive){let ok=stationPosition(s,g.clock).inside;s.stretchActive=false;s.stretchTension=0;if(ok){s.progress++;s.stretchWidth=s.progress/s.hits;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);else [s.lo,s.hi]=s.windows[s.progress];}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Zu kurz oder zu fest gezogen. Nur diesen Rand erneut versuchen.'});}
  }else if(s.type==='wrap'){
   const side=stretchSide(s,p),want=s.sides[s.progress];if(s.progress===2){if(edge&&side===0&&Math.abs(p.vx)<45){s.wrapActive=true;s.wrapTension=0;}if(s.wrapActive&&input.act&&side===0)s.wrapTension=Math.min(1.08,s.wrapTension+dt/s.period);if(s.wrapActive&&side!==0){s.wrapActive=false;s.wrapTension=0;}if(release&&s.wrapActive){const ok=stationPosition(s,g.clock).inside;s.wrapActive=false;s.wrapTension=0;if(ok){s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});g.msg('Naht unten schließen – in der Mitte kurz tippen.');}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Bei Grün loslassen, damit die Füllung im Strudel bleibt.'});}}
   else if(edge){if(side===want&&Math.abs(p.vx)<45){s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Erst zum markierten Rand laufen und stillstehen.'});}
  }else if(s.type==='blindBake'){
   if(s.blindPhase===0&&edge){s.weightsPlaced=true;s.blindPhase=1;s.progress=1;s.stable=0;g.msg('Gewichte eingelegt! Im Grünfeld bei 180°C vorbacken.');}
   else if(s.blindPhase===2&&edge){s.weightsPlaced=false;s.blindPhase=3;s.progress=3;s.stable=0;g.msg('Gewichte entfernt – Boden fertig goldbraun backen.');}
   else if(s.blindPhase===1||s.blindPhase===3){const near=Math.abs(s.temp-s.goal)<8;s.temp=clamp(s.temp+(input.act?(near?4:20):-(near?3:14))*dt,160,200);s.stable=s.temp>=s.low&&s.temp<=s.high?s.stable+dt:Math.max(0,s.stable-dt);const target=s.blindPhase===1?s.firstHold:s.secondHold;if(s.stable>=target){if(s.blindPhase===1){s.firstBaked=true;s.blindPhase=2;s.progress=2;s.stable=0;g.msg('Vorbacken fertig. Loslassen, dann GEWICHTE entfernen.');}else stationDone(g,s);}}
  }else if(s.type==='waterBath'){
   if(s.bathPhase===0){const near=Math.abs(s.temp-s.goal)<7;s.temp=clamp(s.temp+(input.act?(near?3.5:15):-(near?2.7:8))*dt,25,85);s.stable=s.temp>=s.low&&s.temp<=s.high?s.stable+dt:Math.max(0,s.stable-dt);if(s.stable>=s.stableTarget){s.bathPhase=1;s.stable=0;s.timingStart=null;s.lastBeat=-1;g.msg('Temperatur stimmt! Loslassen und im Grünfeld rühren, bis die Masse glatt ist.');}}
   else {if(s.timingStart===null)s.timingStart=g.clock;const q=stationPosition(s,g.clock);if(edge&&q.inside&&q.beat!==s.lastBeat){s.lastBeat=q.beat;s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);}else if(edge&&q.beat!==s.lastBeat)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Im Grünfeld rühren. Fortschritt bleibt erhalten.'});}
  }else if(s.type==='choux'){
   if(s.chouxPhase===0){s.temp=clamp(s.temp+(input.act?32:-18)*dt,25,100);s.stable=s.temp>=98?s.stable+dt:0;if(s.stable>=s.boilTarget){s.chouxPhase=1;s.stable=0;g.msg(s.custard?'Vanillemilch kocht. Loslassen, dann STÄRKE-Mischung kurz tippen.':'Wasser und Milch kochen. Jetzt loslassen, dann MEHL kurz tippen.');}}
   else if(s.chouxPhase===1&&edge){s.flourAdded=true;s.chouxPhase=2;s.timingStart=null;s.lastBeat=-1;g.msg(s.custard?'Stärkemischung drin! Im Grünfeld rühren, bis die Creme bindet.':'Mehl drin! Mittlere Hitze, im grünen Feld kräftig rühren.');}
   else if(s.chouxPhase===2){if(s.timingStart===null)s.timingStart=g.clock;const q=stationPosition(s,g.clock);if(edge&&q.inside&&q.beat!==s.lastBeat){s.lastBeat=q.beat;s.progress++;s.moisture=Math.max(0,1-s.progress/s.hits);g.emit('stationBeat',{id:s.id,title:s.custard?'Vanillecreme abbinden':'Brandteig abbrennen',progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);}else if(edge&&q.beat!==s.lastBeat)g.emit('stationMiss',{id:s.id,title:s.title,reason:'Im Grünfeld rühren. Der Teig bleibt im Topf.'});}
  }else if(s.type==='ferment'){
   if(s.closedOven)s.doorClosed=true;
   const thermalNear=s.closedOven&&Math.abs((s.temp||160)-s.ovenPhases[s.ovenPhase].goal)<8;const heatRate=thermalNear?4:22,coolRate=thermalNear?3:16;s.temp=s.ovenCycle?clamp((s.temp||160)+(input.act?heatRate:-coolRate)*dt,160,220):clamp((s.temp||20)+(input.act?4.3:-2.45)*dt,20,34);s.stable=s.stable||0;if(s.temp>=s.low&&s.temp<=s.high)s.stable+=dt;else s.stable=Math.max(0,s.stable-dt*1.35);if(s.stable>=s.stableTarget){if(s.ovenCycle&&s.ovenPhase===0){s.ovenPhase=1;s.progress=1;s.stable=0;const phase=s.ovenPhases[1];s.low=phase.low;s.high=phase.high;s.stableTarget=phase.stable;g.emit('stationBeat',{id:s.id,title:'Erste Backphase fertig – jetzt auf '+phase.goal+'°C absenken',progress:1,total:2});}else stationDone(g,s);}
  }else if(s.type==='drying'){
   s.restElapsed=s.restElapsed||0;if(input.act){if(edge){if(s.restElapsed>=s.restDuration)stationDone(g,s);else{ s.restElapsed=0;g.emit('stationMiss',{id:s.id,title:s.title,reason:s.cooling?'Füllung oder Torte muss noch abkühlen. Loslassen, still stehen, Grün abwarten.':s.resting?'Teig braucht noch Ruhe. Loslassen, still stehen, Grün abwarten.':'Noch nicht trocken. Loslassen, still stehen, Grün abwarten.'});}}}else if(Math.abs(p.vx)<12){s.restElapsed=Math.min(s.restDuration,s.restElapsed+dt);}else s.restElapsed=0;
  }else if(s.type==='sort'){
   if(edge&&s.weighed){const j=sortSelected(s,p);if(j>=0){const next=s.progress+s.weights[j];if(next>s.targetWeight){s.progress=0;g.emit('stationMiss',{id:s.id,title:s.title,reason:'Zu viel! Waage zurück auf 0 g. Zutaten bleiben erhalten.'});}else{s.progress=next;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits,weighed:true});if(next===s.targetWeight)stationDone(g,s);}}else g.emit('stationMiss',{id:s.id,title:s.title,reason:'Stell dich direkt an eine Portion und tippe ANGRIFF.'});}
   else if(edge){const selected=sortSelected(s,p),want=s.queue[s.progress];if(selected===want){if(s.progress===0&&s.limit)s.deadline=g.clock+s.limit;s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits,sorted:true,key:s.bins[want]});if(s.progress>=s.hits)stationDone(g,s);}else g.emit('stationMiss',{id:s.id,title:s.title,reason:(s.layered?'Zur Schichtzutat ':s.shape?'Zur Formmarke ':'Zur Kiste ')+NAMES[s.bins[want]]+' gehen, kurz stoppen und ANGRIFF tippen.'});}
  }else if(holdStation(s)){
   if(edge){s.heating=true;s.heat=0;}
   if(s.heating&&input.act){s.heat+=dt/s.period;if(s.heat>1.08){s.heating=false;s.heat=0;g.emit('stationMiss',{id:s.id,title:s.title,reason:s.type==='portion'?'Zu weit – letzte Portion wiederholen.':s.type==='rollDough'?'Zu dünn ausgerollt – erneut versuchen.':'Zu heiß – neu versuchen.'});}}
   if(s.heating&&release){const ok=stationPosition(s,g.clock).inside;s.heating=false;if(ok&&(s.type==='portion'||s.type==='eggMix'||s.type==='lemonPress')){if(s.type==='eggMix')s.eggTotal+=s.eggGrams[s.progress];if(s.type==='lemonPress')s.juiceTotal+=s.juiceMl[s.progress];s.progress++;s.heat=0;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);else [s.lo,s.hi]=s.windows[s.progress];}else if(ok)stationDone(g,s);else{s.heat=0;g.emit('stationMiss',{id:s.id,title:s.title,reason:s.type==='portion'?'Portion noch nicht passend – bei Grün loslassen.':s.type==='rollDough'?'Rand noch nicht passend – im grünen Feld loslassen.':'Zu früh oder zu spät – neu versuchen.'});}}
  }else{
   if(s.timingStart===null)s.timingStart=g.clock;
   if(edge){const q=stationPosition(s,g.clock);if(q.inside&&q.beat!==s.lastBeat){s.lastBeat=q.beat;s.progress++;g.emit('stationBeat',{id:s.id,title:s.title,progress:s.progress,total:s.hits});if(s.progress>=s.hits)stationDone(g,s);}
    else if(q.beat!==s.lastBeat){s.progress=Math.max(0,s.progress-1);g.emit('stationMiss',{id:s.id,title:s.title,reason:'Warte auf Grün und tippe kurz.'});}}
  }
 }
}
function windPose(v,t){const c=((t+v.phase)%5.2+5.2)%5.2;return c>=1.15&&c<2.2?'warning':c>=2.2&&c<3.8?'gust':'calm';}
function ventPose(v,t){const c=((t+v.phase)%4.5+4.5)%4.5;return c>=2.2&&c<3.2?'warning':c>=3.2&&c<3.92?'burst':'cool';}
const BOSS_LABELS={pretzelTwist:'BREZELWIRBEL · BODEN, SPRUNG, BODEN',pretzelPair:'BREZELPAAR · ZWEIMAL SPRINGEN',grainSweep:'KORNROLLEN · SPRUNG, BODEN, SPRUNG',grainVents:'DAMPFWAND · ZUR FREIEN SEITE',bienenWave:'MANDELWELLEN · SPRUNG, BODEN, SPRUNG',bienenSteam:'HONIGDAMPF · ZUR FREIEN SEITE',strudelSteam:'OFENDAMPF · ZUR FREIEN SEITE',strudelPair:'APFELROLLEN · ZWEIMAL SPRINGEN',citronDuo:'ZITRONENDUO · DOPPELSPRUNG ODER ZWEI SPRÜNGE',citronRain:'ZITRONENREGEN · ZUR FREIEN SEITE',chouxSteam:"BRANDTEIGDAMPF · ZUR FREIEN SEITE",craquelinWave:"KNUSPERWELLE · BODEN, SPRUNG, BODEN",crownWave:'KRONENWELLE · SPRUNG, BODEN, SPRUNG',galetteRoll:'GOLDENE GALETTE · SPRINGEN',cherryDrop:'KIRSCHREGEN · ZUR FREIEN SEITE',cakeRoll:'TORTENROLLE · SPRINGEN',breadRoll:'BROTLAIB · SPRINGEN',ovenSteam:'SCHWADEN · ZUR FREIEN SEITE',macaronWave:'MACARON-WELLEN · BODEN, SPRUNG, BODEN',braid:'BRETZELWIRBEL · BODEN, DANN SPRUNG',chocolateWave:'SCHOKOWELLE · ERST SPRUNG, DANN BODEN',croissantWave:'CROISSANT-WELLE · ERST SPRUNG, DANN BODEN',spiral:'ZIMTWIRBEL · ERST SPRUNG, DANN BODEN',roll:'TEIGROLLE · SPRINGEN',air:'FLUGGEBÄCK · AM BODEN BLEIBEN',steam:'DAMPF · AUS DER MARKIERUNG',double:'DOPPELROLLE · ZWEIMAL AUFPASSEN',steamPair:'DOPPELDAMPF · ZUR FREIEN SEITE',glaze:'GLASURWALZE · MEHL ODER SPRUNG',fruitDrop:'ZWETSCHGENREGEN · MARKIERUNG VERLASSEN'};
function bossAttack(b){const seq=b.chocolate?(b.hp<=5?['glaze','double','chocolateWave','steam']:['roll','chocolateWave','glaze','steam']):b.brioche?(b.hp<=4?['steamPair','double','air','roll']:['roll','steamPair','air','double']):b.pretzel?['pretzelTwist','pretzelPair','air','roll','pretzelTwist','pretzelPair','glaze']:b.grain?['grainVents','grainSweep','air','roll','grainSweep','grainVents','glaze']:b.bienen?['bienenWave','bienenSteam','air','glaze','bienenWave','bienenSteam','roll']:b.strudel?['strudelSteam','strudelPair','air','glaze','strudelSteam','strudelPair','roll']:b.citron?['citronRain','citronDuo','air','glaze','citronRain','citronDuo','roll']:b.craquelin?['craquelinWave','chouxSteam','glaze','air','craquelinWave','glaze','roll']:b.galette?['crownWave','galetteRoll','ovenSteam','air','crownWave','steam','galetteRoll']:b.cake?['cherryDrop','cakeRoll','steam','air','cherryDrop','cakeRoll','roll']:b.bread?['ovenSteam','breadRoll','air','steam','ovenSteam','breadRoll','roll']:b.macaron?['macaronWave','roll','steam','air','macaronWave','steam','roll']:b.bretzel?['braid','steam','double','air','braid','roll']:b.cinnamon?['spiral','steam','double','spiral','air','roll']:b.tart?['fruitDrop','air','double','fruitDrop','steam','roll']:b.eclair?['steamPair','glaze','air','double','steamPair','glaze']:b.ultimate?['steam','double','air','roll','steam','double']:b.master?['roll','air','steam','double']:b.croissant?b.hp<=3?['croissantWave','steam','air','double']:['roll','air','croissantWave','steam']:b.hp<=3?['roll','air','steam']:['roll','air','roll'];return seq[b.round%seq.length];}
function bossWarning(b,p){b.phase='warning';b.phaseClock=0;b.attackKind=bossAttack(b);b.warningX=clamp(Math.round((p.x+p.w/2-52)/20)*20,b.x-650,b.x-116);if(b.cake&&b.attackKind==='cherryDrop'||b.citron&&b.attackKind==='citronRain'){b.warningX2=b.warningX+190<=b.x-116?b.warningX+190:b.warningX-190;}if((b.bread||b.galette)&&b.attackKind==='ovenSteam'||b.craquelin&&b.attackKind==='chouxSteam'||b.strudel&&b.attackKind==='strudelSteam'||b.bienen&&b.attackKind==='bienenSteam'||b.grain&&b.attackKind==='grainVents'){b.warningX2=b.warningX+190<=b.x-116?b.warningX+190:b.warningX-190;}if((b.eclair||b.brioche)&&b.attackKind==='steamPair'){b.warningX2=b.warningX+158<=b.x-116?b.warningX+158:b.warningX-158;}if(b.tart&&b.attackKind==='fruitDrop'){b.warningX2=b.warningX+170<=b.x-116?b.warningX+170:b.warningX-170;}b.open=false;}
function bossCap(b){return b.ultimate&&b.hp<=5||b.master&&b.hp<=3?1:2;}
// Front-end sampled input preserves actual short down/up pairs across rendering
// stalls. A held key remains held, not a series of fabricated repeats. At most
// one real edge per action per simulation step; pointer cancel/blur clears it.
function createInputLatch(){
 const actions=['jump','act'],raw={left:false,right:false,jump:false,act:false},sim={jump:false,act:false},queues={jump:[],act:[]};
 function update(next={}){for(const k of Object.keys(raw)){const v=!!next[k];if(actions.includes(k)&&v!==raw[k]){const q=queues[k];q.push(v);if(q.length>8)q.splice(0,2);}raw[k]=v;}}
 function sample(){const out={left:raw.left,right:raw.right,jump:false,act:false};for(const k of actions){sim[k]=queues[k].length?queues[k].shift():raw[k];out[k]=sim[k];}return out;}
 function cancel(k){if(actions.includes(k)){queues[k].length=0;sim[k]=raw[k]=false;}else if(k==='left'||k==='right')raw[k]=false;}
 function clear(){for(const k of Object.keys(raw))cancel(k);}
 return {update,sample,cancel,clear};
}
// Standard-mapped gamepads only, one selected pad, with hysteresis and a
// neutral interlock after blur, pause, disconnect or device change. Never turn
// drift or a button already held when a menu closes into a jump or attack.
function createGamepadInput(){
 const zero=()=>({left:false,right:false,jump:false,act:false});
 let selected=null,armed=false,last=zero(),startHeld=false,used=false;
 function reset(){armed=false;last=zero();startHeld=false;}
 function readable(p){return !!p&&p.connected!==false&&p.mapping==='standard'&&p.axes&&p.axes.length>=1&&p.buttons?.length>=16;}
 function sample(pads,enabled=true){
  const list=Array.from(pads||[]).filter(readable),previous=selected;let pad=list.find(p=>p.index===selected);
  if(!pad){const disconnected=previous!==null,wasUsed=used;selected=null;used=false;reset();pad=list[0];if(pad)selected=pad.index;if(disconnected)return {...zero(),connected:!!pad,disconnected:wasUsed,changed:true,start:false,jumpEdge:false,actEdge:false};}
  if(!pad)return {...zero(),connected:false,disconnected:false,changed:false,start:false,jumpEdge:false,actEdge:false};
  const down=i=>!!pad.buttons[i]?.pressed||Number(pad.buttons[i]?.value)>.6;
  const x=Number.isFinite(pad.axes[0])?Math.max(-1,Math.min(1,pad.axes[0])):0;
  const l=down(14)||x<-(last.left?.24:.42),r=down(15)||x>(last.right?.24:.42),j=down(0),a=down(1)||down(2),st=down(9);
  const next={left:l&&!r,right:r&&!l,jump:j,act:a};
  if(!enabled){const changed=Object.values(last).some(Boolean);reset();return {...zero(),connected:true,disconnected:false,changed,start:false,jumpEdge:false,actEdge:false};}
  if(!armed){if(!l&&!r&&!j&&!a&&!st&&Math.abs(x)<.24)armed=true;return {...zero(),connected:true,disconnected:false,changed:false,start:false,jumpEdge:false,actEdge:false};}
  const jumpEdge=next.jump&&!last.jump,actEdge=next.act&&!last.act,start=st&&!startHeld;
  const changed=Object.keys(next).some(k=>next[k]!==last[k]);if(changed||start)used=true;last=next;startHeld=st;
  return {...next,connected:true,disconnected:false,changed,start,jumpEdge,actEdge};
 }
 return {sample,reset};
}
// All game sounds are original, non-musical short synthesized sound effects.
// A single physical-style impact/swish, not a tune; damped inharmonic partials
// and seeded filtered noise. No downloaded samples or background music.
const SFX_RECIPES={
 collect:{d:.17,impact:[910,0.22,15],noise:[.12,.032,.6]},
 token:{d:.29,impact:[1250,.3,12],metal:[.17,2.41,19]},
 jump:{d:.18,slide:[145,300,.18],noise:[.28,.07,.45]},
 doubleJump:{d:.23,slide:[245,520,.19],noise:[.38,.095,.64]},
 spring:{d:.32,slide:[93,365,.33],metal:[.12,2.73,15],noise:[.13,.052,.25]},
 pulse:{d:.23,noise:[.72,.09,.43]},
 hurt:{d:.23,impact:[75,.35,18],noise:[.34,.04,.16]},
 shield:{d:.24,impact:[520,.19,14],metal:[.22,2.67,16],noise:[.20,.04,.76]},
 tray:{d:.18,impact:[290,.28,35],metal:[.19,3.27,29],noise:[.14,.026,.55]},
 crumb:{d:.15,noise:[.75,.028,.79],impact:[170,.18,50]},
 bossHit:{d:.22,impact:[96,.29,19],noise:[.44,.05,.33]},
 bossShot:{d:.27,slide:[165,88,.23],noise:[.55,.105,.38]},
 warning:{d:.26,impact:[720,.18,8],metal:[.06,2.57,19],noise:[.22,.075,.62]},
 counter:{d:.22,impact:[373,.2,18],metal:[.15,3.04,21],noise:[.43,.055,.67]},
 station:{d:.19,impact:[453,.29,24],metal:[.10,2.63,27],noise:[.18,.024,.52]},
 miss:{d:.17,impact:[111,.24,27],noise:[.28,.04,.21]},
 heart:{d:.24,impact:[210,.26,11],slide:[125,245,.14],noise:[.15,.048,.42]},
 win:{d:.46,impact:[620,.25,7],metal:[.21,2.37,11],noise:[.13,.082,.55]},
};
function renderSfx(kind,rate=44100){
 const r=SFX_RECIPES[kind]||SFX_RECIPES.collect;rate=Math.max(8000,Math.min(96000,Math.floor(rate)||44100));const n=Math.round(rate*r.d),buf=new Float32Array(n);let seed=0x9e3779b9,lo=0,phase=0;
 for(let i=0;i<n;i++){const t=i/rate,u=t/r.d,tail=Math.min(1,(1-u)*14),attack=Math.min(1,t/.004);let v=0;
  if(r.impact){const [f,a,decay]=r.impact;v+=a*Math.sin(2*Math.PI*f*t)*Math.exp(-t*decay);if(r.metal){const [a2,ratio,d2]=r.metal;v+=a2*Math.sin(2*Math.PI*Math.min(f*ratio,rate*.44)*t)*Math.exp(-t*d2);}}
  if(r.slide){const [f0,f1,a]=r.slide;const f=f0+(f1-f0)*Math.min(1,u*1.25);phase+=2*Math.PI*f/rate;v+=a*Math.sin(phase)*Math.sin(Math.PI*Math.min(.999,u))*Math.exp(-u*2.7);}
  if(r.noise){const [a,decay,high]=r.noise;seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const white=(seed>>>0)/2147483648-1;lo+=.12*(white-lo);v+=a*(lo*(1-high)+(white-lo)*high)*Math.exp(-t/decay);}
  buf[i]=Math.max(-.78,Math.min(.78,v*attack*tail*.72));
 }
 return buf;
}
// Within earshot, issue one new warning, not one sound per simulation frame.
function createWarningCue(){let world=null,seen=new Set(),last=-Infinity;return {reset(){world=null;seen.clear();last=-Infinity;},sample(g){if(world!==g.world){world=g.world;seen.clear();last=-Infinity;}const p=g.player,center=p.x+p.w/2,near=x=>Math.abs(center-x)<470;const now=new Set();const b=world.boss;if(b?.active&&!b.done&&b.phase==='warning')now.add(b);
 for(const d of world.drones||[])if(!d.stun&&d.flight==='warning'&&near(d.x+d.w/2))now.add(d);for(const e of world.enemies||[])if(!e.stun&&(e.flight==='warning'||e.rollState==='warning')&&near(e.x+e.w/2))now.add(e);for(const v of world.vents||[])if(v.flight==='warning'&&near(v.x+v.w/2))now.add(v);for(const q of world.pendulums||[])if(q.pose?.phase==='warning'&&near(q.pivotX))now.add(q);
 const fresh=[...now].some(e=>!seen.has(e));seen=now;if(fresh&&g.clock-last>=.7){last=g.clock;return true;}return false;}};}
// Selected late Konditorei routes now require authentic player-controlled lift
// movement rather than passive waiting. The old deck, ID, support, ingredient,
// checkpoint and one-time ride reward remain identical. Only six decks change.
const PRESSURE_LIFTS={14:[{route:4,speed:115}],15:[{route:5,speed:115},{route:6,speed:105}],16:[{route:3,speed:115},{route:6,speed:100},{route:8,speed:95}],22:[{route:4,speed:112},{route:6,speed:104}],23:[{route:4,speed:104},{route:6,speed:98}],24:[{route:4,speed:98},{route:6,speed:92},{route:8,speed:87}],26:[{route:4,speed:102},{route:6,speed:96}],27:[{route:4,speed:98},{route:6,speed:90}],28:[{route:4,speed:95},{route:6,speed:88},{route:8,speed:84}],30:[{route:4,speed:97},{route:6,speed:90}],31:[{route:4,speed:94},{route:6,speed:87}],32:[{route:4,speed:92},{route:6,speed:85},{route:8,speed:82}],34:[{route:4,speed:93},{route:6,speed:87}],35:[{route:4,speed:90},{route:6,speed:84},{route:8,speed:81}],36:[{route:4,speed:87},{route:6,speed:82},{route:8,speed:80}],38:[{route:4,speed:92},{route:6,speed:85},{route:8,speed:80}],39:[{route:4,speed:89},{route:6,speed:83},{route:8,speed:80}],40:[{route:4,speed:86},{route:6,speed:82},{route:8,speed:78}]};
function addPressureLifts(w,n){
 const defs=PRESSURE_LIFTS[n];if(!defs)return;
 for(const d of defs){const l=w.lifts.find(q=>q.route===d.route);if(!l)continue;
  const bank=w.floor.find(f=>l.x-100>=f.x&&l.x+l.w+100<=f.x+f.w);
  if(!bank||w.enemies.some(e=>e.left<l.x+l.w+5&&e.right+e.w>l.x-5&&(e.hopper||e.y<l.low))||w.vents.some(v=>v.x<l.x+l.w+50&&v.x+v.w>l.x-50)||w.drones.some(v=>Math.abs(v.baseX-l.x-l.w/2)<240))continue;
  Object.assign(l,{pressureLift:true,pressureSpeed:d.speed,pressureBaseY:l.y,pressureHoldUntil:0,pressureState:'low',pressureNotice:false,y:l.low});
  (w.pressureLifts||=[]).push(l);
 }
}
function removePressureLifts(w){for(const l of w.pressureLifts||[]){l.y=l.pressureBaseY;for(const k of ['pressureLift','pressureSpeed','pressureBaseY','pressureHoldUntil','pressureState','pressureNotice'])delete l[k];}delete w.pressureLifts;}
function pressureProgress(l){return clamp((l.low-l.y)/(l.low-l.high),0,1)}
function pressurePose(l,g,aboard,act,dt){
 // Act has a single purpose while operating the hoist. Release gives
 // 0.62 seconds of grace (enough for one-thumb jumping), then lowers slowly.
 if(aboard&&act){l.y=Math.max(l.high,l.y-l.pressureSpeed*dt);if(l.y-l.high<1e-6)l.y=l.high;l.pressureHoldUntil=g.clock+.62;l.pressureState=l.y<=l.high+.001?'top':'raising';}
 else if(g.clock<l.pressureHoldUntil){l.pressureState=l.y<=l.high+.001?'top':'holding';}
 else{l.y=Math.min(l.low,l.y+68*dt);if(l.low-l.y<1e-6)l.y=l.low;l.pressureState=l.y>=l.low-.001?'low':'lowering';}
 return l.y;
}
// Four genuine unstable mid-route platforms, only in the new Konditorei.
// A spring still gives the existing boost during its visible usable window;
// when the caramel crumbles it is physically absent, then reforms. No damage,
// score, irreversible state or checkpoint/item ID change comes from the slab.
const CARAMEL_ROUTES={14:[{route:2,hold:1.15}],15:[{route:2,hold:.96}],16:[{route:1,hold:.84},{route:2,hold:.74}]};
function addCaramelRoutes(w,n){const defs=CARAMEL_ROUTES[n];if(!defs)return;
 for(const d of defs){const r=w.routes[d.route],q=r?.[1];if(!q||!['platform','spring'].includes(q.type)||w.items.some(i=>i.route===d.route&&i.tier===1))continue;
  const safe=w.floor.find(f=>q.x-45>=f.x&&q.x+q.w+45<=f.x+f.w);if(!safe)continue;
  Object.assign(q,{caramel:true,caramelState:'solid',caramelHold:d.hold,caramelUntil:0,caramelNotice:false,caramelBaseOneway:!!q.oneway,oneway:true});(w.caramelPlatforms||=[]).push(q);
 }
}
function removeCaramelRoutes(w){for(const q of w.caramelPlatforms||[]){if(!q.caramelBaseOneway)delete q.oneway;for(const k of ['caramel','caramelState','caramelHold','caramelUntil','caramelNotice','caramelBaseOneway'])delete q[k];}delete w.caramelPlatforms;}
function updateCaramel(g){const p=g.player;for(const q of g.world.caramelPlatforms||[]){
 if(q.caramelState==='cracking'&&g.clock>=q.caramelUntil){const fell=p.ground&&Math.abs(p.y+p.h-q.y)<3&&p.x+p.w-5>q.x&&p.x+5<q.x+q.w;q.caramelState='down';q.caramelUntil=g.clock+2.35;g.emit('caramelBreak',{x:q.x+q.w/2,y:q.y,route:q.route,fell});}
 else if(q.caramelState==='down'&&g.clock>=q.caramelUntil){q.caramelState='solid';q.caramelUntil=0;}
 if(!q.caramelNotice&&Math.abs(p.x+p.w/2-q.x-q.w/2)<240&&Math.abs(p.y+p.h-q.y)<285){q.caramelNotice=true;g.msg(q.type==='spring'?'Karamell-Sprungkissen: Auf der Waffel landen und sofort SPRUNG drücken! Sie kommt zurück.':'Karamell-Waffel: Sie bricht nach dem Landen. Schnell zum oberen Podest springen! Sie kommt zurück.');}
}}
// The rendered chef is 155 px tall (not only the 102 px collision box).
// Track the visible sprite between the measured HUD and touch control reserves.
// A short upward look-ahead absorbs the initial fast jump without a camera snap.
const SPRITE_HEIGHT=155,CAMERA_MIN=-700;
function verticalCameraWindow(p,viewport={}){
 const height=Number.isFinite(viewport.height)?Math.max(500,viewport.height):H;
 const offset=Number.isFinite(viewport.offset)?viewport.offset:0;
 let top=Number.isFinite(viewport.safeTop)?viewport.safeTop:(viewport.portrait?310:160);
 const bottom=clamp(Number.isFinite(viewport.safeBottom)?viewport.safeBottom:height-90,height*.56,height-12);
 top=clamp(top,65,Math.max(65,bottom-SPRITE_HEIGHT-16));
 const feet=p.y+p.h+offset,head=feet-SPRITE_HEIGHT;
 let lower=clamp(feet-bottom,CAMERA_MIN,0),upper=clamp(head-top,CAMERA_MIN,0);
 if(lower>upper)lower=upper;
 const anticipation=clamp(Math.min(0,p.vy||0)*.10,-120,0);
 const target=clamp(head-top+anticipation,lower,upper);
 return {lower,upper,target,top,bottom,head,feet};
}
function verticalCameraStep(current,p,viewport={},dt=1/60,snap=false){
 const window=verticalCameraWindow(p,viewport),now=Number.isFinite(current)?current:0;
 if(snap)return window.target;
 // Faster ascent, gentler descent. Hard limits only correct real visual
 // overlap or an approaching bottom edge; they cannot change world physics.
 const rate=window.target<now?9.5:5.2;
 const next=now+(window.target-now)*(1-Math.exp(-rate*clamp(dt,0,.035)));
 return clamp(next,window.lower,window.upper);
}
class Game {
 constructor(stage=0,score=0){this.stage=clamp(Number(stage)||0,0,LEVELS.length-1);this.score=Number(score)||0;this.completed=false;this.startLevel(this.stage)}
 startLevel(stage){
  this.stage=stage;this.stageStartScore=this.score;this.world=buildLevel(stage);if(stage===5&&this.world.boss)this.world.boss.croissant=true;relocateBlockedCheckpoints(this.world);addTrayGuards(this.world,stage);addCampaignMovement(this.world,stage);addSpringRoutes(this.world,stage);addPrepStations(this.world,stage);addCaramelRoutes(this.world,stage);addPressureLifts(this.world,stage);addEarlyRoof(this.world,stage);addQuetschHarvest(this.world,stage);addPendulums(this.world,stage);addProofChambers(this.world,stage);addWheelRoutes(this.world,stage);addScaleRoutes(this.world,stage);addLateExtension(this.world,stage);addOpeningVariety(this.world,stage);addBriocheVariety(this.world,stage);addChocolateVariety(this.world,stage);addEclairVariety(this.world,stage);addCoolingGates(this.world,stage);addGlaze(this.world,stage);if(stage===13&&this.world.boss)this.world.boss.chocolate=true;if(stage===9&&this.world.boss)this.world.boss.brioche=true;
  this.player={x:105,y:GROUND-PLAYER.h,w:PLAYER.w,h:PLAYER.h,vx:0,vy:0,ground:true,coyote:.12,extraJump:false,facing:1,inv:0,hearts:3,checkpoint:105,powers:{feather:false,shield:false,star:false}};
  this.gathered={};this.tokenBonus=false;this.world.target.forEach(([k])=>this.gathered[k]=0);
  this.camera=0;this.cameraY=0;this.clock=0;this.mode='play';this.pulses=[];this.hazards=[];this.events=[];this.cool=0;this.prevJump=false;this.prevAct=false;this.jumpBuffer=0;this.lastCheckpoint=-1;this.checkpointSave=null;this.lastMessage='';this.gateTip=false;this.ferryHint=false;this.liftHint=false;this.beltHint=false;this.pressureSuppress=false;this.proofSuppress=false;this.wheelSuppress=false;this.scaleSuppress=false;this.wheelExit=null;this.completed=false;
 }
 get total(){return this.world.target.reduce((s,[,v])=>s+v,0)}
 get amount(){return Object.values(this.gathered).reduce((a,b)=>a+b,0)}
 get tokenCount(){return this.world.tokens.filter(t=>t.taken).length}
 get tokenTotal(){return this.world.tokens.length}
 get nextObjective(){
  if(this.world.final)return null;
  const x=this.player.x,w=this.world;let best=null,min=Infinity;
  // A locked preparation gate first requests missing local ingredients, then
  // directs the player to its real station. No arrow points through that gate.
  const station=w.stations?.find(q=>!q.done&&q.gateX!==null&&this.player.x<q.gateX);
  if(station&&stationRequirements(w,station))return station;
  for(const item of w.items)if(!item.taken&&(!station||station.required.includes(item.id))){const distance=Math.abs(item.x-x);if(distance<min){min=distance;best=item;}}
  if(!best&&w.stations)return w.stations.find(q=>!q.done)||null;
  return best;
 }

 snapshot(){
   const w=this.world,p=this.player;
   return {stage:this.stage,score:this.score,stageStartScore:this.stageStartScore,checkpoint:this.lastCheckpoint,items:w.items.filter(i=>i.taken).map(i=>i.id),tokens:w.tokens.filter(t=>t.taken).map(t=>t.id),ferries:w.ferries.filter(f=>f.used).map(f=>f.id),lifts:w.lifts.filter(l=>l.used).map(l=>l.id),tokenBonus:this.tokenBonus,...(w.shutters?{openedShutters:w.shutters.filter(q=>q.opened).map(q=>q.id)}:{}),...(w.crumbRoutes?{completedCrumbRoutes:w.crumbRoutes.filter(q=>q.done).map(q=>q.id)}:{}),...(w.stations?{finishedStations:w.stations.filter(q=>q.done).map(q=>q.id)}:{}),...(w.scaleRoutes?.some(q=>q.done)?{scaleDone:w.scaleRoutes.filter(q=>q.done).map(q=>q.id)}:{}),...(w.wheelRoutes?.some(q=>q.done)?{wheelDone:w.wheelRoutes.filter(q=>q.done).map(q=>q.id)}:{}),...(w.proofChambers?.some(q=>q.done)?{proofDone:w.proofChambers.filter(q=>q.done).map(q=>q.id)}:{}),powersTaken:w.powerups.map((i,n)=>i.taken?n:-1).filter(i=>i>=0),powers:{...p.powers},hearts:p.hearts};
 }
 restore(saved,refill=false){
   if(!saved||saved.stage!==this.stage||this.world.final)return false;
   const w=this.world,p=this.player;
   if(!Array.isArray(saved.items)||!Array.isArray(saved.powersTaken))return false;
   const ci=Number.isInteger(saved.checkpoint)?saved.checkpoint:-1;
   this.lastCheckpoint=ci>=0&&ci<w.checkpoints.length?ci:-1;
   const taken=new Set(saved.items.filter(Number.isInteger)),powersTaken=new Set(saved.powersTaken.filter(Number.isInteger));
   w.target.forEach(([k])=>this.gathered[k]=0);
   w.items.forEach(i=>{i.taken=taken.has(i.id);if(i.taken)this.gathered[i.key]++});
   const tokenIds=new Set(Array.isArray(saved.tokens)?saved.tokens.filter(Number.isInteger):[]);
   w.tokens.forEach(t=>{t.taken=tokenIds.has(t.id)});const used=new Set(Array.isArray(saved.ferries)?saved.ferries.filter(Number.isInteger):[]);w.ferries.forEach(f=>f.used=used.has(f.id));const liftsUsed=new Set(Array.isArray(saved.lifts)?saved.lifts.filter(Number.isInteger):[]);w.lifts.forEach(l=>l.used=liftsUsed.has(l.id));
   // Older saves have no lock flags. Keep the route retraceable from either
   // side; restoring a lock behind a reached checkpoint does not grant points.
   const opens=new Set(Array.isArray(saved.openedShutters)?saved.openedShutters.filter(Number.isInteger):[]);
   for(const q of w.shutters||[]){q.opened=opens.has(q.id);q.h=q.opened?0:q.height;q.y=GROUND-q.h;}
   const crumbsDone=new Set(Array.isArray(saved.completedCrumbRoutes)?saved.completedCrumbRoutes.filter(Number.isInteger):[]);
   for(const r of w.crumbRoutes||[]){r.done=crumbsDone.has(r.id);r.next=0;r.deadline=0;r.steps.forEach(q=>{q.state='solid';q.until=0;});}
   if(w.stations){
    const done=new Set(Array.isArray(saved.finishedStations)?saved.finishedStations.filter(Number.isInteger):[]);
    for(const s of w.stations){s.done=done.has(s.id)&&stationRequirements(w,s);s.progress=s.done?s.hits:0;if(s.type==='portion'||s.type==='eggMix'||s.type==='lemonPress'){[s.lo,s.hi]=s.windows[s.done?s.hits-1:0];s.heat=0;s.heating=false;if(s.type==='eggMix')s.eggTotal=s.done?s.eggGrams.reduce((a,b)=>a+b,0):0;if(s.type==='lemonPress')s.juiceTotal=s.done?s.juiceMl.reduce((a,b)=>a+b,0):0;}if(s.type==='blindBake'&&s.done){s.blindPhase=3;s.firstBaked=true;s.weightsPlaced=false;}if(s.type==='waterBath'&&s.done)s.bathPhase=1;if(s.type==='stretch'&&s.done){s.stretchWidth=1;[s.lo,s.hi]=s.windows[s.hits-1];}if(s.type==='choux'&&s.done){s.chouxPhase=2;s.flourAdded=true;s.moisture=0;}const q=w.stationGates.find(q=>q.id===s.id);if(q&&s.done){q.opened=true;q.travel=1;q.h=0;}}
    const closed=w.stationGates.find(q=>!q.opened);if(closed&&w.checkpoints[this.lastCheckpoint]?.x>closed.x)this.lastCheckpoint=w.checkpoints.filter(c=>c.x<closed.x).at(-1)?.id??-1;
   }
   const scaleDone=new Set(Array.isArray(saved.scaleDone)?saved.scaleDone.filter(Number.isInteger):[]);for(const q of w.scaleRoutes||[]){q.done=scaleDone.has(q.id);q.active=false;q.phase='idle';q.armed=true;q.until=0;q.deck.y=q.low;q.pads.forEach(a=>a.chosen=false);}
   const wheelDone=new Set(Array.isArray(saved.wheelDone)?saved.wheelDone.filter(Number.isInteger):[]);for(const q of w.wheelRoutes||[]){q.done=wheelDone.has(q.id);q.active=false;q.start=0;q.baskets.forEach(b=>{b.ridingFrom=null;});}
   const proofDone=new Set(Array.isArray(saved.proofDone)?saved.proofDone.filter(Number.isInteger):[]);for(const q of w.proofChambers||[]){q.done=proofDone.has(q.id);q.open=q.done;q.expired=false;q.stable=q.done?q.hold:0;q.temp=q.done?(q.lo+q.hi)/2:q.ambient;q.next=q.done?q.steps.length:0;q.until=0;q.lastTouch=-1;}
   const chosen=w.checkpoints[this.lastCheckpoint];
   this.tokenBonus=!!saved.tokenBonus&&this.tokenCount===this.tokenTotal;
   w.powerups.forEach((v,i)=>{v.taken=powersTaken.has(i)});
   w.checkpoints.forEach((v,i)=>v.active=i<=this.lastCheckpoint);
   p.checkpoint=chosen?chosen.x:105;p.x=p.checkpoint;p.y=GROUND-p.h;p.vx=p.vy=0;p.ground=true;p.inv=1.6;
   p.hearts=refill?3:clamp(Number(saved.hearts)||1,1,3);
   for(const k in p.powers)p.powers[k]=!!saved.powers?.[k]&&w.powerups.some(i=>i.taken&&i.key===k);
   p.extraJump=p.powers.feather;
   this.stageStartScore=Math.max(0,Number(saved.stageStartScore)||0);
   this.score=Math.max(this.stageStartScore,Number(saved.score)||0);
   const vw=this.viewW||W;this.camera=clamp(p.x-vw*.32,0,Math.max(0,w.length-vw));this.cameraY=0;return true;
 }
 retryCheckpoint(){
   if(this.world.final){this.restart();return;}
   const saved=this.checkpointSave||this.snapshot();
   this.startLevel(this.stage);this.restore(saved,true);
   this.checkpointSave=this.snapshot();
 }
 get ready(){return this.world.target.every(([k,c])=>this.gathered[k]>=c)&&(!this.world.stations||this.world.stations.every(q=>q.done))}
 cancelControls(){this.cancelStationInput();this.pressureSuppress=false;this.proofSuppress=false;this.wheelSuppress=false;this.scaleSuppress=false;this.prevJump=false;this.prevAct=false;this.jumpBuffer=0;}
 cancelStationInput(){if(!this.world.stations)return;for(const s of this.world.stations){s.heating=false;s.heat=0;if(s.type==='coldFill'){s.fillActive=false;s.fillTension=0;}if(s.type==='soak'){s.soakActive=false;s.soakFill=0;}if(s.type==='knot'){s.knotActive=false;s.knotTension=0;}}this.prevAct=false;}
 emit(type,data={}){this.events.push({type,...data})}
 msg(t){this.lastMessage=t;this.emit('message',{text:t})}
 hurt(reason){
  const p=this.player;if(p.inv>0||this.mode!=='play')return false;
  if(p.powers.shield){p.powers.shield=false;p.inv=1.15;p.hitFlash=.4;this.emit('shieldUsed',{x:p.x+p.w/2,y:p.y+45});}
  else {p.hearts=Math.max(0,p.hearts-1);p.inv=1.25;p.hitFlash=.45;this.emit('hurt',{reason,hearts:p.hearts,x:p.x+p.w/2,y:p.y+45});if(p.hearts<=0){p.hearts=0;this.mode='lost';this.emit('lost');return true}}
  if(reason==='fall'){p.x=p.checkpoint;p.y=GROUND-p.h-2;p.vx=p.vy=0;p.ground=true}
  else{p.vx=-p.facing*90;p.vy=-250;}
  return true;
 }
 step(input,dt=1/60){
  if(this.mode!=='play')return;
  dt=Math.min(.035,Math.max(0,dt));this.clock+=dt;const p=this.player,w=this.world;if(!input.act){this.pressureSuppress=false;this.proofSuppress=false;this.wheelSuppress=false;this.scaleSuppress=false;}
  const scaleQ=(w.scaleRoutes||[]).find(q=>scaleStartNear(p,q)||scaleSelected(p,q));const scalePad=scaleQ&&scaleSelected(p,scaleQ);if(input.act&&!this.prevAct&&scaleQ){this.scaleSuppress=true;if(!scaleQ.active){scaleQ.active=true;this.emit('scaleStart',{id:scaleQ.id});}else if(scalePad){scalePad.chosen=!scalePad.chosen;this.emit('scaleWeight',{id:scaleQ.id,grams:scalePad.grams,chosen:scalePad.chosen,total:scaleWeight(scaleQ),target:scaleQ.target});}}
  const wheelStart=input.act&&!this.prevAct&&(w.wheelRoutes||[]).find(q=>!q.active&&wheelLeverNear(p,q));if(wheelStart){this.wheelSuppress=true;wheelStart.active=true;wheelStart.start=this.clock;for(const b of wheelStart.baskets){const pose=wheelPose(wheelStart,b.id,this.clock);b.x=pose.x;b.y=pose.y;b.ridingFrom=null;}this.emit('wheelStart',{id:wheelStart.id});}
  moveWheels(this);moveScales(this,dt);
  for(const z of w.lateExtension?.banks||[])if(!z.notice&&p.x+p.w/2>=z.x-70&&p.x+p.w/2<z.x+350){z.notice=true;this.msg(z.kind==='yard'?'Neuer Backhof: bewegliches Backblech und hohe Zutat. Rollgebäck warnt vor dem Anlauf!':'Neue Ofenhalle: Sprungkissen bringt dich zur höchsten Zutat. Bei Dampf gelb/rot warten!');}
  // Move ferries before collision; a supported player's local deck position is
  // carried exactly by the deck delta, without changing jump/ground checkpoint.
  for(const f of w.ferries){
   const previous=f.x,aboard=p.ground&&Math.abs(p.y+p.h-f.y)<2&&p.x+p.w-5>previous&&p.x+5<previous+f.w;
   const t=(this.clock/f.period+f.phase)%1,edge=.13,travel=.37;
   const u=t<edge?0:t<edge+travel?(t-edge)/travel:t<edge+travel+edge?1:1-(t-edge-travel-edge)/travel;
   const eased=u*u*(3-2*u);f.x=f.left+(f.right-f.left)*eased;
   if(aboard){
    p.x+=f.x-previous;
    if(f.ridingFrom===null)f.ridingFrom=previous<f.left+18?'left':previous>f.right-18?'right':'mid';
    if(!f.used&&((f.ridingFrom==='left'&&f.x>=f.right-3)||(f.ridingFrom==='right'&&f.x<=f.left+3))){
     f.used=true;this.score+=75;this.emit('ferryRide',{id:f.id,x:f.x+f.w/2,y:f.y});this.checkpointSave=this.snapshot();
    }
   }else f.ridingFrom=null;
   if(!this.ferryHint&&Math.abs(p.x+32-f.left)<175){this.ferryHint=true;this.msg('Backkorb-Fähre: Spring auf den Korb und fahre mit!');}
  }
  // A supported player rides a moving deck by its exact vertical delta.
  // Narrow decks leave more than a half-player gap to the adjacent stone rungs.
  for(const l of w.lifts){
   const previous=l.y,center=p.x+p.w/2,aboard=p.ground&&Math.abs(p.y+p.h-previous)<2&&center>=l.x&&center<=l.x+l.w;
   if(l.pressureLift){if(aboard&&input.act)this.pressureSuppress=true;pressurePose(l,this,aboard,!!input.act,dt);
    if(!l.pressureNotice&&Math.abs(center-l.x-l.w/2)<185&&Math.abs(p.y+p.h-l.y)<280){l.pressureNotice=true;this.msg('Kupferaufzug: aufsteigen, ANGRIFF (X) halten. Oben kurz loslassen und SPRUNG drücken!');}
   }else l.y=liftPose(l,this.clock);
   if(aboard){
    p.y+=l.y-previous;
    if(l.ridingFrom===null)l.ridingFrom=previous>l.low-10?'low':previous<l.high+10?'high':'mid';
    if(!l.used&&l.y>=l.low-3)l.ridingFrom='low';
    if(!l.used&&l.ridingFrom==='low'&&l.y<=l.high+3){l.used=true;this.score+=75;this.emit('liftRide',{id:l.id,x:l.x+l.w/2,y:l.y,...(l.pressureLift?{pressure:true}:{})});this.checkpointSave=this.snapshot();}
   }else l.ridingFrom=null;
   if(!l.pressureLift&&!this.liftHint&&Math.abs(center-l.x-l.w/2)<185){this.liftHint=true;this.msg('Backkorb-Aufzug: Auf die untere Plattform springen, mitfahren und oben abspringen!');}
  }
  // Horizontal moving decks use the same physical top as visible artwork.
  for(const q of w.gliders||[]){
   const previous=q.x,aboard=p.ground&&Math.abs(p.y+p.h-q.y)<2&&p.x+p.w-5>previous&&p.x+5<previous+q.w;
   q.x=gliderPose(q,this.clock);if(aboard)p.x+=q.x-previous;
   if(!q.gliderNotice&&Math.abs(p.x+p.w/2-q.x-q.w/2)<190&&(!q.earlyRoof||Math.abs(p.y+p.h-q.y)<215)){q.gliderNotice=true;this.msg(q.earlyRoof?'Höhenweg: warte auf den Schlitten, spring darauf und fahre mit!':'Backblech-Schlitten: Spring auf das bewegte Backblech, fahr mit und spring zum nächsten Podest.');}
  }
  if(w.earlyRoof&&!w.earlyRoof.notice){const q=w.earlyRoof.stages[0];if(p.x+p.w/2>q.x-340&&p.x<q.x+q.w+180){w.earlyRoof.notice=true;this.msg(w.earlyRoof.name+': freiwilliger Höhenweg zur dritten Goldähre!');}}
  updateCaramel(this);
 const spring=p.ground&&(w.springs||[]).find(q=>q.caramelState!=='down'&&Math.abs(p.y+p.h-q.y)<2&&p.x+p.w-5>q.x&&p.x+5<q.x+q.w);
  for(const q of w.springs||[]){
   q.springFlash=Math.max(0,(q.springFlash||0)-dt);
   if(spring===q&&!q.springReady){q.springReady=true;this.msg('Sprungkissen bereit! Jetzt SPRUNG drücken und zur hohen Zutat lenken.');}else if(spring!==q)q.springReady=false;
   if(!q.springNotice&&Math.abs(p.x+p.w/2-(q.x+q.w/2))<220&&Math.abs(p.y+p.h-q.y)<270){q.springNotice=true;this.msg('Sprungkissen: Auf dem goldenen Kissen landen, dann SPRUNG drücken. Es trägt dich viel höher!');}
  }
  const groundedOnFloor=p.ground&&Math.abs(p.y+p.h-GROUND)<2;
  const belt=groundedOnFloor?w.conveyors.find(c=>p.x+p.w/2>=c.x&&p.x+p.w/2<=c.x+c.w):null;
  if(belt&&!this.beltHint){this.beltHint=true;this.msg('Förderband: Es zieht dich mit. Springen stoppt den Schub!');}
  for(const v of w.winds||[]){
   v.flight=windPose(v,this.clock);v.active=v.flight==='gust';
   if(!v.noticed&&Math.abs(p.x+p.w/2-(v.x+v.w/2))<260){v.noticed=true;this.msg('Mühlenwind: GELB = Wind kommt. Pfeile zeigen die Richtung. Am Boden oder auf dem Aufzug bist du sicher!');}
  }
  const oldX=p.x,oldY=p.y;
  p.inv=Math.max(0,p.inv-dt);p.hitFlash=Math.max(0,(p.hitFlash||0)-dt);this.cool=Math.max(0,this.cool-dt);
  const move=(input.right?1:0)-(input.left?1:0);if(move)p.facing=move;
  // One-touch optional disembark: a real jump towards the safe near shore,
  // not a teleport or invulnerability. Explicit manual direction always wins.
  if(this.wheelExit&&move)this.wheelExit=null;
  if(input.jump&&!this.prevJump&&!move){const q=(w.wheelRoutes||[]).find(q=>wheelAboard(p,q));const b=q&&wheelAboard(p,q),side=b&&wheelSide(q,b.x+b.w/2);if(side&&b.ridingFrom&&side!==b.ridingFrom){this.wheelExit={id:q.id,x:side==='left'?q.a-78:q.b+78};p.facing=side==='left'?-1:1;this.emit('wheelExit',{id:q.id,side});}}
  const assist=this.wheelExit,dx=assist?assist.x-(p.x+p.w/2):0;
  const target=assist?clamp(dx*7,-240,240):move*(312+Math.min(this.stage,4)*2)*glazeSpeed(this),accel=p.ground?17:9;
  p.vx+=(target-p.vx)*Math.min(1,accel*dt);
  p.coyote=p.ground?.12:Math.max(0,p.coyote-dt);if(p.ground)p.extraJump=!!p.powers.feather;
  this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);if(input.jump&&!this.prevJump)this.jumpBuffer=.13;
  if(this.jumpBuffer>0){
   if(p.ground||p.coyote>0){p.vy=spring?-1040:-780;p.ground=false;p.coyote=0;this.jumpBuffer=0;if(spring){spring.springFlash=.6;this.emit('springLaunch',{x:p.x+p.w/2,y:spring.y,route:spring.route});}else this.emit('jump')}
   else if(p.extraJump){p.vy=-635;p.extraJump=false;this.jumpBuffer=0;this.emit('doubleJump',{x:p.x+p.w/2,y:p.y+p.h});}
  }
  this.prevJump=!!input.jump;
  const harvestHere=w.harvest?.find(i=>harvestReach(p,i)),tartStation=w.stations?.find(s=>s.tart&&!s.done&&stationNear(p,s)&&stationRequirements(w,s)),proofControl=w.proofChambers?.find(q=>!q.done&&!q.open&&proofNear(p,q));
  if(input.act&&this.cool<=0&&!this.pressureSuppress&&!this.proofSuppress&&!harvestHere&&!tartStation&&!proofControl&&!this.wheelSuppress&&!this.scaleSuppress&&!scaleQ){
   this.cool=p.powers.star?.28:.45;this.pulses.push({x:p.x+p.w/2+p.facing*24,y:p.y+49,vx:p.facing*(p.powers.star?880:725),r:p.powers.star?32:22,age:0,life:p.powers.star?.65:.52,star:p.powers.star});this.emit('pulse');
  }
  const actEdge=!!input.act&&!this.prevAct,actRelease=!input.act&&this.prevAct;this.prevAct=!!input.act;
  // Axis-separated collision against all solid floating stone platforms and crates.
  // Bridge tops are intentionally one-way, but all rock blocks have solid sides/undersides.
  for(const r of w.crumbRoutes||[]){
   if(!r.done&&r.next>0&&this.clock>r.deadline){r.next=0;r.deadline=0;this.emit('crumbReset',{id:r.id});}
   if(!r.noticed&&Math.abs(p.x+p.w/2-r.steps[0].x)<280){r.noticed=true;this.msg('Knusperpfad: Waffel 1 → 2 → 3 in '+r.limit+' Sekunden. Bonus ist freiwillig!');}
  }
  for(const q of w.crumbs||[]){
   if(q.state==='cracking'&&this.clock>=q.until){q.state='down';q.until=this.clock+2.6;this.emit('crumbBreak',{x:q.x+q.w/2,y:q.y,id:q.routeId,part:q.part});}
   else if(q.state==='down'&&this.clock>=q.until){q.state='solid';q.until=0;}
  }
  for(const q of w.shutters||[]){
   if(q.opened){q.h=Math.max(0,q.h-420*dt);q.y=GROUND-q.h;}
   else if(!q.noticed&&Math.abs(p.x+p.w/2-(q.x+q.w/2))<220){q.noticed=true;this.msg('Mehlsperre: ANGRIFF oder X auf das goldene Schloss. Oder nimm den hohen Weg!');}
  }
  updateCoolingGates(this);
  const blockers=[...w.floor,...(w.coolingGates||[]).filter(q=>q.blocked),...w.platforms.filter(q=>q.caramelState!=='down'),...w.ferries,...(w.shutters||[]).filter(q=>q.h>2),...(w.stationGates||[]).filter(q=>q.h>2),...(w.crumbs||[]).filter(q=>q.state!=='down'),...activeProofSteps(w),...activeScalePlatforms(w),...activeWheelBaskets(w).filter(b=>!this.wheelExit||!(w.wheelRoutes||[]).some(q=>q.id===this.wheelExit.id&&q.baskets.includes(b)))],solids=blockers.filter(q=>!q.oneway);
  // Gust cannot move a standing character, carry a rider or hurt them;
  // only the visible upper air rectangle changes horizontal velocity.
  const wind=!p.ground?(w.winds||[]).find(v=>v.active&&hit(p,v)):null;
  const moveV=p.vx+(p.ground?belt?.speed||0:wind?.speed||0);p.x=clamp(p.x+moveV*dt,12,w.length-p.w-12);
  for(const q of solids){
   if(oldY+p.h>q.y+5&&oldY<q.y+q.h-4&&hit(p,q)){
    if(moveV>0&&oldX+p.w<=q.x+5){p.x=q.x-p.w;p.vx=0}
    else if(moveV<0&&oldX>=q.x+q.w-5){p.x=q.x+q.w;p.vx=0}
   }
  }
  p.vy+=1530*dt;p.y+=p.vy*dt;p.ground=false;
  // Find nearest crossed surface in the direction of travel, avoiding overlap-order bugs.
  const candidates=blockers.filter(q=>p.x+p.w-5>q.x&&p.x+5<q.x+q.w);
  if(p.vy>=0){
   const q=candidates.filter(q=>oldY+p.h<=q.y+7&&p.y+p.h>=q.y).sort((a,b)=>a.y-b.y)[0];
   if(q){p.y=q.y-p.h;p.vy=0;p.ground=true;
    if(q.caramel&&q.caramelState==='solid'){q.caramelState='cracking';q.caramelUntil=this.clock+q.caramelHold;this.emit('caramelCrack',{x:q.x+q.w/2,y:q.y,route:q.route});}
    if(q.type==='crumb'&&q.state==='solid'){
     q.state='cracking';q.until=this.clock+q.hold;this.emit('crumbCrack',{x:q.x+q.w/2,y:q.y,part:q.part,id:q.routeId});
     const route=(w.crumbRoutes||[]).find(r=>r.id===q.routeId);
     if(route&&!route.done){
      if(q.part===0){route.next=1;route.deadline=this.clock+route.limit;this.emit('crumbStep',{id:route.id,step:1});}
      else if(q.part===route.next&&this.clock<=route.deadline){route.next++;this.emit('crumbStep',{id:route.id,step:route.next});}
      else this.emit('crumbOrder',{id:route.id,step:route.next+1});
     }
    }
    if(q.type==='ground'&&p.x>q.x+40&&p.x+p.w<q.x+q.w-55&&(!w.final||p.x<w.boss.x-250))p.checkpoint=p.x;}
  }else{
   const q=candidates.filter(q=>!q.oneway&&oldY>=q.y+q.h-6&&p.y<q.y+q.h).sort((a,b)=>(b.y+b.h)-(a.y+a.h))[0];
   if(q){p.y=q.y+q.h;p.vy=22;}
  }
  if(this.wheelExit&&p.ground)this.wheelExit=null;
  if(p.y>H+70){this.wheelExit=null;p.inv=0;this.hurt('fall');if(this.mode==='lost')return}
  for(const c of w.checkpoints)if(!c.active&&c.id>this.lastCheckpoint&&p.ground&&hit(c,p)){
   c.active=true;this.lastCheckpoint=c.id;p.checkpoint=c.x;
   w.checkpoints.forEach(q=>{if(q.id<c.id)q.active=true});
   this.score+=75;this.checkpointSave=this.snapshot();
   this.emit('checkpoint',{x:c.x+c.w/2,y:c.y});
 }
  for(const r of w.crumbRoutes||[])if(!r.done&&r.next===3&&this.clock<=r.deadline){
   r.done=true;r.next=0;r.deadline=0;this.score+=200;this.emit('crumbReward',{id:r.id,x:r.reward.x+r.reward.w/2,y:r.reward.y+r.reward.h/2});this.checkpointSave=this.snapshot();
  }
 for(const item of w.items)if(!item.taken&&(item.harvest?harvestReach(p,item):hit({...item,y:item.y-8,h:item.h+17},p))){
   if(item.harvest){const ripe=harvestPose(item,this.clock).ripe;if(!item.harvest.noticed){item.harvest.noticed=true;this.msg(item.key==='strudel-apple'?'Reifer Apfel: auf dem Ast stehen, auf REIF warten und ANGRIFF kurz tippen.':item.key==='cherry'?'Reife Kirsche: auf dem Ast stehen, ROT / REIF abwarten und ANGRIFF kurz tippen.':'Reife Zwetschge: auf dem Ast stehen, auf VIOLETT / REIF warten und ANGRIFF kurz tippen.');}if(!actEdge)continue;if(!ripe){this.emit('harvestWait',{x:item.x+item.w/2,y:item.y,...(item.key==='cherry'?{key:'cherry'}:{})});continue;}}
   item.taken=true;this.gathered[item.key]++;this.score+=100;this.emit('collect',{key:item.key,x:item.x+item.w/2,y:item.y,...(item.harvest?{harvest:true}:{})});this.checkpointSave=this.snapshot();if(this.ready)this.msg('Alle Zutaten gesammelt! Zum goldenen Ofen!');
  }
  for(const t of w.tokens)if(!t.taken&&hit({...t,y:t.y-5,h:t.h+10},p)){
   t.taken=true;this.score+=50;this.emit('token',{x:t.x+t.w/2,y:t.y,count:this.tokenCount,total:this.tokenTotal});
   if(!this.tokenBonus&&this.tokenCount===this.tokenTotal){this.tokenBonus=true;
    if(p.hearts<3){p.hearts++;this.emit('tokenBonus',{heart:true,x:t.x+t.w/2,y:t.y})}
    else{this.score+=125;this.emit('tokenBonus',{heart:false,x:t.x+t.w/2,y:t.y})}
   }
   this.checkpointSave=this.snapshot();
 }
 for(const item of w.powerups)if(!item.taken&&hit(item,p)){
   if(item.key==='heart'&&p.hearts>=3)continue;
   item.taken=true;this.score+=50;
   if(item.key==='heart')p.hearts=Math.min(3,p.hearts+1);else{p.powers[item.key]=true;if(item.key==='feather')p.extraJump=true;}
   if(!w.final)this.checkpointSave=this.snapshot();this.emit('power',{key:item.key,x:item.x+item.w/2,y:item.y});
  }
  if(w.stations)updateStations(this,input,actEdge,actRelease,dt);
  updateProofChambers(this,input,dt);
  for(const e of w.enemies){e.stun=Math.max(0,e.stun-dt);if(e.stun){if(e.chaser){e.chaseState='cool';e.chaseClock=.85;}if(e.roller){e.rollState='recover';e.rollClock=0;}if(e.hopper){e.y=e.baseY;e.flight='stun';}continue;}
   const q=e.hopper?hopperPose(e,this.clock):null;if(q){e.y=e.baseY-q.height;e.flight=q.phase;
    if(!e.warned&&Math.abs(p.x-e.x)<290){e.warned=true;this.msg('Sprunggebäck: GELB = Anlauf, dann springt es! Mehlangriff stoppt es.');}}
   const guard=e.trayGuard?trayPose(e,this.clock):null;
   if(guard){e.guardState=guard.phase;if(!e.guardNotice&&Math.abs(p.x-e.x)<290){e.guardNotice=true;this.msg('Blech-Brioche: GELB = gleich offen, GRÜN = Mehlangriff! Von hinten oder von oben geht immer.');}}
   let right=e.right;
   for(const lock of w.shutters||[])if(lock.h>12&&e.left<lock.x&&e.right+e.w>lock.x)right=Math.min(right,lock.x-e.w-2);
   if(e.roller){stepRoller(e,p,right,dt);if(!e.rollNotice&&Math.abs(p.x-e.x)<390){e.rollNotice=true;this.msg('Teigroller: GELB = Anlauf, ROT = rollen. Spring über die Markierung oder nutze Mehl. GRÜN = sicher vorbei!');}}
   else if(e.chaser){stepChaser(e,p,right,dt);if(!e.chaseNotice&&Math.abs(p.x-e.x)<290){e.chaseNotice=true;this.msg('Jägergebäck: GELB = Anlauf, dann verfolgt es dich. Springen oder Mehl!')}}else if(!(guard&&right-e.left<55)){e.x+=e.dir*e.speed*dt*(guard?.speedFactor??q?.speedFactor??1);if(e.x<e.left||e.x>right){e.x=clamp(e.x,e.left,right);e.dir*=-1}}
   if(hit(p,e)){if(p.vy>0&&oldY+p.h<=e.y+24){e.stun=4;p.vy=-420;this.score+=40;this.emit('stun',{x:e.x,y:e.y,source:'stomp',guard:!!e.trayGuard})}else if(!e.roller||e.rollState!=='recover')this.hurt('pastry')}}
  updatePendulums(this);
  if(this.mode!=='play')return;
  for(const v of w.vents){v.flight=ventPose(v,this.clock);v.danger=v.flight==='burst';if(!v.noticed&&Math.abs(p.x-v.x)<280){v.noticed=true;this.msg('Dampf-Ofen: Bei GELB warten, erst bei GRÜN weiter!');}}
  for(const d of w.drones){d.stun=Math.max(0,d.stun-dt);const pose=dronePose(d,this.clock);Object.assign(d,{x:pose.x,y:pose.y,flight:pose.phase,danger:pose.danger});
   if(!d.noticed&&Math.abs(p.x-d.baseX)<310){d.noticed=true;this.msg('Flugofen: Bei GELB warten, bei ROT ausweichen oder Mehl-Angriff!');}
  }
  if(this.mode!=='play')return;
  const b=w.boss;
  if(!w.final&&!this.ready&&p.x+p.w>gateBarrierX(w)){p.x=gateBarrierX(w)-p.w;p.vx=0;if(!this.gateTip){this.msg(this.amount===this.total?'Die Backstation muss noch fertig werden!':'Es fehlen noch Zutaten. Schau zurück!');this.gateTip=true}}
  if(b&&(b.active||p.x>b.x-650)&&!b.done){
   if(!b.active){b.active=true;bossWarning(b,p);this.msg('Finale: Warnung lesen, ausweichen und im goldenen Fenster mit Mehl angreifen!');this.emit('boss')}
   b.clock+=dt;b.phaseClock+=dt;b.stun=Math.max(0,b.stun-dt);const fast=b.hp<=3;
   const span=b.phase==='warning'?(b.attackKind==='pretzelTwist'?2.15:b.attackKind==='pretzelPair'?2.05:b.attackKind==='grainSweep'?2.05:b.attackKind==='grainVents'?2.1:b.attackKind==='bienenWave'?1.95:b.attackKind==='bienenSteam'?2:b.attackKind==='strudelSteam'?1.95:b.attackKind==='strudelPair'?1.85:b.attackKind==='citronRain'?1.85:b.attackKind==='citronDuo'?1.82:b.attackKind==='craquelinWave'?1.75:b.attackKind==='chouxSteam'?1.65:b.attackKind==='crownWave'?1.7:b.attackKind==='galetteRoll'?1.5:b.attackKind==='cherryDrop'?1.62:b.attackKind==='cherryDrop'?1.55:b.attackKind==='ovenSteam'?1.65:b.attackKind==='macaronWave'?1.65:b.attackKind==='steamPair'?1.35:b.attackKind==='glaze'?1.48:b.attackKind==='fruitDrop'?1.5:(b.attackKind==='croissantWave'||b.attackKind==='chocolateWave')?1.75:b.attackKind==='spiral'?1.58:b.ultimate?1.06:b.master?1.12:1.28):b.phase==='attack'?(b.attackKind==='pretzelTwist'?3.85:b.attackKind==='pretzelPair'?2.7:b.attackKind==='citronRain'?1.85:b.attackKind==='bienenWave'?3.5:b.attackKind==='bienenSteam'?2.35:b.attackKind==='strudelSteam'?2.3:b.attackKind==='strudelPair'?3.1:b.attackKind==='citronDuo'?2.9:b.attackKind==='craquelinWave'?3.2:b.attackKind==='chouxSteam'?1.62:b.attackKind==='crownWave'?3.15:b.attackKind==='galetteRoll'?1.2:b.attackKind==='steamPair'?1.18:b.attackKind==='glaze'?(b.hp<=5?1.45:1.14):b.attackKind==='fruitDrop'?(b.hp<=6?1.6:1.26):b.attackKind==='ovenSteam'?1.6:b.attackKind==='macaronWave'?3.10:b.attackKind==='braid'?1.62:(b.attackKind==='croissantWave'||b.attackKind==='chocolateWave')?2.1:b.attackKind==='spiral'?1.42:b.attackKind==='steam'?.82:b.attackKind==='double'?.92:.65):b.phase==='open'?(fast?1.42:1.72):.64;
   if(b.phaseClock>=span){b.phaseClock=0;
    if(b.phase==='warning'){
     b.phase='attack';b.round++;const speed=b.ultimate?(fast?285:250):fast?265:b.master?235:205;
     if(b.attackKind==='pretzelTwist'){this.hazards.push({kind:'air',pretzel:true,x:b.x-12,y:GROUND-145,vx:-speed,age:0,r:23});this.hazards.push({kind:'roll',pretzel:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.45,r:24});this.hazards.push({kind:'air',pretzel:true,x:b.x-12,y:GROUND-145,vx:-speed,age:-2.95,r:22});}
     else if(b.attackKind==='pretzelPair'){this.hazards.push({kind:'roll',pretzel:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:24});this.hazards.push({kind:'roll',pretzel:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.65,r:24});}
     else if(b.attackKind==='grainSweep'){this.hazards.push({kind:'roll',grain:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:23});this.hazards.push({kind:'air',grain:true,x:b.x-12,y:GROUND-145,vx:-speed,age:-1.45,r:21});this.hazards.push({kind:'roll',grain:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-2.95,r:25});}
     else if(b.attackKind==='grainVents'){this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-180,w:96,h:180,age:0,life:1.65});this.hazards.push({kind:'steam',x:b.warningX2,y:GROUND-180,w:96,h:180,age:-.65,life:1.65});}
     else if(b.attackKind==='bienenWave'){this.hazards.push({kind:'roll',bienen:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});this.hazards.push({kind:'air',bienen:true,x:b.x-12,y:GROUND-147,vx:-speed,age:-1.35,r:21});this.hazards.push({kind:'roll',bienen:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-2.70,r:25});}
     else if(b.attackKind==='bienenSteam'){this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-180,w:104,h:180,age:0,life:1.55});this.hazards.push({kind:'steam',x:b.warningX2,y:GROUND-180,w:104,h:180,age:-.55,life:1.55});}
     else if(b.attackKind==='strudelPair'){this.hazards.push({kind:'roll',strudel:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});this.hazards.push({kind:'roll',strudel:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.55,r:25});}
     else if(b.attackKind==='strudelSteam'){this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-180,w:104,h:180,age:0,life:1.5});this.hazards.push({kind:'steam',x:b.warningX2,y:GROUND-180,w:104,h:180,age:-.45,life:1.5});}
     else if(b.attackKind==='citronDuo'){this.hazards.push({kind:'roll',citron:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});this.hazards.push({kind:'roll',citron:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.45,r:25});}
     else if(b.attackKind==='citronRain'){this.hazards.push({kind:'fruitDrop',citron:true,x:b.warningX+52,y:GROUND-440,vx:0,vy:430,age:0,r:30,life:1.28});this.hazards.push({kind:'fruitDrop',citron:true,x:b.warningX2+52,y:GROUND-440,vx:0,vy:430,age:-.58,r:30,life:1.28});}
     else if(b.attackKind==='craquelinWave'){this.hazards.push({kind:'air',craquelin:true,x:b.x-12,y:GROUND-172,vx:-speed,age:0,r:27});this.hazards.push({kind:'roll',craquelin:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.3,r:25});this.hazards.push({kind:'air',craquelin:true,x:b.x-12,y:GROUND-172,vx:-speed,age:-2.7,r:27});}
     else if(b.attackKind==='chouxSteam'){this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-154,w:104,h:154,age:0,life:1.05});this.hazards.push({kind:'steam',x:b.warningX2,y:GROUND-154,w:104,h:154,age:-.48,life:1.05});}
     else if(b.attackKind==='crownWave'){this.hazards.push({kind:'roll',galette:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});this.hazards.push({kind:'air',galette:true,x:b.x-12,y:GROUND-172,vx:-speed,age:-1.22,r:27});this.hazards.push({kind:'roll',galette:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-2.5,r:25});}
     else if(b.attackKind==='galetteRoll'){this.hazards.push({kind:'roll',galette:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});}
     else if(b.attackKind==='cherryDrop'){this.hazards.push({kind:'fruitDrop',cherry:true,x:b.warningX+52,y:GROUND-440,vx:0,vy:430,age:0,r:30,life:1.28});this.hazards.push({kind:'fruitDrop',cherry:true,x:b.warningX2+52,y:GROUND-440,vx:0,vy:430,age:-.45,r:30,life:1.28});}
     else if(b.attackKind==='cakeRoll'){this.hazards.push({kind:'roll',cake:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});}
     else if(b.attackKind==='ovenSteam'){this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-154,w:104,h:154,age:0,life:1.05});this.hazards.push({kind:'steam',x:b.warningX2,y:GROUND-154,w:104,h:154,age:-.48,life:1.05});}
     else if(b.attackKind==='breadRoll'){this.hazards.push({kind:'roll',bread:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:25});}
     else if(b.attackKind==='steamPair'){this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-154,w:104,h:154,age:0,life:.82});this.hazards.push({kind:'steam',x:b.warningX2,y:GROUND-154,w:104,h:154,age:-.32,life:.82});}
     else if(b.attackKind==='macaronWave'){this.hazards.push({kind:'air',macaron:true,x:b.x-12,y:GROUND-172,vx:-speed,age:0,r:27});this.hazards.push({kind:'roll',macaron:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.2,r:24});this.hazards.push({kind:'air',macaron:true,x:b.x-12,y:GROUND-172,vx:-speed,age:-2.7,r:27});}
     else if(b.attackKind==='braid'){this.hazards.push({kind:'air',bretzel:true,x:b.x-12,y:GROUND-172,vx:-speed,age:0,r:27});this.hazards.push({kind:'roll',bretzel:true,x:b.x-12,y:GROUND-30,vx:-speed,age:-1.12,r:24});}
     else if(b.attackKind==='croissantWave'||b.attackKind==='chocolateWave'){this.hazards.push({kind:'roll',x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:23});this.hazards.push({kind:'air',x:b.x-12,y:GROUND-172,vx:-speed,age:-1.35,r:27});}
     else if(b.attackKind==='spiral'){this.hazards.push({kind:'roll',cinnamon:true,x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:23});this.hazards.push({kind:'air',cinnamon:true,x:b.x-12,y:GROUND-172,vx:-speed,age:-.95,r:27});}
     else if(b.attackKind==='fruitDrop'){this.hazards.push({kind:'fruitDrop',x:b.warningX+52,y:GROUND-440,vx:0,vy:430,age:0,r:31,life:1.28});if(b.hp<=6)this.hazards.push({kind:'fruitDrop',x:b.warningX2+52,y:GROUND-440,vx:0,vy:430,age:-.32,r:31,life:1.28});}
     else if(b.attackKind==='steam')this.hazards.push({kind:'steam',x:b.warningX,y:GROUND-154,w:104,h:154,age:0,life:.82});
     else if(b.attackKind==='glaze'){
      const v=b.hp<=5?280:245;this.hazards.push({kind:'glaze',x:b.x-38,y:GROUND-31,vx:-v,age:0,r:31,life:3.5});
      // A late second wheel is visible in the warning. It starts only after
      // the normal unpowered flour cooldown has had time to recharge.
      if(b.hp<=5)this.hazards.push({kind:'glaze',x:b.x-38,y:GROUND-31,vx:-v,age:-.72,r:31,life:3.5});
     }
     else if(b.attackKind==='air')this.hazards.push({kind:'air',x:b.x-12,y:GROUND-172,vx:-speed,age:0,r:27});
     else{
      this.hazards.push({kind:'roll',x:b.x-12,y:GROUND-30,vx:-speed,age:0,r:23});
      if(b.attackKind==='double')this.hazards.push({kind:'roll',x:b.x+30,y:GROUND-30,vx:-speed,age:-.48,r:23});
     }
     this.emit('bossShot',{kind:b.attackKind});
    } else if(b.phase==='attack'){b.phase='open';b.openHits=0;b.openCap=bossCap(b);}
    else if(b.phase==='open')b.phase='closed';else bossWarning(b,p);
   }
   b.open=b.phase==='open'&&b.openHits<b.openCap;
   if(hit(p,b)){
    p.x=oldX>=b.x+b.w-5?b.x+b.w:b.x-p.w;p.vx=0;
    if(!b.stun&&p.inv<=0)this.hurt('boss');
   }
  }
  if(this.mode!=='play')return;
  for(const pulse of this.pulses){pulse.age+=dt;pulse.x+=pulse.vx*dt;const box={x:pulse.x-pulse.r,y:pulse.y-pulse.r,w:pulse.r*2,h:pulse.r*2};
   // The fourth guardian's turquoise rolling pastry can be countered by
   // a real flour pulse in open space. A counter consumes both projectiles.
   // No points are awarded, so stalling the guardian cannot farm a score.
   const glaze=this.hazards.find(q=>q.kind==='glaze'&&!q.countered&&q.age>=0&&q.age<q.life&&hit(box,{x:q.x-q.r,y:q.y-q.r,w:q.r*2,h:q.r*2}));
   if(glaze){glaze.countered=true;pulse.age=pulse.life;this.emit('glazeCounter',{x:glaze.x,y:glaze.y});continue;}
   // A valid flour pulse opens the latch exactly once. The barrier then
   // visibly retracts downward, never moving upward into a player.
   const lock=(w.shutters||[]).find(q=>!q.opened&&hit(box,q));
   if(lock){lock.opened=true;pulse.age=pulse.life;this.score+=75;this.emit('shutterOpen',{id:lock.id,x:lock.x+lock.w/2,y:lock.y+40});this.checkpointSave=this.snapshot();continue;}
   for(const e of w.enemies)if(!e.stun&&hit(box,e)){
    pulse.age=pulse.life;
    const guarded=e.trayGuard&&trayPose(e,this.clock).protected&&Math.sign(pulse.vx)!==e.dir;
    if(guarded){this.emit('trayBlock',{x:e.x+e.w/2,y:e.y+30});}
    else{e.stun=3;this.score+=30;this.emit('stun',{x:e.x,y:e.y,source:'pulse',guard:!!e.trayGuard});}
    break;
   }
   for(const d of w.drones){if(!d.stun&&hit(box,d)){d.stun=3;d.danger=false;pulse.age=pulse.life;this.score+=30;this.emit('stun',{x:d.x,y:d.y,source:'pulse'});break}}
   if(b&&b.active&&!b.done&&hit(box,b)){
    pulse.age=pulse.life;if(b.open&&!b.stun){b.stun=.40;b.hp--;b.openHits++;b.open=b.openHits<b.openCap;this.score+=150;this.emit('bossHit',{x:b.x,y:b.y+65});if(b.hp<=0){b.done=true;b.phase='won';this.msg('Geschafft! Lauf zur goldenen Backofen-Tür.');this.emit('bossWin')}}else this.emit('shield',{x:b.x,y:b.y+65});
   }
  }
  this.pulses=this.pulses.filter(q=>q.age<q.life);
  for(const d of w.drones)if(!d.stun&&d.danger&&hit({x:p.x+9,y:p.y+12,w:p.w-18,h:p.h-22},d))this.hurt('oven');
  for(const v of w.vents)if(v.danger&&hit({x:p.x+9,y:p.y+12,w:p.w-18,h:p.h-22},v))this.hurt('steam');
  if(this.mode!=='play')return;
  for(const q of this.hazards){
   q.age+=dt;if(q.age<0||q.countered)continue;
   if(q.kind==='steam'){if(q.age<q.life&&hit({x:p.x+9,y:p.y+12,w:p.w-18,h:p.h-22},q))this.hurt('steam');continue;}
   q.x+=q.vx*dt;if(q.kind==='fruitDrop')q.y=Math.min(GROUND-q.r,q.y+q.vy*dt);
   if(hit({x:p.x+7,y:p.y+9,w:p.w-14,h:p.h-16},{x:q.x-q.r,y:q.y-q.r,w:q.r*2,h:q.r*2})){q.age=10;this.hurt(q.kind==='air'?'air pastry':q.kind==='glaze'?'glaze':q.kind==='fruitDrop'?'fruitDrop':'rolling dough')}
  }
  this.hazards=this.hazards.filter(q=>!q.countered&&q.age<(q.life??5)&&b&&!b.done);
  if(this.mode!=='play')return;
  if(p.x+p.w>w.gate-5&&(!w.final?this.ready:b.done)){
   this.score+=500;this.mode=w.final?'recipe':'clear';this.completed=this.mode==='recipe';this.emit(this.mode,{recipe:w.recipe||null});
  }
  const viewW=this.viewW||W;this.camera+=(clamp(p.x-viewW*.32,0,w.length-viewW)-this.camera)*Math.min(1,5.8*dt);
  this.cameraY=verticalCameraStep(this.cameraY,p,{height:this.viewH,offset:this.viewOffset,safeTop:this.viewSafeTop,safeBottom:this.viewSafeBottom,portrait:this.portrait},dt);
 }
 restart(){this.score=this.stageStartScore;this.startLevel(this.stage)}
 next(){if((this.mode==='clear'||this.mode==='recipe'&&this.completed)&&this.stage<LEVELS.length-1){this.startLevel(this.stage+1);return true}return false}
}
return {Game,GLAZE_LEVELS,glazePose,glazeSpeed,COOLING_GATE_LEVELS,coolingGatePose,addCoolingGates,updateCoolingGates,LATE_EXTENSIONS,addLateExtension,removeLateExtension,SCALE_LEVELS,addScaleRoutes,removeScaleRoutes,scaleWeight,scaleStartNear,scaleSelected,scaleAboard,activeScalePlatforms,moveScales,WHEEL_LEVELS,wheelPose,wheelLeverNear,wheelAboard,wheelSide,wheelBoardCandidate,addWheelRoutes,removeWheelRoutes,activeWheelBaskets,moveWheels,PROOF_LEVELS,addProofChambers,removeProofChambers,proofNear,proofOn,activeProofSteps,updateProofChambers,pendulumPose,pendulumHits,addPendulums,removePendulums,PENDULUM_LEVELS,harvestPose,harvestReach,addQuetschHarvest,stretchSide,sortSelected,sortBinX,stationNear,holdStation,createGamepadInput,renderSfx,createWarningCue,verticalCameraWindow,verticalCameraStep,SPRITE_HEIGHT,addEarlyRoof,removeEarlyRoof,createInputLatch,addCaramelRoutes,removeCaramelRoutes,addPressureLifts,removePressureLifts,pressureProgress,LEVELS,NAMES,W,H,GROUND,SAVE,PLAYER,buildLevel,hit,isFinal,dronePose,migrateSave,hopperPose,ventPose,BOSS_LABELS,bossAttack,bossCap,liftPose,windPose,trayPose,addTrayGuards,removeTrayGuards,addCampaignMovement,addSpringRoutes,removeCampaignMovement,addPrepStations,stationPosition,stationRequirements,gliderPose,stepRoller,visibleTileStart,gateBarrierX,relocateBlockedCheckpoints};
});
