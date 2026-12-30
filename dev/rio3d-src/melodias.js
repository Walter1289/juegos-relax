// Melodías de Tomoshibi: cada lugar del Río tiene su tema; la cabaña cambia de tema según avanza la reparación.
// Todas están en la escala hirajoshi sobre re (D E F A Bb), la misma de los acordes del juego, así que siempre suenan bien juntas.
// Las toca el koto (cuerda pulsada) y el shakuhachi de instr.js, con rubato, acentos y adornos al azar: cada pasada es distinta.
//
// Notación de cada nota: [tono, pulsos, instrumento, adorno]
//   tono: semitonos sobre re4 (0 = re4, 12 = re5, -5 = la3) · [a,b] = acorde (el koto lo rasguea) · null = silencio
//   instrumento: 'k' koto · 's' shakuhachi (si falta, el del tema)
//   adorno: 'o' oshide (empuja la cuerda y sube el tono) · 'g' apoyatura (nota breve de paso antes)
// Origen: "Sakura Sakura" es una melodía tradicional (dominio público); aquí van sus compases iniciales, de memoria, y una respuesta propia.
// Todas las demás son composiciones originales para el juego.
const D4=293.66,F=s=>D4*Math.pow(2,s/12);
const rnd=(a,b)=>a+Math.random()*(b-a);
const SCL=[0,2,3,7,8];
const below=q=>{const o=Math.floor(q/12),r=q-12*o;let b=-1;for(const x of SCL)if(x<r)b=x;return b<0?12*(o-1)+8:12*o+b};

export const MEL={
  /* en camino entre lugares */
  '-1':{n:'El río',t:52,i:'k',vk:.08,vs:.055,gap:[18,34],f:[
    [[0,2],[3,1],[2,1],[0,2],[-5,2],[0,1],[2,1],[3,2,'k','o'],[7,4]],
    [[7,2],[3,1],[2,1],[0,2],[3,1],[2,1],[-5,4]],
    [[12,2],[8,1],[7,1],[3,3],[2,1],[3,1],[7,3,'k','o'],[null,1],[12,4]],
    [[0,1],[2,1],[3,2],[7,1],[8,1],[7,3],[3,1],[2,1],[0,4,'k','o']]]},
  /* en camino, según la hora: mañana (r1), atardecer (r2) y noche (r3). Entre lugares alternan con el tema del río */
  r1:{n:'Rocío',t:62,i:'k',vk:.078,vs:.055,gap:[10,20],f:[
    [[12,1],[14,1],[15,2],[14,1],[12,1],[8,1],[7,3],[null,1],[12,1],[8,1],[7,2],[3,1],[7,3,'k','o']],
    [[7,.5],[8,.5],[12,2],[15,1],[14,1],[12,3],[null,1],[8,1],[7,1],[3,1],[2,1],[3,4]],
    [[3,1],[7,1],[12,2],[14,.5],[15,.5],[14,1],[12,2],[8,1],[7,1],[12,4]],
    [[15,3,'s'],[14,1,'s'],[12,4,'s'],[null,1],[7,1],[8,1],[12,3,'k','o']]]},
  r2:{n:'Luz de tarde',t:50,i:'k',vk:.082,vs:.056,gap:[12,22],f:[
    [[8,2],[7,1],[3,1],[2,3],[3,1],[7,2],[8,1],[7,4,'k','o']],
    [[7,3,'s'],[8,1,'s'],[12,3,'s'],[8,1,'s'],[7,5,'s'],[null,1],[3,1],[2,1],[0,3]],
    [[0,1],[7,1],[8,2],[7,1],[3,1],[8,2],[7,1],[3,1],[2,2],[0,4,'k','o']],
    [[12,2],[8,1],[7,1],[8,2],[3,2],[null,1],[7,1],[3,1],[2,1],[-5,1],[0,4]]]},
  r3:{n:'Luna en el agua',t:42,i:'k',vk:.076,vs:.05,gap:[14,26],f:[
    [[12,2],[null,1],[15,1],[14,2],[8,3],[null,1],[7,2],[12,5,'k','o']],
    [[3,2],[7,1],[8,1],[7,3],[null,1],[3,1],[2,1],[0,2],[3,5]],
    [[7,4,'s'],[3,2,'s'],[2,2,'s'],[3,5,'s'],[null,1],[12,1],[19,3]],
    [[19,2],[15,1],[14,1],[15,3],[null,1],[12,1],[8,1],[7,2],[12,4]]]},
  /* 0 Puente de madera: pasos tranquilos */
  0:{n:'Puente de madera',t:66,i:'k',vk:.08,vs:.055,gap:[14,26],f:[
    [[0,1],[2,1],[3,2],[2,1],[0,1],[-5,2],[null,1],[0,1],[3,1],[7,2],[3,1],[2,1],[0,3]],
    [[7,1],[8,1],[7,2],[3,1],[2,1],[0,2],[-5,1],[0,3]],
    [[12,1],[8,1],[7,1],[8,1],[12,2],[7,1],[3,1],[2,1],[3,1],[7,3,'k','o']]]},
  /* 1 Torii sobre el agua: umbral sagrado, shakuhachi largo */
  1:{n:'Umbral',t:44,i:'s',vk:.08,vs:.058,gap:[20,36],f:[
    [[-12,5,'k'],[7,5],[3,3],[2,2],[0,8]],
    [[8,4],[7,2],[3,5],[null,2],[0,2,'k'],[-5,5,'k']],
    [[12,4],[14,2],[15,4],[12,5],[null,1],[7,2,'k'],[12,4,'k','o']]]},
  /* 2 Aldea de farolillos: arpegios cálidos como luces que se encienden */
  2:{n:'Linternas',t:72,i:'k',vk:.08,vs:.055,gap:[12,22],f:[
    [[0,.5],[3,.5],[7,.5],[12,1.5],[null,.5],[15,.5],[12,.5],[7,.5],[3,1.5],[null,1],[2,.5],[7,.5],[8,.5],[7,1.5],[3,1],[0,3,'k','o']],
    [[12,.5],[14,.5],[15,1],[14,.5],[12,.5],[7,2],[8,.5],[7,.5],[3,1],[2,1],[0,3]],
    [[7,.5],[12,.5],[15,1],[19,1.5],[15,.5],[14,1],[12,2],[8,.5],[12,.5],[14,1],[12,3,'k','o']]]},
  /* 3 Jardín de sakura: "Sakura Sakura" (inicio tradicional) y una respuesta propia */
  3:{n:'Sakura',t:54,i:'k',vk:.085,vs:.058,gap:[20,34],f:[
    [[0,1],[0,1],[2,2],[null,1],[0,1],[0,1],[2,2],[null,1],[0,1],[2,1],[3,1],[2,1],[0,1],[2,1],[0,2,'k','o']],
    [[3,1],[2,1],[0,2],[-5,3],[null,1],[7,3,'s'],[3,2,'s'],[2,2,'s'],[0,6,'s']]]},
  /* 4 Cañaveral de las garzas: pocas notas altas, mucho silencio */
  4:{n:'Garza',t:40,i:'s',vk:.075,vs:.055,gap:[22,40],f:[
    [[12,3],[8,2],[7,6],[null,4],[19,1,'k'],[15,2,'k']],
    [[14,3],[12,2],[8,4],[7,2],[3,7]],
    [[7,2],[8,2],[12,5],[null,2],[15,1,'k'],[14,1,'k'],[12,3,'k','o']]]},
  /* 5 Templo de la campana: solemne, grave */
  5:{n:'Campana',t:38,i:'s',vk:.085,vs:.058,gap:[24,40],f:[
    [[-12,4,'k'],[-5,4,'k'],[0,6],[3,3],[2,3],[0,9]],
    [[-12,3,'k'],[null,2],[7,5],[3,3],[0,8],[-5,3,'k']],
    [[0,2,'k'],[7,2,'k'],[12,5],[8,2],[7,3],[3,2],[7,7]]]},
  /* 6 Cascadita de musgo: corrientes que bajan */
  6:{n:'Agua fresca',t:84,i:'k',vk:.07,vs:.05,gap:[12,24],f:[
    [[20,.5],[19,.5],[15,.5],[14,.5],[12,.5],[8,.5],[7,.5],[3,.5],[2,1.5],[0,2]],
    [[12,.5],[14,.5],[15,.5],[19,.5],[20,1],[19,.5],[15,.5],[14,1],[12,2]],
    [[7,.5],[12,.5],[14,.5],[15,1.5],[14,.5],[12,.5],[8,1],[7,.5],[8,.5],[12,1],[15,.5],[14,.5],[12,3]]]},
  /* 7 Casa de té: cálido y pausado */
  7:{n:'Té',t:50,i:'k',vk:.08,vs:.055,gap:[16,28],f:[
    [[7,1],[3,1],[2,2],[0,1],[2,1],[3,2],[7,3,'k','o']],
    [[8,1],[7,1],[3,2],[2,1],[3,1],[7,2],[12,4,'s']],
    [[12,2],[8,1],[7,1],[3,1],[7,1],[8,2],[7,1],[3,1],[2,1],[3,3,'k','o']]]},
  /* 8 Bosque de bambú: quintas huecas */
  8:{n:'Bambú',t:58,i:'k',vk:.08,vs:.055,gap:[16,30],f:[
    [[[0,7],2],[null,1],[[2,7],2],[null,1],[[0,7],1],[[3,12],1],[[2,7],3]],
    [[12,4,'s'],[[3,7],2],[[0,7],3],[null,1]],
    [[[7,12],2],[14,1],[15,1],[[7,12],2],[null,1],[8,1],[7,1],[[3,7],3]]]},
  /* 9 Estanque de lotos: notas altas que flotan */
  9:{n:'Loto',t:36,i:'k',vk:.075,vs:.05,gap:[24,42],f:[
    [[19,3],[null,2],[15,2],[null,3],[12,4,'k','o'],[8,2],[7,6]],
    [[20,3],[15,3],[null,3],[14,2],[12,6]],
    [[12,2],[14,1],[15,3],[19,3],[null,2],[15,1],[14,1],[12,5,'k','o']]]},
  /* 10 Castillo de la Garza Blanca: majestuoso, octavas */
  10:{n:'Castillo',t:60,i:'k',vk:.085,vs:.058,gap:[16,28],f:[
    [[[0,12],2],[[7,19],2],[[8,20],2],[[7,19],2],[[3,15],2],[[2,14],2],[[0,12],4]],
    [[[7,19],1],[[8,20],1],[[12,24],2],[[8,20],2],[[7,19],2],[[0,12],4]],
    [[12,1],[14,1],[[7,15],2],[14,1],[12,1],[[8,20],2],[19,1],[15,1],[[2,14],2],[[0,12],4]]]},
  /* cabaña: el tema madura con la reparación (c0 sucia · c1 en obra · c2 reparada) */
  c0:{n:'Polvo',t:42,i:'k',vk:.07,vs:.05,gap:[20,36],f:[
    [[-5,2],[null,2],[0,3],[null,4],[-4,2],[-5,4]],
    [[0,2],[null,3],[3,2],[2,2],[0,5]]]},
  c1:{n:'Obra',t:56,i:'k',vk:.078,vs:.055,gap:[16,30],f:[
    [[0,1],[3,1],[2,2],[0,1],[-5,2],[null,1],[0,1],[2,1],[3,2],[7,3]],
    [[7,1],[3,1],[2,2],[0,1],[3,1],[2,1],[-5,3,'k','o']]]},
  c2:{n:'Hogar',t:60,i:'k',vk:.085,vs:.058,gap:[14,26],f:[
    [[0,1],[3,1],[7,2],[8,1],[7,1],[3,2],[2,1],[0,3,'k','o']],
    [[12,1],[8,1],[7,2],[3,1],[2,1],[3,2],[7,2],[12,3,'s']]]}
};

/* Acompañamiento de la mano izquierda (o.ac): cada cuatro pulsos, un acorde partido suave en la zona media, elegido para que la nota de la melodía quede dentro.
   Es lo que sostiene la frase en altavoces pequeños, donde el bordón grave casi no se oye. */
const ACO=[[[0,3,7],[0,7,15]],[[8,3,0],[-4,3,12]],[[2,7],[-5,7,14]],[[3,7,0],[3,7,12]]];
function acompana(env,mel,fr,t0,bs,V,x0){let p=0,cada=0,u=-1;
  for(const [s,b] of fr){if(p>=cada&&s!=null){const q=((Array.isArray(s)?s[0]:s)%12+12)%12;let c=ACO.findIndex((a,i)=>i!==u&&a[0].includes(q));if(c<0)c=0;u=c;
      const paso=bs*(mel.t>64?.5:.34);ACO[c][1].forEach((n,j)=>env.koto(F(n),t0+p*bs+j*paso+rnd(-.01,.02),mel.vk*V*(j?.42:.5),x0>0?x0-1.8:x0+1.8,0,.4));cada=p+4}
    p+=b}}
/* Toca una frase y devuelve cuánto dura (s). env.koto(f,t,vol,x,bend) y env.shaku(f,t,dur,vol,x) los pone el motor de audio. o: t0, tempo (1 = normal), vol (1 = normal) */
export function tocar(env,mel,fr,o){
  const bs=60/(mel.t*(o.tempo||1)),V=o.vol==null?1:o.vol,n=fr.length,x0=rnd(-2.2,2.2);
  let t=o.t0;if(o.ac)acompana(env,mel,fr,o.t0,bs,V,x0);
  fr.forEach((nt,idx)=>{
    const s=nt[0],b=nt[1],ins=nt[2]||mel.i||'k',ad=nt[3]||'',d=b*bs;
    if(s!=null){
      const arc=.88+.18*Math.sin(Math.PI*(idx+.5)/n)+rnd(-.08,.08),x=x0+rnd(-.4,.4),ss=Array.isArray(s)?s:[s];
      if(ins==='s')env.shaku(F(ss[0]),t,Math.max(1.3,d*.97),mel.vs*V*arc,x);
      else{
        if((ad.includes('g')||(b>=1&&Math.random()<.1))&&ss.length===1)env.koto(F(below(ss[0])),t-.07,mel.vk*V*arc*.5,x,0);   // apoyatura
        ss.forEach((q,j)=>env.koto(F(q),t+j*.035,mel.vk*V*arc*(j?.8:1),x,ad.includes('o')&&b>=2?rnd(.5,1):(ad?0:null)))
      }
    }
    t+=d*rnd(.97,1.05);                     // rubato: el pulso nunca es exacto
  });
  return t-o.t0;
}
