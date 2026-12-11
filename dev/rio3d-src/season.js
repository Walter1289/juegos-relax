/* Estaciones: paleta de árboles, suelo y partículas que caen. Se elige por fecha o a mano (Ajustes). */
export const SEAS_NAMES=['Primavera','Verano','Otoño','Invierno'];
export function seasonIdx(){
  let m=null;try{m=localStorage.getItem('rio3d-season')}catch(e){}
  if(m!==null&&m!==''&&m!=='auto'&&+m>=0&&+m<4)return +m;
  const mo=new Date().getMonth();
  return mo===11||mo<=1?3:mo<=4?0:mo<=7?1:2;
}
export const SEAS=[
  {name:'Primavera',    pine:['#79b595','#8cc4a0','#6fa98f','#9bcfa9'],blos:['#f7c6d6','#f4b7cb','#fbd6e1','#f2c2e0'],bblos:['#f4b7cb','#f7c6d6','#eea5bf','#fbd6e1'],
    brd:['#8fbf86','#7aae7e','#d9694a','#e39a4a','#e8c35a','#a8c97a','#c9573f'],gnd:'#b6dca3',gk:0,
    pet:{c:0xffc6d2,size:.42,fall:1,base:.12,gain:.88},
    wx:{on:[55,35],off:[90,70],max:.85,fog:0,dim:1,msg:'Empieza una llovizna suave'}},
  {name:'Verano',
    pine:['#5fa383','#6fb593','#559a7e','#7cc09d'],blos:['#9aa8e6','#8c9ae0','#b3a2e8','#7f93d8'],bblos:['#9aa8e6','#b3a2e8','#8c9ae0','#a7b6ee'],
    brd:['#6fae74','#5f9f6a','#7cbc7a','#4f9468','#88c27f','#6aa878','#58a070'],gnd:'#9fd08a',gk:.18,
    pet:{c:0xffffff,size:.3,fall:1,base:0,gain:0},
    wx:{on:[35,30],off:[150,120],max:.65,fog:0,dim:.6,msg:'Pasa una llovizna ligera de verano'}},
  {name:'Otoño',
    pine:['#6fa386','#80b496','#659a80','#8cc09d'],blos:['#d94a32','#e8702e','#f2a33a','#c43d2c'],bblos:['#d9573a','#e8803a','#f0b43a','#c9462f'],
    brd:['#d9533a','#e8802f','#f0b43a','#c9462f','#b8532f','#e39a4a','#cf6a3a'],gnd:'#d3a45f',gk:.32,
    pet:{c:0xe8803a,size:.55,fall:1.35,base:.3,gain:.7},
    wx:{on:[80,60],off:[70,60],max:1,fog:.12,dim:1.15,msg:'Cae una llovizna fría de otoño'}},
  {name:'Invierno',snow:1,
    pine:['#d4e4dd','#e2eee9','#c6dbd2','#eef5f1'],blos:['#f6e3ea','#f2d3de','#fbeff3','#efc9d8'],bblos:['#f6e3ea','#fbeff3','#efc9d8','#f2d3de'],
    brd:['#e4eae9','#d3dcdb','#c4cecd','#eff3f2','#bcc6c5','#dbe2e0','#cbd4d2'],gnd:'#f4f8fc',gk:.94,
    umb:['#cbd9d1','#d9e5de','#bfcec5','#e3ece7'],bush:['#dfe9e4','#eaf1ee','#d2dfd9','#f2f6f4'],
    pet:{c:0xffffff,size:.2,fall:.6,base:0,gain:.22},
    wx:{snow:1,on:[90,70],off:[70,60],max:1,fog:.1,dim:.3,msg:'Empieza a nevar'}}
];
/* El jardín de sakura (y los cerezos del castillo) son rosados en TODAS las estaciones */
export const SAKURA={c:0xf0aebd,c2:0xe58fa8,blos:['#f7c6d6','#f4b7cb','#fbd6e1','#f2c2e0'],bblos:['#f4b7cb','#f7c6d6','#eea5bf','#fbd6e1'],pet:0xffc6d2};
