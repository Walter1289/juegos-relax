/* Gestos de estación y de fecha: encargos extra de Mara que cambian con la estación, la hora del día y el calendario del año real.
   Reglas (para que nunca se topen dos en un mismo sitio):
   · cada lugar ofrece UN solo encargo a la vez: fecha > primero > carta de vuelta > estación;
   · en SB no hay dos entradas para el mismo (estación, lugar, momento del día);
   · en EVT no hay dos fechas que coincidan.
   Sin metas ni castigos: si no juegas esa estación o ese día, no se pierde nada. */
export const SB=[ // {s: estación 0 primavera · 1 verano · 2 otoño · 3 invierno, t: tipo de lugar, ph: 'd' día · 'n' noche · null cualquiera, tx: [encargo es,en,ja, margen es,en,ja]}
 {s:0,t:0,ph:null,tx:['Plantar una flor junto al puente','Plant a flower beside the bridge','橋のそばに花を植える','Planté una flor junto al puente. Si cruzas en primavera, ya habrá abierto.','I planted a flower beside the bridge. If you cross in spring, it will have opened.','橋のそばに花を植えました。春に渡るなら、もう咲いているはずです。']},
 {s:0,t:2,ph:null,tx:['Colgar un ramito de flores en una puerta','Hang a small bunch of flowers on a door','戸口に小さな花束をかける','Colgué un ramito en una puerta de la aldea. Nadie preguntó de quién era; lo dejaron ahí.','I hung a little bunch on a village door. Nobody asked whose it was; they just left it there.','村の戸口に花束をかけました。誰のものかは聞かれず、そのままにしてくれました。']},
 {s:0,t:7,ph:null,tx:['Dejar un pétalo flotando en la taza','Let a petal float in the cup','茶碗に花びらを浮かべる','Dejé un pétalo flotando en el té. Se movió despacio, como si también tuviera algo que pensar.','I let a petal float in the tea. It drifted slowly, as if it had something to think over too.','お茶に花びらを浮かべました。ゆっくり動いて、まるで何か考えごとをしているようでした。']},
 {s:1,t:6,ph:null,tx:['Mojarse los pies en la poza de la cascada','Cool your feet in the waterfall pool','滝つぼで足を冷やす','Metí los pies en la poza. El verano se quedó afuera esperando.','I put my feet in the pool. Summer stayed outside, waiting.','滝つぼに足をひたしました。夏は外で待っていてくれました。']},
 {s:1,t:8,ph:'n',tx:['Seguir una luciérnaga entre el bambú','Follow a firefly through the bamboo','竹林でホタルを目で追う','Seguí una luciérnaga hasta perderla. Entonces apareció otra, como si me hubiera estado esperando.','I followed a firefly until I lost it. Then another appeared, as if it had been waiting for me.','ホタルを目で追ううち、見失いました。するともう一匹、待っていたかのように現れました。']},
 {s:1,t:8,ph:'d',tx:['Sentarse a la sombra del bambú','Sit in the bamboo shade','竹の木陰にすわる','Me senté a la sombra del bambú. Hacía calor afuera y yo no tenía ninguna otra tarea.','I sat in the bamboo shade. It was hot outside, and I had nothing else to do.','竹の木陰にすわりました。外は暑く、ほかにすることは何もありませんでした。']},
 {s:1,t:4,ph:null,tx:['Escuchar las cigarras desde el cañaveral','Listen to the cicadas from the reeds','葦原でセミの声を聞く','Las cigarras cantaron todo el rato y, aun así, el cañaveral sonó a silencio.','The cicadas sang the whole time, and still the reeds sounded like silence.','セミはずっと鳴いていたのに、葦原は静けさのままでした。']},
 {s:2,t:0,ph:null,tx:['Barrer las hojas del puente','Sweep the leaves off the bridge','橋の落ち葉をはく','Barrí las hojas del puente y al rato había otras. No me importó: barrer era la mejor parte.','I swept the leaves off the bridge and soon there were more. I did not mind: sweeping was the best part.','橋の落ち葉をはきましたが、すぐまた積もりました。はくことがいちばん楽しかったので気になりません。']},
 {s:2,t:1,ph:null,tx:['Recoger una hoja roja bajo el portal','Pick up a red leaf under the gate','鳥居の下で赤い葉を拾う','Guardé una hoja roja de bajo el portal. Es del color de las linternas, pero no pesa nada.','I kept a red leaf from under the gate. It is the color of the lanterns, but weighs nothing.','鳥居の下の赤い葉をしまいました。ランタンと同じ色なのに、何の重さもありません。']},
 {s:2,t:5,ph:null,tx:['Barrer los escalones del templo','Sweep the temple steps','お寺の石段をはく','Barrí los escalones del templo, uno por uno. Cada hoja que apartaba sonaba a papel.','I swept the temple steps, one by one. Each leaf I moved sounded like paper.','お寺の石段を一段ずつはきました。葉をよけるたびに紙のような音がしました。']},
 {s:3,t:1,ph:null,tx:['Quitar la nieve del umbral del portal','Clear the snow from the gate’s threshold','鳥居のたもとの雪をのける','Aparté la nieve del umbral. No es que alguien fuera a pasar: me gustó dejar el sitio listo.','I cleared the snow from the threshold. Not that anyone was coming through; I liked leaving the place ready.','たもとの雪をのけました。誰かが通るわけではなく、場所を整えておきたかったのです。']},
 {s:3,t:2,ph:null,tx:['Despejar el camino hasta una puerta','Clear the path to a door','戸口までの道の雪をかく','Despejé el camino hasta una puerta. Salió una señora y me dio una mandarina; todavía estaba tibia.','I cleared the path to a door. A woman came out and gave me a mandarin; it was still warm.','戸口までの道をかきました。出てきた女性がみかんをくれて、まだ温かかったのです。']},
 {s:3,t:7,ph:null,tx:['Calentarse las manos con una taza','Warm your hands around a cup','茶碗で手を温める','Calenté las manos con la taza hasta que el té se enfrió. El calor que se va también acompaña.','I warmed my hands on the cup until the tea went cold. Fading warmth keeps you company too.','お茶が冷めるまで、茶碗で手を温めていました。冷めていく温かさも、悪くないものです。']}
];
export const EVT=[ // fechas del año real (mismas que el calendario del río): {id, d: [[mes,día]], t: tipo de lugar, col: color del destello, tx: igual que arriba}
 {id:'omisoka',d:[[12,31]],t:5,col:[255,214,120],tx:['Dejar sonar una campanada por algo que sueltas','Let one bell stroke ring for something you let go','手放すものを思い、鐘をひとつ聞く','Esta noche solté una cosa pequeña con una campanada. No te diré cuál: ya no pesa.','Tonight I let a small thing go with one bell stroke. I will not say what: it no longer weighs.','今夜、鐘をひとつ聞いて小さなものを手放しました。何かは言いません。もう重くないので。']},
 {id:'shogatsu',d:[[1,1],[1,2],[1,3]],t:1,col:[255,130,105],tx:['Hacer la primera visita del año bajo el portal','Make the year’s first visit under the gate','鳥居の下で初詣をする','Mi primera visita del año fue bajo el portal. Pedí poco: que el año sea de los que se recuerdan sin esfuerzo.','My first visit of the year was under the gate. I asked for little: a year that is easy to remember.','今年の初詣は鳥居の下でした。願いは少なく、思い出しやすい一年になりますように。']},
 {id:'setsubun',d:[[2,3]],t:2,col:[255,176,196],tx:['Lanzar un puñado de frijoles hacia el invierno','Toss a handful of beans toward the winter','冬に向けて豆をひとつかみまく','Lancé frijoles hacia el invierno y le dije que ya puede irse. Se fue sin hacer ruido.','I tossed beans toward winter and told it that it may go now. It left without a sound.','冬に向けて豆をまき、もう行っていいよと伝えました。冬は音もなく去っていきました。']},
 {id:'tanabata',d:[[7,7]],t:8,col:[176,206,255],tx:['Colgar un deseo en una caña de bambú','Hang a wish on a bamboo stalk','笹に短冊をかける','Colgué un deseo en el bambú. Es pequeño y cabe en una tira de papel: que nadie se sienta lejos esta noche.','I hung a wish on the bamboo. It is small enough for a strip of paper: that no one feels far away tonight.','笹に願いをかけました。短冊に収まる小さな願い。今夜は誰も遠く感じませんように。']},
 {id:'obon',d:[[8,13],[8,14],[8,15],[8,16]],t:2,col:[255,172,92],tx:['Soltar un farolillo sobre el agua','Set a lantern afloat on the water','ちょうちんを水にそっと流す','Solté un farolillo sobre el agua. Fue hacia donde estás tú, o eso quise creer.','I set a lantern afloat. It drifted toward where you are, or so I chose to believe.','ちょうちんを水に流しました。あなたのいる方へ流れていった、と思うことにしました。']}
];
/* Fecha de hoy (mes, día). Para probar: ?fecha=12-31 en la dirección o localStorage rio3d-fecha = "08-14" (igual que el calendario del río). */
export function fechaHoy(){
  try{const q=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('fecha'))||localStorage.getItem('rio3d-fecha');if(q&&/^\d{1,2}-\d{1,2}$/.test(q)){const [m,d]=q.split('-').map(Number);return[m,d]}}catch(e){}
  const n=new Date();return[n.getMonth()+1,n.getDate()]}
export const anioHoy=()=>new Date().getFullYear();
export function eventoDeHoy(){const [m,d]=fechaHoy();return EVT.find(e=>e.d.some(x=>x[0]===m&&x[1]===d))||null}
export const evKey=e=>'e-'+e.id+'-'+anioHoy();
export const sbKey=b=>'s'+b.s+'-'+b.t+(b.ph||'')+'-'+anioHoy();
/* Busca el texto de una clave guardada (para el diario de la cabaña) */
export function textoDeClave(k){
  let m=/^e-([a-z]+)-\d+$/.exec(k);if(m){const e=EVT.find(x=>x.id===m[1]);return e?e.tx:null}
  m=/^s(\d)-(\d+)([dn]?)-\d+$/.exec(k);if(m){const b=SB.find(x=>x.s===+m[1]&&x.t===+m[2]&&(x.ph||'')===m[3]);return b?b.tx:null}
  return null}
/* Todas las frases (es,en,ja) para el traductor compartido */
export const textosEstacion=()=>{const o=[];for(const x of [...SB,...EVT]){o.push([x.tx[0],x.tx[1],x.tx[2]]);o.push([x.tx[3],x.tx[4],x.tx[5]])}return o};
/* Qué gesto de estación toca en este lugar, estación y momento (o null). */
export const sbPara=(t,s,night)=>SB.find(b=>b.t===t&&b.s===s&&(!b.ph||(b.ph==='n')===!!night))||null;
