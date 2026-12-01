/* i18n-tools.js — es/en/ja de las herramientas, materiales y el taller (el texto fuente es español; se traduce al vuelo como en i18n.js) */
const A=[
 ['Paño (zōkin)','Cloth (zōkin)','雑巾'],['Kozuchi (mazo de madera)','Kozuchi (wooden mallet)','小槌'],['Hōki (escoba larga)','Hōki (long broom)','箒'],['Hashigo (escalera de mano)','Hashigo (hand ladder)','梯子'],['Chadōgu (juego de té)','Chadōgu (tea set)','茶道具'],['Jōro (regadera)','Jōro (watering can)','如雨露'],
 ['Tela','Cloth','布'],['Cuerda','Rope','縄'],['Bambú','Bamboo','竹'],['Madera','Wood','木材'],['Barro','Clay','粘土'],
 ['Para limpiar','For cleaning','掃除のため'],['Para reparar','For repairing','修理のため'],['Para limpiar lo alto','For cleaning high places','高いところの掃除のため'],['Para reparar lo alto','For repairing high places','高いところの修理のため'],['Para preparar té','For making tea','お茶をたてるため'],['Para regar','For watering','水やりのため'],
 ['Termina de limpiar a nivel de suelo (terraza e interior)','Finish cleaning at floor level (terrace and inside)','床の高さの掃除を終える（テラスと室内）'],['Repara el piso','Repair the floor','床を直す'],['Termina de limpiar la parte alta','Finish cleaning the high parts','高いところの掃除を終える'],['Repara el techo','Repair the roof','屋根を直す'],['Repara las plantas','Repair the plants','植物を直す'],
 ['Ya puedes fabricarla en Herramientas','You can craft it now in Tools','道具のところで作れます'],
 ['Herramientas','Tools','道具'],['Salir','Leave','出る'],['Tomar','Take','つかむ'],['Soltar','Release','はなす'],['Armar','Assemble','組み立てる'],['mano izq.','left hand','左手'],['mano der.','right hand','右手'],
 ['Paño de trabajo','Work cloth','作業の布'],['No hay nada por fabricar ahora.','Nothing to craft right now.','いま作るものはありません。'],['Ya tienes todas las herramientas','You have all the tools','道具はすべてそろいました'],
 ['Joystick del lado izquierdo = mano izquierda · del lado derecho = mano derecha. «Tomar» usa la mano que esté sobre el material; llévalo al paño redondo','Left-side joystick = left hand · right-side joystick = right hand. “Take” uses the hand over the material; carry it to the round cloth','左側のジョイスティック＝左手、右側＝右手。「つかむ」は素材の上にある手で行います。丸い布まで運びましょう'],
];
const M=new Map(A.map(r=>[r[0].toLowerCase(),r]));
const L=(x,i,low)=>{const r=M.get(x.toLowerCase());if(!r)return x;return low&&i===1?r[1].toLowerCase():r[i]};
const cap=s=>s,jn=i=>i===1?', ':'、';
const mats=(s,i)=>s.split(/ · |, /).map(p=>{const m=p.match(/^(.+?) ×(\d+)$/);return m?L(m[1],i,true)+' ×'+m[2]:p}).join(jn(i));
try{
UX.add(A);
UX.rx([
 [/^(✓|🔒) (.+)$/,(m,i)=>m[1]+' '+L(m[2],i)],
 [/^Fabricar: (.+)$/,(m,i)=>(i===1?'Craft: ':'作る: ')+L(m[1],i)],
 [/^Siguiente: (.+?) · (.+)$/,(m,i)=>(i===1?'Next: ':'次: ')+L(m[1],i)+' · '+L(m[2],i,true)],
 [/^Materiales: (.+)$/,(m,i)=>(i===1?'Materials: ':'素材: ')+mats(m[1],i)],
 [/^Para (.+?): (repara|limpia) (.+?)( \(toca su botón\)| \((\d+)%\) · toca aquí para verlo)$/,(m,i)=>{const rp=m[2]==='repara',t=L(m[1],i,true),n=UX.tr(m[3].charAt(0).toUpperCase()+m[3].slice(1));const nn=i===1?n.toLowerCase():n;
   const tail=m[5]!==undefined?(i===1?' ('+m[5]+'%) · tap here to see it':'（'+m[5]+'%）· ここをタップ'):(i===1?' (tap its button)':'（ボタンをタップ）');
   return i===1?'For '+t+': '+(rp?'repair the ':'clean the ')+nn+tail:t+'のために: '+nn+'を'+(rp?'修理':'掃除')+tail}],
 [/^Para (.+?): junta (\d+) tablas limpiando$/,(m,i)=>i===1?'For '+L(m[1],i,true)+': gather '+m[2]+' planks by cleaning':L(m[1],i)+'のために: 掃除で板を'+m[2]+'枚集めます'],
 [/^Necesitas: (.+?)\. (.+)\.$/,(m,i)=>{let r=m[2];const p=r.match(/^Antes fabrica (.+)$/);r=p?(i===1?'First craft ':'先に作りましょう: ')+L(p[1],i,true):UX.tr(r);return(i===1?'You need: ':'必要: ')+L(m[1],i)+(i===1?'. ':'。')+r+(i===1?'.':'。')}],
 [/^Etapa lista: encuentras (.+)\. Ya puedes fabricar: (.+)$/,(m,i)=>i===1?'Stage complete: you find '+mats(m[1],i)+'. You can now craft: '+L(m[2],i):'段階クリア：'+mats(m[1],i)+'が見つかりました。作れます: '+L(m[2],i)],
 [/^\s*— (para .+)$/,(m,i)=>' — '+L(m[1].charAt(0).toUpperCase()+m[1].slice(1),i,true)],
 [/^(Tela|Cuerda|Bambú|Madera|Barro) (\d+)\/(\d+)( ✓)?$/,(m,i)=>L(m[1],i)+' '+m[2]+'/'+m[3]+(m[4]||'')],
 [/^Fabricaste: (.+)$/,(m,i)=>(i===1?'You crafted: ':'作りました: ')+L(m[1],i)],
 [/^\s*lista$/,(m,i)=>i===1?' ready':'　完成'],
 [/^Ya hay suficiente (.+)$/,(m,i)=>i===1?'Enough '+L(m[1],i,true)+' already':L(m[1],i)+'はもう十分です'],
 [/^Eso no hace falta para (.+)$/,(m,i)=>i===1?'That is not needed for '+L(m[1],i,true):'それは'+L(m[1],i)+'には要りません'],
 [/^Aún no: (.+)$/,(m,i)=>(i===1?'Not yet: ':'まだです: ')+L(m[1],i,true)],
 [/^(Tomar|Soltar) · mano (der|izq)\.$/,(m,i)=>L(m[1],i)+' · '+L('mano '+m[2]+'.',i)],
]);
}catch(e){}
