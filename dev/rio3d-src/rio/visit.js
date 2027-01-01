/* Bajar a tierra a meditar: desde la primera vuelta cerrada, la canoa puede detenerse en la aldea (plaza de la piedra ceremonial),
   el templo (junto a la campana) y la casa de té (sala de tatami o balcón). Nada corre solo ni tiene meta: se entra, se está y se vuelve a la canoa. */
import * as THREE from 'three';
import {S,P} from './state.js';
import {cam} from './core.js';
import {lmPos,H} from './world.js';
import {mkLantern} from './lanterns.js';
import {scene} from './core.js';
import {spawnRipple} from './ripples.js';
import {paintTex} from './lm-deco.js';
import {lmMade} from './lm-data.js';
import {STILL} from '../still.js';
import {LOOK,IN,RATON} from './input.js';
import {A} from '../audio-rio.js';
import {splash} from './shore.js';
import {lang} from '../i18n.js';
import {vueltas,camino,sumaPractica,avisarSubida} from '../lightmsg.js';
import {kanjiTex} from './lm-parts.js';
import {PALABRAS} from './lm-taller.js';
import {env} from '../daycycle.js';
import {saleHacia} from '../carga.js';
import {andante,gira,acompana,marcha,sube,pisa,vaiven,curva} from './paso.js';
const T3=a=>a[lang()]||a.es;
S.visit=false;
/* ---------- textos ---------- */
const ENTER={2:{es:'Bajar a la plaza de la piedra',en:'Step ashore to the stone square',ja:'石の広場に上がる'},5:{es:'Entrar al templo a meditar',en:'Enter the temple to meditate',ja:'寺に入って瞑想する'},7:{es:'Entrar a la casa de té',en:'Enter the tea house',ja:'茶屋に入る'},8:{es:'Entrar al sendero de bambú',en:'Enter the bamboo path',ja:'竹林の小道に入る'},10:{es:'Subir a la torre del castillo',en:'Climb the castle tower',ja:'天守に登る'}};
const ACT={2:{es:'Encender un farol',en:'Light a lantern',ja:'灯籠をともす'},5:{es:'Tocar la campana',en:'Ring the bell',ja:'鐘をつく'},7:{es:'Tomar un sorbo de té',en:'Take a sip of tea',ja:'お茶をひと口'},8:{es:'Tocar la flauta de bambú',en:'Play the bamboo flute',ja:'竹の笛を吹く'},10:{es:'Soltar una luz desde la torre',en:'Release a light from the tower',ja:'天守から灯を放つ'}};
const UPCAB={es:'Subir a la cabaña de la colina',en:'Walk up to the hill cabin',ja:'丘の小屋へのぼる'};
const BACK={es:'Volver a la canoa',en:'Back to the canoe',ja:'カヌーに戻る'};
const VIEW=[{es:'Salir al balcón',en:'Go out to the balcony',ja:'縁側に出る'},{es:'Entrar a la sala',en:'Go into the room',ja:'座敷に入る'}],VIEW_GARDEN={es:'Ir a la sala',en:'Go to the room',ja:'座敷へ行く'},VIEW_BACK={es:'Volver al jardín',en:'Back to the garden',ja:'庭に戻る'};
const INTRO={
 2:{es:'La piedra guarda a la aldea. Cada farol que enciendes aleja una sombra de las que pesan sobre las personas. Empuja el joystick hacia adelante (o W) para caminar por la plaza.',en:'The stone watches over the village. Each lantern you light drives away one of the shadows that weigh on people. Push the joystick forward (or W) to walk around the square.',ja:'この石は村を見守っています。灯籠をひとつともすたび、人にのしかかる影がひとつ遠ざかります。スティックを前へ（または W で）広場を歩けます。'},
 5:{es:'Aquí empieza el camino. Pasea por el jardín del estanque y el de arces, entra a la sala de meditación, sube a la pagoda o siéntate junto a la campana. No hay nada que hacer. Empuja el joystick hacia adelante (o W) para caminar.',en:'This is where the path begins. Stroll the koi pond garden and the maples, enter the meditation hall, climb the pagoda or sit beside the bell. There is nothing to do. Push the joystick forward (or W) to walk.',ja:'ここから道がはじまります。鯉の池と紅葉の庭を歩き、瞑想の間に入り、塔にのぼり、鐘のそばに座りましょう。何もしなくていいのです。スティックを前へ（または W で）歩けます。'},
 7:{es:'El té está caliente. Sostén la taza con las dos manos. Si quieres moverte por la casa, empuja el joystick hacia adelante (o W).',en:'The tea is hot. Hold the cup with both hands. To move around the house, push the joystick forward (or W).',ja:'お茶は温かい。両手で湯のみを包みましょう。スティックを前へ（または W で）茶屋の中を歩けます。'}};
INTRO[8]={es:'Un sendero de piedra entra en el bambú y sube por una escalinata cubierta de musgo hasta un pequeño santuario. Empuja el joystick hacia adelante (o W) para caminar; sube sin prisa. Junto al camino, el agua marca el paso del tiempo.',en:'A stone path enters the bamboo and climbs a moss-covered stairway to a small shrine. Push the joystick forward (or W) to walk; climb without hurry. Beside the path, water keeps the time.',ja:'石の小道が竹林に入り、苔むした石段をのぼって小さな社へ続きます。スティックを前へ（または W で）歩きましょう。急がずに、のぼっていきます。道のそばでは、水が時を刻んでいます。'};
INTRO[10]={es:'Desde lo alto del castillo se ve el río que has recorrido. Empuja el joystick hacia adelante (o W) para rodear el mirador.',en:'From the top of the castle you can see the river you have travelled. Push the joystick forward (or W) to walk around the gallery.',ja:'天守の上から、たどってきた川が見えます。スティックを前へ（または W で）回廊を歩けます。'};
const SUZU_L={es:'El cascabel llama a los espíritus del bosque. No pidas nada: agradece.',en:'The bell calls the spirits of the forest. Ask for nothing: give thanks.',ja:'鈴の音は森の神さまを呼びます。願うよりも、感謝をしましょう。'};
const KANE_L={es:'La campana deja ir el día. Cada vibración suelta un pensamiento.',en:'The bell lets the day go. Each ripple releases a thought.',ja:'鐘は一日を見送ります。ひびきとともに、思いがひとつほどけていきます。'};
const ACT8={suzu:{es:'Sacudir el cascabel',en:'Shake the bell cord',ja:'鈴を鳴らす'},kane:{es:'Tocar la campana',en:'Strike the bell',ja:'鐘をつく'}};
/* en el santuario del bambú la acción cambia según dónde estés: cascabel junto al haisen, campana junto a la torre, flauta en el resto */
const ctx8=()=>{if(!V||V.d.kind!==8||!V.w||!V.d.spots)return null;let b=null,bd=1e9;for(const sp of V.d.spots){const d=Math.hypot(V.w[0]-sp.x,V.w[1]-sp.z);if(d<sp.r&&d<bd){bd=d;b=sp}}return b};
const FLAUTA={es:'El bambú está hueco, y por eso canta. Deja también un hueco en ti.',en:'Bamboo is hollow, and that is why it sings. Leave a hollow in yourself too.',ja:'竹は空ろだからこそ歌います。あなたの中にも、空きを残しましょう。'};
const LUZ={es:'Una luz sube desde la torre y se lleva lo que querías demostrar.',en:'A light rises from the tower and takes with it what you wanted to prove.',ja:'灯が天守から昇り、証明したかったものを連れていきます。'};
ENTER[6]={es:'Subir al mirador de la cascada',en:'Climb to the waterfall lookout',ja:'滝の展望台にのぼる'};ACT[6]={es:'Lanzar una piedrita',en:'Toss a pebble',ja:'小石を投げる'};
ENTER[0]={es:'Subir al puente',en:'Go up onto the bridge',ja:'橋に上がる'};ENTER[3]={es:'Visitar la casa del samurái',en:'Visit the samurai house',ja:'武家屋敷を訪ねる'};
ACT[0]={es:'Soltar un barquito de papel',en:'Set a paper boat adrift',ja:'紙の舟を流す'};ACT[3]={es:'Inclinarte ante la armadura',en:'Bow before the armour',ja:'鎧に一礼する'};
INTRO[6]={es:'Desde el mirador el agua cae en dos saltos hasta una poza turquesa. Baja por las escalinatas de madera sin prisa, cruza el puente curvo sobre el riachuelo o siéntate junto a la poza. Empuja el joystick hacia adelante (o W) para caminar.',en:'From the lookout the water falls in two steps into a turquoise pool. Walk down the wooden stairs without hurry, cross the arched bridge over the creek, or sit by the pool. Push the joystick forward (or W) to walk.',ja:'展望台から、水は二段になって青い滝つぼへ落ちます。木の階段をゆっくり降り、小川にかかる太鼓橋を渡り、滝つぼのほとりに座りましょう。スティックを前へ（または W で）歩けます。'};
INTRO[0]={es:'Desde el puente el río pasa por debajo sin detenerse. Empuja el joystick hacia adelante (o W) para cruzarlo de orilla a orilla.',en:'From the bridge the river passes beneath without stopping. Push the joystick forward (or W) to cross from bank to bank.',ja:'橋の上から見ると、川は止まらず下を流れていきます。スティックを前へ（または W で）岸から岸へ渡れます。'};
INTRO[3]={es:'La casa de un guerrero, abierta al jardín de cerezos. Su armadura descansa; él ya no la necesita. Empuja el joystick hacia adelante (o W) para pasear por el jardín, subir a la galería y entrar a la sala.',en:'A warrior’s house, open to the cherry garden. His armour rests; he no longer needs it. Push the joystick forward (or W) to stroll through the garden, climb to the veranda and enter the room.',ja:'桜の庭にひらいた、武士の家。鎧は休んでいます。もう必要がないのです。スティックを前へ（または W で）庭を歩き、縁側から座敷へ上がれます。'};
const BARCO={es:'El barquito se va con la corriente. No hace falta seguirlo.',en:'The little boat leaves with the current. There is no need to follow it.',ja:'小さな舟は流れとともに去ります。追いかけなくていいのです。'};
const BUSHIDO=[
 {es:'義 Gi, rectitud: hacer lo correcto aunque nadie mire.',en:'義 Gi, rectitude: doing what is right even when no one is watching.',ja:'義：誰も見ていなくても、正しいことをする。'},
 {es:'勇 Yū, valor: el miedo sigue ahí, y aun así das el paso.',en:'勇 Yū, courage: the fear is still there, and you take the step anyway.',ja:'勇：恐れはあっても、一歩を踏み出す。'},
 {es:'仁 Jin, compasión: la fuerza sirve para cuidar.',en:'仁 Jin, compassion: strength is for taking care of others.',ja:'仁：力は、いたわるためにある。'},
 {es:'礼 Rei, respeto: la cortesía también se ofrece a quien no la devuelve.',en:'礼 Rei, respect: courtesy is offered even to those who do not return it.',ja:'礼：返ってこなくても、礼を尽くす。'},
 {es:'誠 Makoto, sinceridad: decir y hacer son una sola cosa.',en:'誠 Makoto, sincerity: saying and doing are one and the same.',ja:'誠：言うことと行うことは、ひとつ。'},
 {es:'名誉 Meiyo, honor: tú eres el testigo de tus propios actos.',en:'名誉 Meiyo, honour: you are the witness of your own actions.',ja:'名誉：自分の行いの証人は、自分自身。'},
 {es:'忠義 Chūgi, lealtad: cuidar aquello a lo que diste tu palabra.',en:'忠義 Chūgi, loyalty: looking after what you gave your word to.',ja:'忠義：約束したものを、守りつづける。'}];
const FURIN={es:'Tocar las campanillas',en:'Ring the wind chimes',ja:'風鈴を鳴らす'},FURIN_L={es:'El viento no pide permiso para sonar. Tú tampoco para descansar.',en:'The wind does not ask permission to ring. Neither do you to rest.',ja:'風は鳴るのに許しを求めません。あなたも、休むのに許しはいりません。'};
const VACT={koi:{es:'Dar de comer a los koi',en:'Feed the koi',ja:'鯉に餌をやる'},pebble:{es:'Lanzar una piedrita',en:'Toss a pebble',ja:'小石を投げる'},feet:{es:'Mojarte los pies',en:'Dip your feet',ja:'足を水にひたす'},arrow:{es:'Tensar el arco',en:'Draw the bow',ja:'弓を引く'},incense:{es:'Ofrecer incienso',en:'Offer incense',ja:'お香をたてる'},bowl:{es:'Hacer sonar el cuenco',en:'Strike the singing bowl',ja:'おりんを鳴らす'},rake:{es:'Rastrillar la arena',en:'Rake the sand',ja:'砂に筋を引く'},lord:{es:'Inclinarte ante el señor ausente',en:'Bow to the absent lord',ja:'不在の殿に一礼する'}};
const RAKE=[{es:'Los surcos nuevos borran los de antes. Nadie echa de menos los viejos.',en:'The new furrows erase the old ones. No one misses the old.',ja:'新しい筋が前の筋を消します。古い筋を惜しむ人はいません。'},
 {es:'Tres piedras y arena: no hace falta más para un mar.',en:'Three stones and sand: nothing more is needed for a sea.',ja:'石が三つと砂。海をつくるのに、それ以上はいりません。'},
 {es:'Rastrillar no termina nunca, y por eso no hay prisa.',en:'Raking is never finished, and so there is no hurry.',ja:'砂を掻く仕事に終わりはなく、だから急ぐこともありません。'},
 {es:'El orden de fuera va ordenando lo de dentro.',en:'The order outside slowly orders what is inside.',ja:'外を整えるうちに、内も整っていきます。'}];
const INCENSE=[{es:'El humo sube sin prisa y no pide nada. Tú tampoco tienes que pedir.',en:'The smoke rises without hurry and asks for nothing. Neither do you have to.',ja:'煙は急がず立ちのぼり、何も求めません。あなたも求めなくていい。'},
 {es:'Mira el jardín desde aquí: el arce, la arena, la piedra. Nada falta.',en:'Look at the garden from here: the maple, the sand, the stone. Nothing is missing.',ja:'ここから庭を眺めましょう。楓、砂、石。足りないものはありません。'},
 {es:'Sobre el tatami el tiempo pesa menos. Quédate hasta que el humo se acabe.',en:'On the tatami time weighs less. Stay until the smoke is gone.',ja:'畳の上では時間が軽くなります。煙が消えるまで、ここにいましょう。'},
 {es:'Escucha lo que hay detrás de los sonidos: el aire, el techo, tu respiración.',en:'Listen to what is behind the sounds: the air, the roof, your breath.',ja:'音の向こうを聴きましょう。空気、屋根、あなたの呼吸。'}];
const PAGODA_L=[{es:'Desde la pagoda el río es una sola línea tranquila. Ya recorriste cada una de sus curvas.',en:'From the pagoda the river is a single calm line. You have already travelled each of its bends.',ja:'塔から見る川は、静かな一本の線。その曲がりを、あなたはすべてたどってきました。'},
 {es:'Cuatro techos, y ninguno tiene prisa por llegar al cielo.',en:'Four roofs, and none of them is in a hurry to reach the sky.',ja:'四つの屋根のどれも、空へ急ぎはしません。'},
 {es:'El cuenco suena y se apaga. Lo que dejas ir también se apaga así.',en:'The bowl rings and fades. What you let go fades the same way.',ja:'おりんは鳴って、消えていきます。手放したものも、そうして消えます。'},
 {es:'Abajo está el templo, más allá el agua. Entre los dos, tú, respirando.',en:'Below is the temple, beyond it the water. Between the two, you, breathing.',ja:'下には寺、その先には水。そのあいだで、あなたが息をしています。'}];
const ARCHER=[{es:'Respira, levanta el arco, suelta. El blanco no se mueve, tú tampoco.',en:'Breathe, raise the bow, release. The target does not move, neither do you.',ja:'息を吸い、弓を上げ、放つ。的は動かず、あなたも動かない。'},
 {es:'Aquí no se cuentan los aciertos. Importa cómo estás al soltar.',en:'Hits are not counted here. What matters is how you are at the release.',ja:'ここでは的中を数えません。大切なのは、放つときの心です。'},
 {es:'Cada flecha es una sola. La anterior ya terminó.',en:'Every arrow is a single one. The last one has already finished.',ja:'一本一本が、ただ一本。前の矢はもう終わりました。'},
 {es:'Mira el blanco sin mirarlo. Deja que la flecha encuentre su camino.',en:'See the target without staring. Let the arrow find its way.',ja:'的を見すぎずに見る。矢が道を見つけるにまかせましょう。'}];
const FEET=[{es:'El agua está fría y clara. Todo lo que traías sube y se va con la espuma.',en:'The water is cold and clear. Everything you carried rises and leaves with the foam.',ja:'水は冷たく澄んでいます。抱えてきたものが、泡といっしょに消えていきます。'},
 {es:'Siente los pies: solo eso, solo ahora.',en:'Feel your feet: only that, only now.',ja:'足の感覚だけに。ただ、いまだけに。'}];
const KOI=[{es:'Los koi suben a la superficie sin pedir nada. Aprende de ellos.',en:'The koi rise to the surface asking for nothing. Learn from them.',ja:'鯉は何も求めず、水面に集まってきます。学びましょう。'},
 {es:'Una rana salta y el estanque entero lo anota. Nada se pierde.',en:'A frog jumps and the whole pond takes note. Nothing is lost.',ja:'蛙が跳ぶと、池ぜんたいがそれを覚えます。何も失われません。'},
 {es:'El agua quieta no oculta nada. Las hojas del arce se posan y se quedan.',en:'Still water hides nothing. The maple leaves settle and stay.',ja:'静かな水は何も隠しません。楓の葉は降りて、そこにとどまります。'},
 {es:'Mira cómo nadan: sin destino, sin prisa, juntos.',en:'Watch how they swim: no destination, no hurry, together.',ja:'泳ぎを見てください。行き先も急ぎもなく、いっしょに。'}];
const LORD=[{es:'El señor ya no está, y el salón sigue en calma. El poder también se suelta.',en:'The lord is gone, and the hall is still calm. Power, too, is let go.',ja:'殿はもうおらず、広間は静かなまま。権力もまた、手放されるものです。'},
 {es:'Quien se sentaba aquí también dudaba. Nadie manda sobre su propia inquietud a la fuerza.',en:'The one who sat here also had doubts. No one rules over their own unrest by force.',ja:'ここに座った人にも迷いはありました。心のざわめきは、力では治められません。'},
 {es:'No necesitas ganar hoy. Basta con haber llegado.',en:'You do not need to win today. Having arrived is enough.',ja:'今日は勝たなくていい。ここに来ただけで十分です。'},
 {es:'El oro de las paredes no pesa. Lo que pesa es querer más.',en:'The gold on the walls weighs nothing. What weighs is wanting more.',ja:'壁の金は重くありません。重いのは、もっと欲しいと思う心です。'}];
const SOMBRAS=[
 {es:'Este farol aleja el miedo.',en:'This lantern drives away fear.',ja:'この灯は、恐れを遠ざけます。'},
 {es:'Este farol aleja el enojo.',en:'This lantern drives away anger.',ja:'この灯は、怒りを遠ざけます。'},
 {es:'Este farol aleja la envidia.',en:'This lantern drives away envy.',ja:'この灯は、ねたみを遠ざけます。'},
 {es:'Este farol aleja la tristeza que pesa.',en:'This lantern drives away the sorrow that weighs.',ja:'この灯は、重たい悲しみを遠ざけます。'},
 {es:'Este farol aleja la prisa.',en:'This lantern drives away haste.',ja:'この灯は、焦りを遠ざけます。'},
 {es:'Este farol aleja la culpa.',en:'This lantern drives away guilt.',ja:'この灯は、罪悪感を遠ざけます。'},
 {es:'Este farol aleja el rencor.',en:'This lantern drives away resentment.',ja:'この灯は、恨みを遠ざけます。'},
 {es:'Este farol aleja la soledad.',en:'This lantern drives away loneliness.',ja:'この灯は、さびしさを遠ざけます。'}];
const FIN2={es:'Ocho luces rodean la piedra. Lo que pesaba se queda aquí; tú sigues más ligero.',en:'Eight lights circle the stone. What weighed on you stays here; you go on lighter.',ja:'八つの灯が石を囲みました。重かったものはここに残り、あなたは軽くなって進みます。'};
const LINES={
 2:[{es:'Los malos espíritus no soportan la luz tranquila. Tampoco los malos pensamientos.',en:'Ill spirits cannot bear a quiet light. Neither can ill thoughts.',ja:'悪い霊は、静かな灯に耐えられません。悪い考えも同じです。'},
    {es:'Mira la llama sin pedirle nada.',en:'Watch the flame without asking anything of it.',ja:'何も求めずに、炎を見つめましょう。'}],
 5:[{es:'Inhala despacio… y suelta el aire más despacio todavía.',en:'Breathe in slowly… and breathe out more slowly still.',ja:'ゆっくり吸って… さらにゆっくり吐きましょう。'},
    {es:'Deja que el sonido llegue y se vaya, igual que los pensamientos.',en:'Let the sound arrive and leave, just like thoughts do.',ja:'音が来ては去るにまかせましょう。考えごとも同じです。'},
    {es:'Cada campanada se apaga sola. También lo que te preocupa.',en:'Every bell stroke fades on its own. So does what worries you.',ja:'鐘の音はひとりでに消えていきます。心配ごとも同じです。'},
    {es:'Los hombros bajan. La frente se afloja.',en:'Your shoulders drop. Your brow softens.',ja:'肩が下がり、額がゆるみます。'},
    {es:'Escucha el silencio entre dos campanas.',en:'Listen to the silence between two bells.',ja:'鐘と鐘のあいだの静けさを聴きましょう。'},
    {es:'No hace falta llegar a ningún sitio. Ya estás aquí.',en:'There is nowhere you need to get to. You are already here.',ja:'どこにも行かなくていい。もう、ここにいます。'}],
 7:[{es:'Un sorbo. El calor baja despacio.',en:'One sip. The warmth goes down slowly.',ja:'ひと口。温もりがゆっくり降りていきます。'},
    {es:'Lo que hoy te inquietaba cabe en esta taza, y se enfría.',en:'What troubled you today fits in this cup, and it cools.',ja:'今日の気がかりは、この湯のみに収まり、冷めていきます。'},
    {es:'Las malas energías no se pelean: se dejan ir con el vapor.',en:'You do not fight bad energy: you let it leave with the steam.',ja:'悪い気とは戦いません。湯気といっしょに手放します。'},
    {es:'Mira lejos. Nada de eso te pide prisa.',en:'Look far away. None of it asks you to hurry.',ja:'遠くを眺めましょう。何ひとつ、あなたを急がせません。'},
    {es:'Ichi-go ichi-e: este momento no se repite, y por eso basta.',en:'Ichi-go ichi-e: this moment will not come again, and so it is enough.',ja:'一期一会。この時は二度となく、だからこそ十分です。'},
    {es:'La taza se vacía. Tú también puedes vaciarte un poco.',en:'The cup empties. You can empty yourself a little too.',ja:'湯のみが空になります。あなたも少し、空っぽになっていい。'}]};
LINES[8]=[{es:'Inhala mientras la caña se llena… suelta el aire cuando cae.',en:'Breathe in while the cane fills… breathe out when it falls.',ja:'竹筒に水が満ちるあいだ吸って… 落ちるときに吐きましょう。'},
 {es:'El bambú se dobla con el viento y no se quiebra.',en:'Bamboo bends with the wind and does not break.',ja:'竹は風にしなり、折れません。'},
 {es:'Entre caña y caña cabe la luz. Entre un pensamiento y otro, también.',en:'Light fits between one cane and the next. Between one thought and the next, too.',ja:'竹と竹のあいだに光が入ります。考えと考えのあいだにも。'},
 {es:'El golpe de la caña no asusta al bosque: lo ordena.',en:'The knock of the cane does not startle the grove: it sets it in order.',ja:'鹿おどしの音は林を驚かせず、整えます。'},
 {es:'Nada aquí crece con prisa, y todo llega alto.',en:'Nothing here grows in a hurry, and everything grows tall.',ja:'ここでは何も急がず、それでも高く伸びます。'}];
LINES[10]=[{es:'Desde arriba, lo que parecía grande cabe en una mirada.',en:'From up here, what seemed large fits in a single glance.',ja:'上から見れば、大きく思えたものもひと目に収まります。'},
 {es:'Aquí no hay nada que ganar. El señor de este castillo también miraba el río.',en:'There is nothing to win here. The lord of this castle watched the river too.',ja:'ここに勝つべきものはありません。この城の主も、川を眺めていました。'},
 {es:'El orgullo pesa como una armadura. Puedes dejarla en este piso.',en:'Pride weighs like armour. You can leave it on this floor.',ja:'誇りは鎧のように重いもの。この階に置いていけます。'},
 {es:'Cada curva del río fue un momento tuyo. Ya pasaron, y están bien donde están.',en:'Every bend of the river was a moment of yours. They have passed, and they are fine where they are.',ja:'川の曲がりひとつひとつが、あなたの時間でした。もう過ぎて、あるべきところにあります。'},
 {es:'Respira con el viento de la altura.',en:'Breathe with the wind of the heights.',ja:'高みの風といっしょに息をしましょう。'}];
LINES[6]=[{es:'El agua no tiene prisa por llegar. Cae, se detiene en la poza y sigue.',en:'The water is in no hurry to arrive. It falls, rests in the pool, and moves on.',ja:'水は急ぎません。落ちて、滝つぼで休み、また流れていきます。'},
 {es:'Mira el musgo: crece donde nadie lo apura.',en:'Look at the moss: it grows where no one rushes it.',ja:'苔を見てください。誰にも急かされない場所で育ちます。'},
 {es:'Bajar también es avanzar. Cada peldaño te acerca al agua.',en:'Going down is also moving forward. Each step brings you closer to the water.',ja:'降りることも前に進むこと。一段ごとに水が近づきます。'},
 {es:'Bajo el puente el riachuelo lleva la poza hasta el río. Todo termina en el mismo mar.',en:'Under the bridge the creek carries the pool to the river. Everything ends in the same sea.',ja:'橋の下で小川は滝つぼを川へ運びます。すべては同じ海へ。'}];
LINES[0]=[{es:'El agua que ves ya no es la que viste hace un momento.',en:'The water you see is no longer the water you saw a moment ago.',ja:'いま見ている水は、さっきの水ではありません。'},
 {es:'Un puente no retiene nada: solo une dos orillas.',en:'A bridge holds on to nothing: it only joins two banks.',ja:'橋は何も引きとめません。ふたつの岸をつなぐだけです。'},
 {es:'Lo que sueltas río abajo no se pierde; sigue su camino.',en:'What you let go downstream is not lost; it goes its own way.',ja:'下流へ手放したものは失われません。自分の道を行くのです。'},
 {es:'Apóyate en la baranda. La madera está tibia.',en:'Lean on the railing. The wood is warm.',ja:'欄干にもたれましょう。木は温かい。'},
 {es:'De un lado lo que ya pasó, del otro lo que viene. Tú estás en medio, y aquí se está bien.',en:'On one side what has passed, on the other what is coming. You are in the middle, and it is good here.',ja:'片方には過ぎたもの、もう片方にはこれから来るもの。あなたはその真ん中。ここは心地よい。'}];
LINES[3]=[{es:'La espada mejor cuidada es la que se queda en su funda.',en:'The best-kept sword is the one that stays in its sheath.',ja:'いちばん手入れの行き届いた刀は、鞘に収まったままの刀です。'},
 {es:'El guerrero barría su jardín cada mañana. También eso era disciplina.',en:'The warrior swept his garden every morning. That, too, was discipline.',ja:'武士は毎朝、庭を掃きました。それもまた修行でした。'},
 {es:'Los pétalos caen sin resistirse. Por eso el samurái amaba el cerezo.',en:'The petals fall without resisting. That is why the samurai loved the cherry tree.',ja:'花びらは抗わずに散ります。だから侍は桜を愛しました。'},
 {es:'La calma no es falta de fuerza: es fuerza que no necesita mostrarse.',en:'Calm is not a lack of strength: it is strength that has no need to show itself.',ja:'静けさは力の不足ではなく、見せる必要のない力です。'},
 {es:'Siéntate derecho, sin rigidez. Así se sentaba él a escribir.',en:'Sit upright, without stiffness. That is how he sat to write.',ja:'背すじを伸ばし、力まずに座りましょう。彼もそうして筆をとりました。'}];
const TLAB=[{es:'Enrollar el bambú',en:'Wind the bamboo',ja:'竹を巻く'},{es:'Pegar el papel',en:'Glue the paper',ja:'紙を貼る'},{es:'Pintar la palabra',en:'Paint the word',ja:'字を書く'},{es:'Encender la vela',en:'Light the candle',ja:'蝋燭をともす'},{es:'Llevar el farol al muelle',en:'Carry the lantern to the dock',ja:'灯籠を船着き場へ'}];
VACT.muelle={es:'Soltar el farol al río',en:'Let the lantern go',ja:'灯籠を流す'};
const TLN=[null,
 {es:'Una sola tira de bambú, sin cortes, vuelta tras vuelta. El armazón ya está. Ahora el papel: tan fino que deja pasar la luz y no la retiene.',en:'One strip of bamboo, no cuts, turn after turn. The frame is done. Now the paper: so thin it lets light through and holds none of it.',ja:'一本の竹ひごを、切らずに、巻き重ねる。骨組みができた。次は紙。光を通し、とどめない薄さ。'},
 {es:'Elige una palabra: lo que hoy quieres soltar, o agradecer antes de soltar. Puedes cambiarla hasta que el pincel toque el papel.',en:'Choose a word: what you want to let go of today, or thank before letting go. You can change it until the brush touches the paper.',ja:'ひとつ言葉を選びます。今日手放したいもの、または手放す前に感謝したいこと。筆が紙に触れるまでは変えられます。'},
 {es:'Un solo trazo de pincel, sin corregir. Lo escrito queda como quedó. No hace falta que sea perfecto.',en:'One brush stroke, no corrections. What is written stays as it came out. It does not need to be perfect.',ja:'筆はひと息で、直さずに。書いたものは書いたまま。上手でなくていい。'},
 {es:'Una llama pequeña. Mientras la miras es tuya, y ya empieza a dejar de serlo. Llévalo al muelle.',en:'A small flame. While you watch it, it is yours, and already it begins to stop being so. Take it to the dock.',ja:'小さな炎。見ているあいだはあなたのもの。もう、そうでなくなり始めている。船着き場へ。'}];
const TSOL=[{es:'Lo sueltas. No hace falta seguirlo con la vista: el río sabrá qué hacer con él.',en:'You let it go. You do not need to follow it with your eyes: the river will know what to do with it.',ja:'手放しました。目で追わなくていい。川がどうするか知っています。'},
 {es:'Se aleja despacio. Lo que soltaste pesa menos en el agua que en las manos.',en:'It drifts away slowly. What you let go weighs less on the water than in your hands.',ja:'ゆっくり遠ざかる。手放したものは、手の中より水の上のほうが軽い。'},
 {es:'Una luz menos que cargar. Otra cosa que aprender, y otra que soltar cuando llegue su momento.',en:'One less light to carry. Something else to learn, and something else to let go when its time comes.',ja:'背負う灯りがひとつ減った。また学び、また手放す時が来る。'}];
const TLP=[{es:'El maestro afina un aro sin levantar la vista.',en:'The master trues a ring without looking up.',ja:'親方は目を上げずに輪を整える。'},{es:'Cada farol sale distinto porque cada mano es distinta.',en:'Every lantern comes out different because every hand is different.',ja:'灯籠はひとつひとつ違う。手が違うから。'},{es:'Lo que se hace con calma ya empezó a soltarse.',en:'What is made calmly has already begun to be let go.',ja:'静かに作ったものは、もう手放し始めている。'}];
function goView(i){through(()=>{V.vi=i;V.w=null;Object.assign(V,andante());LOOK.yaw=LOOK.pitch=0;const nv=V.d.views[i];if(nv.intro)say(nv.intro,12)})}
function tallerAct(d){const tl=d.tl||(d.tl={s:0,n:0,ki:0}),W=d.wl,ch=()=>PALABRAS[tl.ki].c;if(!W||(V.bell&&V.t-V.bell<1.1))return;V.bell=V.t;
  if(tl.s===0){tl.n+=4;W.set(0,tl.n,ch());try{A.pluck(293.66*Math.pow(1.06,tl.n/4),.05)}catch(e){}if(tl.n>=12){tl.s=1;say(TLN[1],13)}return}
  if(tl.s===1){tl.s=2;W.set(2,12,ch());try{A.bowl(392,.04,0,-2)}catch(e){}say(TLN[2],14);return}
  if(tl.s===2){tl.s=3;W.set(3,12,ch());try{A.bowl(293.66,.06,0,-2);UX.hap(8)}catch(e){}say(TLN[3],12);return}
  if(tl.s===3){tl.s=4;W.set(4,12,ch());try{A.bowl(523.25,.05,0,-2);A.bowl(784,.025,0,-2)}catch(e){}say(TLN[4],13);return}
  if(!busy)goView(2)}
function muelleAct(d){const tl=d.tl;if(V.bell&&V.t-V.bell<2.5)return;V.bell=V.t;
  if(!tl||tl.s<4){say({es:'Aún no traes un farol. En el taller puedes hacer uno, sin prisa.',en:'You carry no lantern yet. In the workshop you can make one, unhurried.',ja:'まだ灯籠がありません。工房でゆっくり作れます。'},9);return}
  const ref=d.views[V.vi].ref,sd=Math.sign(d.views[V.vi].eye[0]),p0=new THREE.Vector3(-sd*3.2,-.3,0),p1=new THREE.Vector3(-sd*3.2,-.3,-1);ref.localToWorld(p0);ref.localToWorld(p1);
  const lg=mkLantern();lg.scale.setScalar(1.25);lg.userData.glow.material.opacity=.7;const ch=PALABRAS[tl.ki].c,tx=kanjiTex(ch,'#ebdcb4','#8d2a23',128,160);
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.32),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));const a=i*Math.PI/2;m.position.set(Math.sin(a)*.178,.31,Math.cos(a)*.178);m.rotation.y=a;lg.add(m)}
  lg.position.copy(p0);scene.add(lg);boats.push({g:lg,t:0,x:p0.x,z:p0.z,dx:p1.x-p0.x,dz:p1.z-p0.z,r:0});
  try{spawnRipple(p0.x,p0.z,.8,3.2,.7);A.plop(0);A.bowl(220,.05,0,-2);UX.hap(10)}catch(e){}
  try{const L=JSON.parse(localStorage.getItem('tomo-soltados')||'[]');L.push(ch);localStorage.setItem('tomo-soltados',JSON.stringify(L.slice(-40)))}catch(e){}
  d.tl={s:0,n:0,ki:tl.ki};d.wl.set(0,0,ch);say(TSOL[(V.sl=(V.sl||0)+1)%TSOL.length],14)}
const sky=[],boats=[];
const BELL={es:'La campana se lleva lejos lo que ya no necesitas cargar.',en:'The bell carries far away what you no longer need to carry.',ja:'鐘の音が、もう背負わなくていいものを遠くへ運びます。'};
/* ---------- interfaz ---------- */
let box=null,bEnter,bAct,bAct2,bView,bUp,bBack,cap,fade,near=null,V=null,wasStill=false,busy=false;
/* de pie, los ojos van a 1,72 m del piso en todas las visitas. Cada vista trae su altura propia; esto es lo que le falta a cada una
   (medido con rayos hacia abajo mientras se camina: dev/tests/altura.js) */
const PIE={0:[.1],2:[.21,.17,.28],3:[.15,.18,.16],5:[.1,.13,0,.14,.13],6:[.1,.1,.1],7:[.3,.26],8:[.07],10:[.12,.19,.16]},pie=()=>{const a=PIE[V.d.kind];return a&&a[V.vi]||0};
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Color();
const C1=new THREE.Color(0xffd9a0);
function init(){
  try{UX.add([['Cuencos y campanas zen','Zen bowls and bells','おりんと鐘の音'],['Caña de agua','Water cane knock','鹿おどしの音'],['Campanillas de viento','Wind chimes','風鈴の音']])}catch(e){}
  const st=document.createElement('style');st.textContent='#visitBox{position:fixed;z-index:58;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;bottom:max(204px,calc(env(safe-area-inset-bottom) + 196px))}#visitBox.in{bottom:max(26px,calc(env(safe-area-inset-bottom) + 18px))}#visitBox button{min-height:44px;padding:8px 18px;border-radius:99px;border:1px solid #a8926a;background:rgba(230,218,191,.92);color:#2a231c;font:600 .88rem system-ui,sans-serif;display:none;cursor:pointer;white-space:nowrap}#visitBox button.soft{background:rgba(230,218,191,.82);border-color:#a8926a}#visitCap{position:fixed;z-index:57;left:50%;transform:translateX(-50%);top:max(74px,calc(env(safe-area-inset-top) + 64px));width:min(86vw,560px);text-align:center;color:#2a231c;font:500 1.06rem/1.5 Georgia,"Hiragino Mincho ProN",serif;background:rgba(230,218,191,.86);border:1px solid rgba(168,146,106,.6);border-radius:16px;padding:10px 16px;opacity:0;transition:opacity 1.4s;pointer-events:none}#visitFade{position:fixed;inset:0;z-index:56;background:#0e1024;opacity:0;transition:opacity .6s;pointer-events:none}body.visiting #abox,body.visiting #joy,body.visiting #stillBtn,body.visiting #lantB,body.visiting #places-row,body.visiting #hint,body.visiting #next,body.visiting #taskBox{display:none!important}';
  document.head.appendChild(st);
  box=document.createElement('div');box.id='visitBox';
  const mk=(f,soft)=>{const b=document.createElement('button');b.type='button';if(soft)b.className='soft';b.onclick=f;box.appendChild(b);return b};
  bEnter=mk(()=>enter(near));bAct=mk(act);bAct2=mk(act2);bView=mk(swap,true);bUp=mk(toCabin,true);bBack=mk(leave,true);
  cap=document.createElement('div');cap.id='visitCap';cap.setAttribute('aria-live','polite');
  fade=document.createElement('div');fade.id='visitFade';
  document.body.append(fade,cap,box);
}
function say(t,hold=11){cap.style.opacity=0;clearTimeout(say.h);say.h=setTimeout(()=>{cap.textContent=T3(t);cap.style.opacity=1},cap.textContent?900:50);if(V)V.next=V.t+hold}
/* fundido a oscuro, cambia algo a mitad y vuelve */
function through(fn){if(busy)return;busy=true;fade.style.opacity=1;setTimeout(()=>{try{fn()}finally{fade.style.opacity=0;setTimeout(()=>{busy=false},500)}},640)}
export function enter(g,ya){if(!g||V||busy)return;const d=g.userData.visit;   /* ya: quien llama ya tiene la pantalla a oscuras */
  (ya?f=>f():through)(()=>{V=Object.assign(andante(),{g,d,vi:0,t:0,next:0,li:0,lit:0,bell:0,w:null});S.visit=true;wasStill=STILL.on;STILL.on=true;LOOK.yaw=LOOK.pitch=0;document.body.classList.add('visiting');box.classList.add('in');
    if(d.lamps)for(const l of d.lamps){l.on=0;l.k=0}
    try{A.zen(d.kind===5||d.kind===10?1:d.kind===7||d.kind===3?3:2)}catch(e){}cap.textContent='';say(INTRO[d.kind],12)})}
/* cuarto sin vista al exterior: {g,v}, o null (cerrado.js) */
const _q={g:null,v:null};export function enCuarto(){const v=V&&V.d.views[V.vi];if(!v||!v.solo&&!(V.d.abre&&deEspaldas(V.d.abre)))return null;_q.g=V.g;_q.v=v;return _q}
/* sala con un solo vano (casa del samurái): mientras el vano no entre en pantalla, lo de afuera está detrás de una pared y cuenta como cuarto cerrado.
   abre: {ref, sala:[x0,x1,z0,z1], vano:[x0,y0,z0,x1,y1,z1]} en el marco de ref; el vano se ensancha para que el giro no lo alcance a medio dibujar */
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_bx=new THREE.Box3(),_ce=new THREE.Vector3();
function deEspaldas(a){cam.updateMatrixWorld();a.ref.updateWorldMatrix(true,false);_ce.copy(cam.position);a.ref.worldToLocal(_ce);const s=a.sala,b=a.vano;if(_ce.x<s[0]||_ce.x>s[1]||_ce.z<s[2]||_ce.z>s[3])return false;
  _bx.min.set(b[0],b[1],b[2]);_bx.max.set(b[3],b[4],b[5]);_bx.applyMatrix4(a.ref.matrixWorld).expandByScalar(.25);return !_fr.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(_bx)}
function leave(){if(!V||busy)return;through(()=>{V=null;RATON.pie=false;S.visit=false;S.indoor=false;STILL.on=wasStill;LOOK.yaw=LOOK.pitch=0;document.body.classList.remove('visiting');box.classList.remove('in');cap.style.opacity=0;cap.textContent='';try{A.zen(0)}catch(e){}})}
/* subir a la cabaña de la colina: fundido y, al volver a la cabaña, ella recibe la práctica de hoy */
function toCabin(){if(!V||busy||V.d.kind!==5||!camino())return;busy=true;avisarSubida();saleHacia('../cabana3d/')}
function swap(){if(!V||busy||V.d.views.length<2)return;through(()=>{V.vi=(V.vi+1)%V.d.views.length;V.w=null;Object.assign(V,andante());LOOK.yaw=LOOK.pitch=0;const nv=V.d.views[V.vi];if(nv.intro)say(nv.intro,12)})}
function act2(){if(V&&V.d.views[V.vi].act==='taller'){const tl=V.d.tl;if(tl&&tl.s===2&&!(V.bell&&V.t-V.bell<.6)){V.bell=V.t;tl.ki=(tl.ki+1)%PALABRAS.length;const w=PALABRAS[tl.ki];V.d.wl.set(2,12,w.c);try{A.pluck(523.25,.04)}catch(e){}say({es:w.c+' · '+w.es,en:w.c+' · '+w.en,ja:w.c+' · '+w.ja},8)}return}
  if(!V||!V.d.furin||(V.f2&&V.t-V.f2<2))return;V.f2=V.t;for(const f of V.d.furin)f.userData.hit=P.t+Math.random()*.5;
  try{A.cap('Campanillas de viento');const t=A.ctx.currentTime;[1568,1760,2093,2349,1976].forEach((f,i)=>{A.bell(f,t+.05+i*.16+Math.random()*.1,.035,false,(i-2)*1.2,-2);if(i%2)A.bell(f*1.5,t+.9+i*.2,.02,false,(i-2)*1.2,-2)});UX.hap(8)}catch(e){}say(FURIN_L,11)}
function act(){if(!V)return;V.idle=Math.max(V.idle||0,99);   /* lo que se hace sentado se hace sentado */
  const d=V.d,va=d.views[V.vi].act;
  if(va==='taller'){tallerAct(d);return}
  if(va==='muelle'){muelleAct(d);return}
  if(va==='rake'){if(V.bell&&V.t-V.bell<2.5)return;V.bell=V.t;const G=d.garden;G.n=G.n%6+1;through(()=>{G.sand.material.map=paintTex('sand',G.n);G.sand.material.needsUpdate=true});try{A.bowl(174.61,.05,0,-2)}catch(e){}say(RAKE[(V.ri=(V.ri||0)+1)%RAKE.length],13);return}
  if(va==='incense'){if(V.bell&&V.t-V.bell<3)return;V.bell=V.t;if(d.kind===5)sumaPractica('med');V.sip=V.t;try{A.bowl(130.81,.07,0,-2);A.bowl(196,.03,0,-2)}catch(e){}say(INCENSE[(V.ii=(V.ii||0)+1)%INCENSE.length],13);return}
  if(va==='bowl'){if(V.bell&&V.t-V.bell<4)return;V.bell=V.t;if(d.kind===5)sumaPractica('med');try{A.bowl(220,.08,0,-2);A.bowl(329.63,.035,0,-2)}catch(e){}say(PAGODA_L[(V.pi=(V.pi||0)+1)%PAGODA_L.length],13);return}
  if(va==='arrow'){if(V.bell&&V.t-V.bell<2.6)return;V.bell=V.t;if(d.kind===5)sumaPractica('dojo');const hit=d.shoot?d.shoot():0;try{A.bowl(98,.03,0,-2);setTimeout(()=>{try{A.bowl(hit?73.4:65.4,.07,0,-2)}catch(e){}},880)}catch(e){}say(ARCHER[(V.ai=(V.ai||0)+1)%ARCHER.length],13);return}
  if(va==='pebble'||va==='feet'){if(V.bell&&V.t-V.bell<2)return;V.bell=V.t;const v=d.views[V.vi],t=v.tgt,p=new THREE.Vector3(t[0]+(Math.random()-.5)*1.2,t[1],t[2]+(Math.random()-.5)*1.2);v.ref.localToWorld(p);
    try{splash(p.x,p.y,p.z,va==='feet'?7:4);A.plop(0)}catch(e){}if(va==='feet'){V.sip=V.t;say(FEET[(V.fi=(V.fi||0)+1)%FEET.length],12)}else say(LINES[6][(V.pi6=(V.pi6||0)+1)%LINES[6].length],12);return}
  if(va==='koi'){if(V.bell&&V.t-V.bell<4)return;V.bell=V.t;if(d.feed)d.feed();if(d.feedPt){const p=new THREE.Vector3(...d.feedPt);d.views[V.vi].ref.localToWorld(p);try{splash(p.x,p.y,p.z,5);A.plop(0)}catch(e){}}say(KOI[(V.ki=(V.ki||0)+1)%KOI.length],13);return}
  if(va==='lord'){if(V.bell&&V.t-V.bell<3)return;V.bell=V.t;V.sip=V.t;try{A.bowl(146.83,.08,0,-2)}catch(e){}say(LORD[(V.lo=(V.lo||0)+1)%LORD.length],13);return}
  if(d.kind===2){if(V.lit>=d.lamps.length)return;d.lamps[V.lit].on=1;say(SOMBRAS[V.lit%SOMBRAS.length],9);V.lit++;try{A.bowl([293.66,329.63,392,440,523.25,587.33,659.25,783.99][V.lit-1],.07,0,-2);UX.hap(10)}catch(e){}
    if(V.lit>=d.lamps.length)setTimeout(()=>{if(V&&V.d===d)say(FIN2,16)},9500)}
  else if(d.kind===5){if(V.bell&&V.t-V.bell<3.2)return;V.bell=V.t;try{A.gong()}catch(e){}say(BELL,10)}
  else if(d.kind===0){if((V.bell&&V.t-V.bell<2.5)||boats.length>5)return;V.bell=V.t;const ref=d.views[0].ref,lx=V.w?Math.max(-12,Math.min(12,V.w[0])):0,p0=new THREE.Vector3(lx,.06,-6.5),p1=new THREE.Vector3(lx,.06,-7.5);ref.localToWorld(p0);ref.localToWorld(p1);
    const b=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xfbf6ea}),hl=new THREE.Mesh(new THREE.ConeGeometry(.2,.6,4),m),sl=new THREE.Mesh(new THREE.ConeGeometry(.1,.22,3),m);hl.rotation.x=Math.PI/2;hl.scale.set(1,1,.45);sl.position.y=.14;b.add(hl,sl);b.position.copy(p0);b.rotation.y=Math.atan2(p1.x-p0.x,p1.z-p0.z);scene.add(b);
    boats.push({g:b,t:0,x:p0.x,z:p0.z,dx:p1.x-p0.x,dz:p1.z-p0.z,r:0});try{spawnRipple(p0.x,p0.z,.7,3,.7);A.plop(0);UX.hap(8)}catch(e){}say(BARCO,11)}
  else if(d.kind===3){if(V.bell&&V.t-V.bell<3)return;V.bell=V.t;V.sip=V.t;try{A.bowl(196,.07,0,-2)}catch(e){}V.bi=V.bi||0;say(BUSHIDO[V.bi++%BUSHIDO.length],13)}
  else if(d.kind===8&&ctx8()&&ctx8().a==='suzu'){if(V.st&&V.t-V.st<1.6)return;V.st=V.t;try{A.suzu()}catch(e){}say(SUZU_L,12)}
  else if(d.kind===8&&ctx8()){if(V.kt&&V.t-V.kt<5)return;V.kt=V.t;try{A.kane()}catch(e){}say(KANE_L,13)}
  else if(d.kind===8){if(V.bell&&V.t-V.bell<5)return;V.bell=V.t;try{const t=A.ctx.currentTime+.05,b=[293.66,349.23,440,466.16][(Math.random()*4)|0];A.cap('Flauta shakuhachi');A.flute(b,t,2.2,.05,0,-2);A.flute(b*1.335,t+2.3,1.6,.045,0,-2);A.flute(b*1.189,t+4,3,.05,0,-2)}catch(e){}say(FLAUTA,12)}
  else if(d.kind===10){if((V.bell&&V.t-V.bell<2.5)||sky.length>7)return;V.bell=V.t;const g=mkLantern();if(g.userData.refl)g.userData.refl.visible=false;g.scale.setScalar(1.5);
    const yw=-cam.rotation.y;g.position.set(cam.position.x+Math.sin(yw)*3.2,cam.position.y-.9,cam.position.z-Math.cos(yw)*3.2);scene.add(g);sky.push({g,t:0,x:g.position.x,y:g.position.y,z:g.position.z,ph:Math.random()*6,dx:Math.sin(yw),dz:-Math.cos(yw)});
    try{A.bowl(440,.06,0,-2);UX.hap(10)}catch(e){}say(LUZ,11)}
  else{try{A.pluck(349.23,.06);A.bowl(392,.035,0,-1)}catch(e){}V.sip=V.t;say(LINES[7][V.li++%LINES[7].length],12)}}
/* ---------- caminar: dónde se puede pisar y a qué suena ---------- */
/* límite (círculo r, rectángulos o sendero de ancho pw) y obstáculos redondos (holes) y rectangulares (boxes), en el marco del lugar */
function limita(w,x,z){for(let it=0;it<2;it++){
  if(w.r){const r=Math.hypot(x,z);if(r>w.r){x*=w.r/r;z*=w.r/r}}
  if(w.rects){let bd=1e9,bx=x,bz=z;for(const r of w.rects){const cx=Math.max(r[0],Math.min(r[1],x)),cz=Math.max(r[2],Math.min(r[3],z)),dd=Math.hypot(x-cx,z-cz);if(dd<bd){bd=dd;bx=cx;bz=cz}}x=bx;z=bz}
  if(w.rect){x=Math.max(w.rect[0],Math.min(w.rect[1],x));z=Math.max(w.rect[2],Math.min(w.rect[3],z))}
  if(w.boxes)for(const [x0,x1,z0,z1] of w.boxes)if(x>x0&&x<x1&&z>z0&&z<z1){const d=[x-x0,x1-x,z-z0,z1-z],m=Math.min(...d);if(m===d[0])x=x0;else if(m===d[1])x=x1;else if(m===d[2])z=z0;else z=z1}
  if(w.path){const e=w.end;if(!(e&&Math.hypot(x-e[0],z-e[1])<=e[2])){let bd=1e9,bx=x,bz=z;for(let i=1;i<w.path.length;i++){const a=w.path[i-1],b=w.path[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),qx=a[0]+dx*t,qz=a[1]+dz*t,dd=Math.hypot(x-qx,z-qz);if(dd<bd){bd=dd;bx=qx;bz=qz}}
    if(bd>w.pw){x=bx+(x-bx)/bd*w.pw;z=bz+(z-bz)/bd*w.pw}}}
  for(const [hx,hz,hr] of w.holes||[]){const ex=x-hx,ez=z-hz,r=Math.hypot(ex,ez)||1e-3;if(r<hr){x=hx+ex/r*hr;z=hz+ez/r*hr}}}
  return[x,z]}
/* 0 hierba, 1 piedra, 2 madera, 3 tatami: por vista; los lugares con suelos mezclados lo deciden según dónde pisas (walk.tipo) */
const SUELO={0:[2],2:[1,2,2],3:[0,3,2],5:[1,3,2,2,1],6:[2,2,2],7:[3,2],8:[0],10:[2,2,3]};
const tipoPiso=(V,x,z)=>{const t=V.d.views[V.vi].walk.tipo;return t?t(x,z):(SUELO[V.d.kind]||[1])[V.vi]||0};
const LOOK_Y=()=>Math.max(-1.9,Math.min(1.9,LOOK.yaw));
/* ---------- por fotograma ---------- */
const sm01=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function visitStep(dt){
  if(!box){if(typeof document==='undefined')return;init()}
  const ps=P.dist||-P.pz;near=null;
  if(S.started&&!V&&!S.walk&&!S.cine&&!S.X.photo&&vueltas()>=1)for(const [k,g] of lmMade){if(g.userData.visit&&!g.userData.job&&Math.abs(lmPos(k)-ps)<(g.userData.visit.range||46)){near=g;break}}
  bEnter.style.display=near&&!busy?'block':'none';if(near)bEnter.textContent=T3(ENTER[near.userData.visit.kind]);
  const on=!!V;bBack.style.display=on?'block':'none';bAct.style.display=on&&!(V.d.kind===2&&V.lit>=V.d.lamps.length&&!V.d.views[V.vi].act)?'block':'none';bView.style.display=on&&V.d.views.length>1?'block':'none';bUp.style.display=on&&V.d.kind===5&&camino()?'block':'none';bAct2.style.display=on&&V.d.furin&&(V.d.act2||V.d.kind===3||V.d.kind===7)&&!V.d.views[V.vi].indoor||on&&V.d.views[V.vi].act==='taller'&&V.d.tl&&V.d.tl.s===2?'block':'none';
  /* faroles, campana y vapor siguen animándose aunque ya no estés dentro (se apagan solos al salir) */
  for(const [,g] of lmMade){const d=g.userData.visit;if(!d)continue;const here=V&&V.d===d;
    if(d.wl){d.wl.ref.visible=!!(here&&d.views[V.vi].act==='taller');if(d.wl.tick)d.wl.tick(P.t)}
    if(d.lamps)for(const l of d.lamps){const tg=here?l.on:0;if(Math.abs(tg-l.k)>.002||l.k>0){l.k+=(tg-l.k)*Math.min(1,dt*1.6);const q=l.k*(.96+.04*Math.sin(P.t*2.1+l.d*3)*Math.sin(P.t*.83+l.d));l.b.material.emissive.copy(C1).multiplyScalar(q);l.b.material.color.setScalar(1-.55*l.k);l.s.material.opacity=q*.5;l.c.visible=q>.004;l.c.material.opacity=q*(.16+.34*env.night)}}
    if(d.stone){let n=0;for(const l of d.lamps)n+=l.k;d.stone.material.emissive.setRGB(.085*n/8,.055*n/8,.025*n/8)}
    if(d.steam)for(const s of d.steam){const u=(P.t*.22+s.userData.ph)%1;s.position.y=s.userData.y0+u*.5;s.material.opacity=here?.3*Math.sin(u*Math.PI):0;s.scale.setScalar((d.kind===5?.3:.14)+u*(d.kind===5?.5:.2))}
    if(d.shishi&&d.shishi.tick(P.t)&&here)try{A.tock()}catch(e){}   /* la caña de agua golpea la piedra */
    if(d.furin)for(const f of d.furin){const e=P.t-(f.userData.hit||-99),a=(e>0&&e<9?Math.exp(-e*.5)*.5:0)+.05;f.rotation.z=Math.sin(P.t*3.1+f.userData.ph)*a;f.rotation.x=Math.sin(P.t*2.3+(f.userData.ph||0)*2)*a*.7}
    if(d.suzu){const e=here&&V.st?V.t-V.st:99,a=e<5?Math.exp(-e*1.3)*Math.sin(e*9):0;d.suzu.rotation.x=a*.35}
    if(d.kane){const e=here&&V.kt?V.t-V.kt:99,a=e<14?Math.exp(-e*.3)*Math.sin(e*2.4):0;d.kane.rotation.z=a*.05;d.klog.position.z=1.9-(e<.6?Math.sin(e/.6*Math.PI)*.4:0)}
    if(d.mist){const nk=Math.min(1,env.night*1.3);for(const m of d.mist){const u=m.userData.mist,tg=nk*u.k*.5;if(tg<.004&&m.material.opacity<.004){m.visible=false;continue}m.visible=true;m.material.opacity+=(tg-m.material.opacity)*Math.min(1,dt*.8);m.position.set(u.x0+Math.sin(P.t*.04+u.ph)*3,u.y0+Math.sin(P.t*.07+u.ph)*.35,u.z0+Math.cos(P.t*.05+u.ph)*2)}}
    if(d.water){if(here){const w=new THREE.Vector3(d.water[0],d.water[1],d.water[2]);g.localToWorld(w);const rx=w.x-cam.position.x,rz=w.z-cam.position.z,yw=-cam.rotation.y,dd=Math.hypot(rx,rz);try{A.brook(true,dd,(rx*Math.cos(yw)+rz*Math.sin(yw))/Math.max(dd,1))}catch(e){}d.bo=1}else if(d.bo){d.bo=0;try{A.brook(false)}catch(e){}}}
    if(d.bell){const e=here?V.t-V.bell:99,a=e<12&&here&&V.bell>0?Math.exp(-e*.35)*Math.sin(e*2.6):0;d.bell.rotation.x=a*.07;d.log.position.z=2.6-(e<.5&&here&&V.bell>0?Math.sin(e*6.283)*.9:0)}}
  /* luces soltadas desde la torre: suben despacio, se alejan y se apagan */
  for(let i=sky.length-1;i>=0;i--){const q=sky[i];q.t+=dt;const t=q.t;q.g.position.set(q.x+q.dx*t*.9+Math.sin(t*.45+q.ph)*.8,q.y+t*(.7+t*.06),q.z+q.dz*t*.9+Math.cos(t*.37+q.ph)*.6);
    const o=Math.min(1,t/.9)*Math.min(1,(24-t)/5);if(q.g.userData.glow)q.g.userData.glow.material.opacity=.75*Math.max(0,o);
    if(t>=24){scene.remove(q.g);q.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});sky.splice(i,1)}}
  /* barquitos de papel: se van río abajo dejando ondas */
  for(let i=boats.length-1;i>=0;i--){const q=boats[i];q.t+=dt;const t=q.t;q.g.position.set(q.x+q.dx*t*.75+Math.sin(t*.5)*.3,.06+Math.sin(t*2.1)*.015,q.z+q.dz*t*.75);q.g.rotation.z=Math.sin(t*1.7)*.06;
    if(t>q.r){q.r=t+1.6;try{spawnRipple(q.g.position.x,q.g.position.z,.45,2.6,.5)}catch(e){}}
    if(t>44)q.g.scale.setScalar(Math.max(.01,(50-t)/6));if(t>=50){scene.remove(q.g);q.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});q.g.children[0].material.dispose();boats.splice(i,1)}}
  if(!V)return;
  if(!V.g.parent){try{A.brook(false)}catch(e){}V=null;RATON.pie=false;S.visit=false;S.indoor=false;STILL.on=wasStill;document.body.classList.remove('visiting');box.classList.remove('in');cap.style.opacity=0;return}
  V.t+=dt;STILL.t=0;{const cv=V.d.views[V.vi];bAct.textContent=T3(cv.act==='taller'?TLAB[(V.d.tl||{s:0}).s]:cv.act?VACT[cv.act]:(ctx8()?ACT8[ctx8().a]:ACT[V.d.kind]));bAct2.textContent=cv.act==='taller'?T3({es:'Cambiar la palabra · ',en:'Change the word · ',ja:'言葉を変える · '})+PALABRAS[(V.d.tl||{ki:0}).ki].c:T3(FURIN);bBack.textContent=T3(BACK);bUp.textContent=T3(UPCAB);if(V.d.views.length>1)bView.textContent=T3(cv.label||(V.d.kind===3&&V.d.views.length===3?[VIEW_GARDEN,VIEW[0],VIEW_BACK][V.vi]:VIEW[V.vi])||VIEW[0])}
  /* frases sin prisa: llegan solas cada cierto tiempo */
  if(V.t>V.next){const va=V.d.views[V.vi].act,L=va==='rake'?RAKE:va==='lord'?LORD:va==='incense'?INCENSE:va==='bowl'?PAGODA_L:va==='arrow'?ARCHER:va==='koi'?KOI:va==='feet'?LINES[6]:(va==='taller'||va==='muelle')?TLP:LINES[V.d.kind];say(L[V.li++%L.length],V.d.kind===2?14:13)}
  /* cámara sentada: respira apenas, y se puede mirar alrededor */
  const v=V.d.views[V.vi];v.ref.updateWorldMatrix(true,false);_a.fromArray(v.eye);_b.fromArray(v.look);v.ref.localToWorld(_a);v.ref.localToWorld(_b);
  const dx=_b.x-_a.x,dy=_b.y-_a.y,dz=_b.z-_a.z,yaw=Math.atan2(dx,-dz),pit=Math.atan2(dy,Math.hypot(dx,dz)),cm=(window.UX&&UX.calm&&UX.calm())?.3:1;
  const ly=Math.max(-1.9,Math.min(1.9,LOOK.yaw)),sipK=V.sip!=null?Math.max(0,1-Math.abs((V.t-V.sip)-.9)/.9):0;
  S.indoor=!!v.indoor;RATON.pie=!!v.walk;
  if(v.walk){
    /* se puede caminar: empuja hacia adelante para andar hacia donde miras; el joystick o deslizar gira. Tras un rato quieto, donde hay asiento, te sientas; para andar primero te levantas.
       Todo en coordenadas locales del lugar: límite (círculo r o rectángulo), y obstáculos redondos (holes) y rectangulares (boxes) */
    const w=v.walk;if(!V.w){V.w=[v.eye[0],v.eye[2]];V.up=1;V.idle=0}   /* se llega caminando, de pie */
    const hold=P.hold||P.key.up||RATON.rema,f=hold?(P.key.up||RATON.rema?1:Math.max(.35,IN.ade)):0,giro=IN.steer+IN.pad+(P.key.r?1:0)-(P.key.l?1:0),raton=RATON.on&&RATON.vivo;
    gira(V,dt,giro);if(raton){V.hd+=RATON.giro*dt;V.hd-=ly*Math.min(1,V.vel)*.6*dt}   /* con el ratón: al borde gira el cuerpo, y al andar se toma el rumbo de la mirada */
    else if(f&&V.vel>.2){const q=ly*(1-Math.exp(-dt*1.6))*Math.min(1,V.vel);V.hd-=q;LOOK.yaw-=q}   /* al tacto: si miras a un lado y caminas, el cuerpo se va volviendo hacia allí sin que la vista se mueva */
    /* marco del lugar → rumbo local (el sendero y el suelo están en coordenadas del lugar) */
    _b.set(V.w[0],0,V.w[1]);v.ref.localToWorld(_b);const wx=_b.x,wz=_b.z,loc=(a,d)=>{_b.set(wx+Math.sin(a)*d,0,wz-Math.cos(a)*d);v.ref.worldToLocal(_b);return[_b.x,_b.z]},
      piso=(x,z)=>{if(!w.ground)return w.yf?w.yf(x,z):v.eye[1];_b.set(x,0,z);v.ref.localToWorld(_b);return H(_b.x,-_b.z)+w.ground};
    const guia=w.path||w.guia;if(guia&&Math.abs(giro)<.12){const m=loc(yaw+V.hd,1);acompana(V,dt,curva(guia,V.w[0],V.w[1],Math.atan2(m[0]-V.w[0],-(m[1]-V.w[1])),V.vel)*(raton?.5:1))}else acompana(V,dt,0);
    /* pendiente: solo cuenta el suelo que de verdad se puede pisar delante */
    const hy=yaw+V.hd,y0=piso(V.w[0],V.w[1]),dl=limita(w,...loc(hy,.9)),ds=Math.hypot(dl[0]-V.w[0],dl[1]-V.w[1]),pe=ds>.35?Math.max(-.6,Math.min(.6,(piso(...dl)-y0)/ds)):0;
    marcha(V,dt,f*sm01((V.up-.55)/.4),v.indoor||S.indoor?1.3:w.up?1.35:1.85,pe);
    const [x,z]=limita(w,...loc(hy,V.vel*dt)),mov=Math.hypot(x-V.w[0],z-V.w[1]),real=dt>0?mov/dt:0;V.an=(V.an||0)+(real-(V.an||0))*Math.min(1,dt*6);
    if(w.indoorAt)S.indoor=w.indoorAt(x,z);
    V.w[0]=x;V.w[1]=z;V.idle=f||V.vel>.12?0:V.idle+dt;
    if(w.up)V.up+=((V.idle<14?1:0)-V.up)*Math.min(1,dt*(V.idle<14?4.5:1.6));
    sube(V,dt,piso(x,z),pe);pisa(V,mov,pe,()=>tipoPiso(V,x,z));const {by,la,rz}=vaiven(V,V.t,cm,V.an);
    _b.set(x,w.ground?0:V.ya,z);v.ref.localToWorld(_b);if(w.ground)_b.y=V.ya;_b.y+=((w.up||0)+pie())*V.up;
    cam.position.set(_b.x+Math.cos(hy)*la,_b.y+by,_b.z+Math.sin(hy)*la);
    cam.rotation.set(pit*(w.up?1-.6*V.up:.6)+V.pit+LOOK.pitch*.8-sipK*.14*(1-V.up*.3),-hy+LOOK_Y(),rz,'YXZ');
  }else{
  cam.position.set(_a.x,_a.y+pie()+Math.sin(V.t*.8)*.012*cm,_a.z);
  cam.rotation.set(pit+LOOK.pitch*.8-sipK*.12,-yaw+ly,0,'YXZ');}
  if(Math.abs(cam.fov-66)>.05&&innerWidth/innerHeight>=1){cam.fov=66;cam.updateProjectionMatrix()}
}
try{window.__visit={enter:()=>enter(near),leave,act,swap,get v(){return V},get near(){return near}}}catch(e){}
