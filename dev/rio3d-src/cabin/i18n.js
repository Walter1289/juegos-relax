/* i18n.js — diccionario es/en/ja de la cabaña: el texto fuente está en español y se traduce al vuelo con UX.add / UX.rx */
const NM=[['Piso','Floor','床'],['Escalera','Stairs','階段'],['Barandal laqueado','Lacquered railing','漆の手すり'],['Tejado','Tiled roof','瓦屋根'],['Lucernario','Skylight','天窓'],['Shoji','Shoji screen','障子'],['Librero','Bookshelf','本棚'],['Futón','Futon','布団'],['Farol de papel','Paper lantern','紙の行灯'],['Farolillos','Paper lanterns','提灯'],['Pergamino','Hanging scroll','掛け軸'],['Bonsáis','Bonsai','盆栽'],['Nichos de piedra','Stone niches','石のくぼみ']];
const RW=[['Escobilla de arroz','Rice-straw scrubber','たわし'],['Limpias con una escobilla más ancha','You clean with a wider scrubber','幅広のたわしで掃除できます'],
 ['Cesto de herramientas','Tool basket','道具かご'],['Al limpiar recoges algo más de madera','You gather a little more wood when cleaning','掃除で少し多く木材が集まります'],
 ['Farol de mano','Hand lantern','手持ちランタン'],['Ilumina el área mientras limpias','Lights up the area while you clean','掃除中に周りを照らします'],
 ['Cadena de lluvia','Rain chain','鎖樋'],['Suena lluvia suave sobre el techo','Soft rain plays on the roof','屋根にやさしい雨音が響きます'],
 ['Brasero de carbón','Charcoal brazier','火鉢'],['Calor guardado para la noche','Warmth stored for the night','夜のために蓄えたぬくもり'],
 ['Papel washi','Washi paper','和紙'],['Entra la luz del atardecer','Sunset light comes in','夕暮れの光が差し込みます'],
 ['Rollo de poemas','Poem scroll','和歌の巻物'],['Versos para las noches','Verses for the evenings','夜のための歌'],
 ['Manta tejida','Woven blanket','手編みのブランケット'],['Para las noches frías','For cold nights','寒い夜のために'],
 ['Mecha de aceite','Oil wick','油の灯芯'],['Una luz amplia sobre la cama','A broad light over the bed','ベッドを広く照らす光'],
 ['Farolillos de colores','Colored lanterns','色とりどりの提灯'],['Las luces se vuelven de colores','The lights turn colorful','ライトが色とりどりになります'],
 ['Pincel de tinta sumi-e','Sumi-e ink brush','墨絵の筆'],['Un recuerdo de la montaña','A memory of the mountain','山の思い出'],
 ['Esquejes de hortensia','Hydrangea cuttings','あじさいの挿し木'],['Huele a lluvia y a tierra','Smells of rain and earth','雨と土の香りがします'],
 ['Luciérnagas en farolillo','Fireflies in a lantern','灯りの中のホタル'],['Más luciérnagas afuera','More fireflies outside','外にもっとホタルが飛びます']];
const ZN=[['el piso','the floor','床'],['la terraza y la escalera','the terrace and the stairs','テラスと階段'],['el interior','the interior','室内'],['el techo y los nichos','the roof and the niches','屋根と壁のくぼみ']];
UX.add(NM);UX.add(RW);UX.add(ZN);
UX.add([
 ['Cabaña 3D','Cabin 3D','キャビン 3D'],['prototipo','prototype','プロトタイプ'],['Cabaña 3D · prototipo','Cabin 3D · prototype','キャビン 3D · プロトタイプ'],
 ['Una cabaña de madera y piedra en lo alto de un acantilado, de noche. Límpiala y repárala poco a poco, sin prisa.','A cabin of wood and stone high on a cliff, at night. Clean and repair it little by little, with no rush.','崖の上にたたずむ、木と石の小さな小屋。夜の静けさの中、急がず少しずつ掃除して直していきましょう。'],
 ['Arrastra sobre la suciedad para fregarla y ganar tablas.','Drag over the grime to scrub it and earn planks.','汚れの上をなぞってこすり、板を集めましょう。'],
 ['Toca un objeto limpio (o su botón de abajo) para repararlo.','Tap a clean object (or its button below) to repair it.','きれいになったものをタップ（または下のボタン）で修理します。'],
 ['Arrastra el fondo para girar; pellizca o usa la rueda para acercar.','Drag the background to rotate; pinch or use the wheel to zoom.','背景をドラッグで回転、ピンチやホイールでズームします。'],
 ['Mejor con auriculares. Tu avance se guarda en este dispositivo.','Best with headphones. Your progress is saved on this device.','ヘッドホン推奨。進み具合はこの端末に保存されます。'],
 ['Entrar a la cabaña','Enter the cabin','小屋に入る'],['← Menú','← Menu','← メニュー'],
 ['Arrastra sobre la suciedad para limpiar · arrastra el fondo para girar · pellizca para acercar','Drag over the grime to clean · drag the background to rotate · pinch to zoom','汚れをなぞって掃除 · 背景をドラッグで回転 · ピンチでズーム'],
 ['Inhala','Inhale','吸って'],['Gracias por respirar','Thank you for breathing','呼吸してくれてありがとう'],['Sostén','Hold','止めて'],['Exhala','Exhale','吐いて'],
 ['Acercar','Zoom in','ズームイン'],['Alejar','Zoom out','ズームアウト'],['Centrar vista','Center view','視点を戻す'],
 ['Esencial','Essential','必須'],['Funcional','Functional','機能'],['Decoración','Decoration','飾り'],['Colección','Collection','コレクション'],
 ['Vacía. Cada reparación te da un objeto.','Empty. Every repair gives you an item.','空っぽ。修理するたびにアイテムがもらえます。'],
 ['Reparado','Repaired','修理済み'],
 ['La cabaña vuelve a respirar. Gracias por cuidarla.','The cabin breathes again. Thank you for caring for it.','小屋がふたたび息をしています。大切にしてくれてありがとう。'],
 ['Limpia más esa zona antes de repararla','Clean that area more before repairing it','修理する前に、もう少しその場所を掃除しましょう'],
 ['Ronronea…','Purring…','ゴロゴロ…'],['Cabaña reiniciada','Cabin reset','小屋をリセットしました'],
 ['Llevas un buen rato aquí: respira hondo y estira un poco los hombros.','You have been here a while: take a deep breath and stretch your shoulders a little.','しばらく遊んでいますね。深呼吸して、肩を軽く伸ばしましょう。'],
 ['¿Reiniciar la cabaña desde cero?','Restart the cabin from scratch?','小屋を最初からやり直しますか？'],
 ['Los farolillos suben al cielo','Lanterns drift up into the sky','ランタンが夜空へ昇っていきます'],
 // subtítulos de ambiente propios de la cabaña
 ['Cascada a lo lejos','Distant waterfall','遠くの滝'],['Tablillas de madera a lo lejos','Wooden clappers far away','遠くの拍子木'],['Campanilla de viento','Wind chime','風鈴'],['Perro a lo lejos','Distant dog','遠くの犬'],['Búho a lo lejos','Distant owl','遠くのフクロウ'],['Crepitar del fuego','Crackling fire','薪のはぜる音'],
 ['Campanita','Little bell','小さな鈴'],['Grillos','Crickets','コオロギ'],['Koto','Koto','琴'],['Flauta shakuhachi','Shakuhachi flute','尺八'],['Lluvia en el techo','Rain on the roof','屋根の雨音'],['Nieve sobre el tejado','Snow on the roof','屋根に降る雪'],['Croar de ranas','Frogs croaking','カエルの鳴き声'],['Murmullo de agua','Water murmur','水のせせらぎ'],['Maullido suave','Soft meow','やさしい鳴き声'],
]);
const lcn=(x,i)=>{const r=LCN.get(x);return r?r[i]:x};
const LCN=new Map(NM.concat(ZN).map(r=>[r[0].toLowerCase(),[r[0],r[1].toLowerCase(),r[2]]]));
const lst=(m,i)=>m.split(', ').map(x=>lcn(x,i)).join(i===1?', ':'、');
UX.rx([
 [/^Tablas: (\d+)$/,(m,i)=>i===1?'Planks: '+m[1]:'板: '+m[1]],
 [/^Necesita: (.+)$/,(m,i)=>(i===1?'Needs: ':'必要: ')+lst(m[1],i)],
 [/^Limpia la zona · (\d+)%$/,(m,i)=>(i===1?'Clean the area · ':'エリアを掃除 · ')+m[1]+'%'],
 [/^Faltan (\d+) tablas$/,(m,i)=>i===1?m[1]+' more planks needed':'あと板'+m[1]+'枚'],
 [/^Listo · (\d+) tablas$/,(m,i)=>i===1?'Ready · '+m[1]+' planks':'準備OK · 板'+m[1]+'枚'],
 [/^Aún falta madera \((\d+) tablas\)\. Sigue limpiando, sin prisa\.$/,(m,i)=>i===1?'A little more wood is needed ('+m[1]+' planks). Keep cleaning, no rush.':'木材がもう少し必要です（板'+m[1]+'枚）。急がず、掃除を続けましょう。'],
 [/^Primero repara: (.+)$/,(m,i)=>(i===1?'Repair first: ':'先に修理: ')+lst(m[1],i)],
 [/^(.+) reparado, con una veta de oro: la reparación se honra, no se esconde\. Ganaste: (.+)$/,(m,i,tr)=>i===1?tr(m[1])+' repaired, with a vein of gold: mending is honored, not hidden. You got: '+tr(m[2]):tr(m[1])+'を修理しました。金の継ぎ目が、直した跡を誇りにします。獲得: '+tr(m[2])],
 [/^(.+) reparado\. Ganaste: (.+)$/,(m,i,tr)=>i===1?tr(m[1])+' repaired. You got: '+tr(m[2]):tr(m[1])+'を修理しました。獲得: '+tr(m[2])],
 [/^(.+) ya está reparado$/,(m,i,tr)=>i===1?tr(m[1])+' is already repaired':tr(m[1])+'はもう修理済みです'],
 [/^Siguiente: (repara|limpia) (.+?)( \(toca su botón\))?$/,(m,i)=>{const rp=m[1]==='repara',n=lcn(m[2],i);
   return i===1?'Next: '+(rp?'repair':'clean')+' the '+n+(m[3]?' (tap its button)':''):'次: '+n+'を'+(rp?'修理':'掃除')+(m[3]?'（ボタンをタップ）':'')}],
 [/^Mientras no estabas, la humedad volvió a ensuciar (.+)$/,(m,i)=>{const z=lcn(m[1],i);return i===1?'While you were away, damp dirtied '+z+' again.':'留守のあいだに湿気で、'+z+'がまた汚れてしまいました。'}],
]);
try{document.title=UX.tr(document.title)}catch(e){}
