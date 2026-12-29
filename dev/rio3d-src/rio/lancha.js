/* lancha.js — la lancha del viajero: casco de tablones traslapados, cuadernas, piso de tablas sueltas, roda curva y popa con marco.
   Todo va en cuatro mallas (madera, paja, tela, liso) con el color por vértice; el desgaste se pinta ahí:
   madera agrisada por el sol, línea de agua oscura y con verdín, cantos pelados donde rozan los remos, una tabla cambiada y un parche de cobre. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toonGrad,tex,n3} from '../style.js';
import {CylinderGeometry,SphereGeometry,BoxGeometry} from '../smooth.js';
const _c=new THREE.Color(),L=h=>{_c.set(h);return[_c.r,_c.g,_c.b]},mez=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],por=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},hs=(i,j=0)=>{const v=Math.sin(i*127.1+j*311.7+4.3)*43758.5453;return v-Math.floor(v)};
const CEDRO=L(0x9a6a45),GRIS=L(0x8d8171),CLARO=L(0xc49a6c),HUMEDO=L(0x3a2a20),VERDIN=L(0x5a6a3c),HIERRO=L(0x3a3634),COBRE=L(0x9a6a48),PATINA=L(0x5f8f7c),SOGA=L(0xc9b17c);
/* perfil del costado: [ancho relativo, altura relativa]. Cinco tablones por banda */
const PF=[[0,0],[.3,.03],[.62,.1],[.88,.3],[.975,.52],[1.02,.77],[1.06,1]];
const perfil=f=>{for(let i=1;i<PF.length;i++)if(f<=PF[i][1]+1e-6){const a=PF[i-1],b=PF[i],t=(f-a[1])/(b[1]-a[1]);return a[0]+(b[0]-a[0])*t}return 1.06};
const TAB=[[.03,.12],[.1,.32],[.3,.54],[.52,.78],[.76,1]];
export function lancha({bw,sheerH,keelY,ZS,ZB}){
  const NST=30,L0=ZS-ZB,G={m:[],p:[],t:[],l:[]};
  /* z depende de la altura: la proa se lanza hacia delante y la popa se inclina hacia atrás */
  const zf=(u,f)=>ZS+(ZB-ZS)*u+(.26-.56*f)*sm(.62,1,u)+.13*(f-.25)*(1-sm(0,.2,u));
  const P=(u,f,sx,d=0,q=0)=>{const b=bw(u),h=sheerH(u),k=keelY(u);return[sx*(perfil(f)*b*(1-.06*q)+d-(q?.03*Math.min(1,perfil(f)*3):0)),k+q*.05+f*(h-k-q*.05),zf(u,f)]};
  /* desgaste según el punto */
  const gasta=(c,x,y,z,s=0)=>{const g=n3(z*1.3,y*7,x*2,s)*.5+.5,v=n3(z*4.1,y*15,x*5,s+3)*.5+.5;c=mez(c,por(GRIS,.9+.35*v),.12+.68*sm(.38,.8,g));return por(c,.70+.5*v)};
  const fuera=(c,x,y,z,f,s)=>{c=gasta(c,x,y,z,s);const w=.19+.05*n3(z*2.7,1,0,2),h=1-sm(w-.05,w+.05,y);c=mez(c,HUMEDO,h*.85);c=mez(c,VERDIN,.75*(1-sm(.03,.1,Math.abs(y-w+.03)))*sm(.3,.65,n3(z*5,y*9,x,8)*.5+.5));
    /* chorreras oscuras bajo la regala y roces claros sueltos */
    c=por(c,1-.35*sm(.55,1,f)*sm(.62,.85,n3(z*13,.3,x,17)*.5+.5));c=mez(c,CLARO,.6*sm(.74,.86,n3(z*3.1,y*26,x,23)*.5+.5));
    /* cantos pelados: arriba, y más donde trabaja el remo */
    const r=sm(.9,1,f)*(.35+.65*Math.exp(-Math.pow((z-.35)/.55,2)))*sm(.3,.7,n3(z*6,y*3,x,11)*.5+.5);return mez(c,CLARO,r*.8)};
  /* malla de filas: filas[i][j]=[punto,color]; inv = da vuelta a las caras */
  const malla=(dest,F,inv,uk=1.05,v0=0)=>{const W=F[0].length,p=[],c=[],uv=[],ix=[];F.forEach(r=>{let ar=v0;r.forEach(([a,k],j)=>{if(j){const b=r[j-1][0];ar+=Math.hypot(a[0]-b[0],a[1]-b[1])}p.push(...a);c.push(...k);uv.push(-a[2]*uk,ar*uk)})});
    for(let i=0;i<F.length-1;i++)for(let j=0;j<W-1;j++){const a=i*W+j,b=a+1,d=a+W,e=d+1;inv?ix.push(a,b,d,b,e,d):ix.push(a,d,b,b,d,e)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();dest.push(g.toNonIndexed());return g};
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3();
  /* pieza suelta con color (o función de color del punto ya colocado) */
  const pz=(dest,g,col,x,y,z,o={})=>{g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);if(o.uv){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*o.uv[0]+(o.uv[2]||0),u.getY(i)*o.uv[1])}
    g.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(o.rx||0,o.ry||0,o.rz||0)),new THREE.Vector3(...(o.s||[1,1,1]))));const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=typeof col==='function'?col(p.getX(i),p.getY(i),p.getZ(i)):col;c.set(k,i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));dest.push(g);return g};
  const mad=(c,s=0)=>(x,y,z)=>gasta(c,x,y,z,s),caja=(w,h,d)=>new BoxGeometry(w,h,d);
  const st=[...Array(NST+1).keys()].map(i=>i/NST);
  /* ---- casco ---- */
  for(const sx of[-1,1])TAB.forEach(([f0,f1],t)=>{const s=t*7+(sx>0?40:0),tono=mez(CEDRO,CLARO,hs(t,sx)*.25),dp=.026;
    /* cara del tablón: su canto de abajo monta sobre el siguiente */
    malla(G.m,st.map(u=>[0,.5,1].map(q=>{const f=f0+(f1-f0)*q,a=P(u,f,sx,dp*(1-q)*(1-.7*sm(.9,1,u))+.004);let c=fuera(tono,a[0],a[1],a[2],f,s);if(q===0)c=por(c,.6);
      /* una tabla cambiada hace poco, aún clara */
      if(sx>0&&t===3){const n=sm(.485,.49,u)*(1-sm(.70,.705,u));c=mez(c,por(CLARO,.92),n*.7)}return[a,c]})),sx>0,1.05,t*.37+(sx>0?.5:0));
    /* sombra bajo el solape */
    if(t)malla(G.m,st.map(u=>{const a=P(u,f0,sx,.0),b=P(u,f0,sx,dp*(1-.7*sm(.9,1,u))+.004);return[[a,por(HUMEDO,.55)],[b,por(HUMEDO,.8)]]}),sx>0)});
  /* fondo */
  malla(G.m,st.map(u=>[-1,0,1].map(q=>{const a=P(u,.05,q||1,.01);if(!q){a[0]=0;a[1]=keelY(u)}return[a,HUMEDO]})),true);
  /* forro interior */
  malla(G.m,st.map(u=>{const r=[];for(const sx of[-1,1])for(const f of sx<0?[1,.78,.54,.32,.12,.03]:[.03,.12,.32,.54,.78,1]){const a=P(u,f,sx,0,1),k=mez(HUMEDO,gasta(CEDRO,a[0],a[1],a[2],60),.25+.75*sm(.05,.6,f));r.push([a,k])}return r}),true,1.05);
  /* regala: tabla plana sobre el borde, pelada en los cantos */
  for(const sx of[-1,1]){malla(G.m,st.map(u=>{const a=P(u,1,sx,.034),y=a[1]+.03,c=q=>{const z=a[2],r=sm(.35,.75,n3(z*5,q*4,sx,21)*.5+.5);return mez(gasta(L(0xa67a52),sx,q*.3,z,22),L(0xd9b98c),r*.55+(q===1?.2:0))};const w=Math.min(.085,bw(u)*1.05+.03);
      return[[[a[0],a[1]-.045,a[2]],por(c(0),.6)],[[a[0],y,a[2]],c(1)],[[a[0]-sx*w,y,a[2]],c(2)],[[a[0]-sx*w,a[1]-.03,a[2]],por(c(0),.55)]]}),sx>0);
    /* verdugón: listón de roce a media altura */
    malla(G.m,st.slice(0,-1).map(u=>{const a=P(u,.8,sx,.012),b=P(u,.8,sx,.04),c=por(gasta(L(0x7c5438),b[0],b[1],b[2],31),1);return[[[a[0],a[1]-.028,a[2]],por(c,.5)],[[b[0],b[1]-.02,b[2]],c],[[b[0],b[1]+.02,b[2]],mez(c,CLARO,.35)],[[a[0],a[1]+.028,a[2]],c]]}),sx>0)}
  /* ---- roda: pieza curva que cierra la proa y sobresale ---- */
  {const RP=[[-2.3,-.075],[-2.75,.0],[-3.07,.11],[-3.27,.3],[-3.45,.62],[-3.62,.95],[-3.76,1.22],[-3.9,1.43]],W=i=>.052-.004*i,N=RP.length;const lado=(k,i)=>{const [z,y]=RP[i],a=RP[Math.max(0,i-1)],b=RP[Math.min(N-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy),e=i<2?.03+.02*i:.075-.003*i;return[z+dy/l*k*e*-1,y+dz/l*k*e]};
    const F=RP.map((_,i)=>{const [z0,y0]=lado(1,i),[z1,y1]=lado(-1,i),w=W(i),c=(x,y,z)=>{let q=fuera(L(0x6e4a34),x,y,z,.5,51);return mez(q,CLARO,.3*sm(1.0,1.4,y))};return[[-w,y0,z0],[w,y0,z0],[w,y1,z1],[-w,y1,z1],[-w,y0,z0]].map(a=>[a,c(...a)])});
    for(let q=0;q<4;q++)malla(G.m,F.map(r=>[r[q],r[q+1]]),false);{const r=F[N-1];pz(G.m,caja(.06,.03,.15),mad(L(0x8a6244)),0,1.435,-3.9,{rx:.55})}
    /* banda de hierro y vueltas de cuerda */
    pz(G.l,caja(.118,.045,.185),(x,y,z)=>mez(HIERRO,L(0x7a4a30),.5*sm(.4,.8,n3(x*20,y*20,z*20)*.5+.5)),0,.4,-3.33,{rx:.45});for(let i=0;i<5;i++)pz(G.p,new THREE.TorusGeometry(.082,.013,5,12),por(SOGA,.85+.1*(i%2)),0,1.0+i*.024,-3.64-i*.012,{rx:Math.PI/2+.42,s:[.82,1.06,1]});
    /* argolla de amarre */
    pz(G.l,new THREE.TorusGeometry(.05,.009,5,14),HIERRO,0,.64,-3.575,{rx:.3,ry:Math.PI/2})}
  /* ---- popa: tres tablas, marco y muesca para el remo largo ---- */
  {const u=0,ys=[0,.36,.7,1];for(let t=0;t<3;t++){const q=[ys[t]+(t?.006:0),ys[t+1]-.006],F=[-1,-.5,0,.5,1].map(s=>q.map(f=>{const a=P(u,Math.max(.03,f),1,.0),x=a[0]*s,y=a[1],z=a[2]+.012+.012*(1-(f-q[0])/(q[1]-q[0]));return[[x,y,z],fuera(mez(L(0x865a3c),CLARO,hs(t,9)*.2),x,y,z,f*.9,70+t)]}));malla(G.m,F,true,1.05)}
    /* cantoneras: tapan la junta entre costado y popa */
    for(const s of[-1,1]){const fs=[.03,.12,.32,.54,.78,1.02];malla(G.m,fs.map(f=>{const a=P(0,Math.min(1,f),s,.03),c=por(fuera(L(0x6e4a34),a[0],a[1],a[2],f*.9,88),1);return[[[a[0],a[1],a[2]-.075],c],[[a[0]+s*.004,a[1],a[2]+.034],mez(c,CLARO,.3)],[[a[0]-s*.09,a[1],a[2]+.034],c]]}),s<0)}
    malla(G.m,[-1,1].map(s=>[.03,.5,1].map(f=>{const a=P(u,f,s,0,1);return[a,por(CEDRO,.6)]})),false);
    const y=sheerH(0),w=bw(0);for(const s of[-1,1])pz(G.m,caja(w*.86,.07,.075),mad(L(0x7c5438),81),s*w*.62,y+.02,ZS+.105);pz(G.m,caja(.24,.045,.07),mad(L(0x6e4a34),82),0,y-.02,ZS+.1);for(const s of[-1,1])pz(G.m,caja(.05,.1,.085),mad(CLARO,83),s*.145,y+.045,ZS+.105);
    for(const s of[-1,1])pz(G.l,caja(.05,.16,.014),HIERRO,s*(w*.93),y-.13,ZS+.1,{rz:s*.05})}
  /* ---- cuadernas ---- */
  for(let i=0;i<10;i++){const u=.07+i*.085,z=.028,fs=[.12,.32,.54,.78,.97];for(const sx of[-1,1]){const A=fs.map(f=>P(u,f,sx,0,1)),e=.034,col=(a,k)=>por(gasta(L(0x7a5338),a[0],a[1],a[2],90+i),k);
      const F=A.map(a=>[[[a[0],a[1],a[2]+z],0],[[a[0]-sx*e,a[1],a[2]+z],1],[[a[0]-sx*e,a[1],a[2]-z],1],[[a[0],a[1],a[2]-z],0]].map(([p,k])=>[p,col(p,k?1.05:.5)]));malla(G.m,F,sx>0)}}
  /* ---- piso: cinco tablas sueltas con rendijas ---- */
  const piso=u=>keelY(u)+.34,an=u=>bw(u)*.84-.04;malla(G.m,st.slice(1,28).map(u=>[-1,1].map(s=>[[s*an(u),piso(u)-.03,zf(u,.3)],por(HUMEDO,.35)])),true);
  for(let t=0;t<5;t++){const a=-1+t*.4,b=a+.4,h=(hs(t,3)-.5)*.012;malla(G.m,st.slice(1,28).map(u=>{const w=an(u),y=piso(u)+h,z=zf(u,.3),x0=a*w+.007,x1=b*w-.007,c=x=>{const k=gasta(mez(L(0xb58a62),CEDRO,hs(t,5)*.5),x,t,z*.8,100+t*9);/* donde se pisa, más pulido */return mez(k,L(0xd8b88c),.45*Math.exp(-x*x*14)*sm(.2,.7,n3(z*2,t,1,5)*.5+.5))};
      return[[[x0,y-.02,z],por(HUMEDO,.6)],[[x0,y,z],c(x0)],[[x1,y,z],c(x1)],[[x1,y-.02,z],por(HUMEDO,.6)]]}),true,1.05,t*.31)}
  /* ---- bancos con sus apoyos ---- */
  for(const [z,y,n] of[[-1.72,.4,1],[-2.42,.5,1],[.55,.44,2],[-.55,.4,2]]){const u=(ZS-z)/L0,w=bw(u)*1.84;for(let i=0;i<n;i++)pz(G.m,caja(w,.04,.135),mad(mez(L(0xb58a62),CLARO,hs(i,z)),120+i+z*3),0,y+(i?.004:0),z+(n>1?(i-.5)*.145:0),{rz:i?.004:0});
    for(const s of[-1,1]){pz(G.m,caja(.05,.05,.2+n*.06),mad(L(0x6e4a34),130),s*w*.465,y-.045,z);for(let i=0;i<n;i++)pz(G.l,new CylinderGeometry(.011,.011,.008,6),HIERRO,s*w*.43,y+.023,z+(n>1?(i-.5)*.145:0))}}
  /* toletes del remo con su cuerda */
  for(const s of[-1,1]){const u=(ZS-.05)/L0,a=P(u,1,s,0);pz(G.m,new CylinderGeometry(.018,.022,.17,7),mad(CLARO,140),a[0]-s*.01,a[1]+.1,a[2]);for(let i=0;i<3;i++)pz(G.p,new THREE.TorusGeometry(.03,.008,4,9),SOGA,a[0]-s*.01,a[1]+.045+i*.014,a[2],{rx:Math.PI/2})}
  /* clavos en cada solape */
  for(let i=0;i<10;i++)for(const sx of[-1,1])for(const t of[2,3,4]){const a=P(.07+i*.085,TAB[t][0]+.035,sx,.028);pz(G.l,new THREE.CircleGeometry(.0085,5),(x,y,z)=>mez(HIERRO,L(0x6a4630),.5),a[0]+sx*.004,a[1],a[2],{ry:sx*Math.PI/2})}
  /* parche de cobre en la amura izquierda, con verdín */
  {const F=[0,.25,.5,.75,1].map(q=>[.36,.44,.5].map(f=>{const a=P(.62+q*.075,f,-1,.026);return[a,mez(COBRE,PATINA,.35+.6*sm(.3,.7,n3(a[2]*16,a[1]*22,1)*.5+.5))]}));malla(G.l,F,false);for(const q of[.05,.5,.95])for(const f of[.37,.49]){const a=P(.62+q*.075,f,-1,.03);pz(G.l,new THREE.CircleGeometry(.009,5),por(COBRE,.5),a[0]-.002,a[1],a[2],{ry:-Math.PI/2})}}
  /* defensas de paja trenzada por fuera */
  for(const [s,z] of[[1,-.95],[-1,-.7],[1,.75],[-1,.85]]){const u=(ZS-z)/L0,a=P(u,.86,s,.075),t=P(u,1,s,.01);pz(G.p,new THREE.CapsuleGeometry(.04,.16,3,9),L(0x8f7a4c),a[0],a[1]-.1,z,{uv:[2,1]});for(let i=0;i<6;i++)pz(G.p,new THREE.TorusGeometry(.043,.0085,4,10),por(L(0x9c8450),i%2?.7:1),a[0],a[1]-.17+i*.028,z,{rx:Math.PI/2});pz(G.p,new CylinderGeometry(.007,.007,.2,4),SOGA,(a[0]+t[0])/2+s*.015,(a[1]+t[1])/2+.03,z,{rz:s*.35})}
  /* ---- equipaje del viajero ---- */
  const Y=z=>piso((ZS-z)/L0);
  {/* baúl de mimbre atado */const z=-1.2,y=Y(z)+.13;pz(G.p,caja(.46,.22,.32),(x,yy)=>por(L(0xb08a50),.72+1.1*(yy-y+.11)),-.12,y,z,{ry:.06,uv:[1.4,1.4]});pz(G.p,caja(.485,.075,.345),L(0xc49c5e),-.12,y+.115,z,{ry:.06,uv:[1.4,1.4]});for(const q of[-.12,.12])pz(G.p,caja(.022,.318,.36),por(L(0x5a3a26),1),-.12+q,y+.005,z,{ry:.06})}
  {/* hatillo de tela (furoshiki) con su nudo */const z=-1.17,y=Y(z)+.36,c=L(0x9a3b3a),k=(x,yy,zz)=>por(c,.7+.5*(n3(x*17,yy*13,zz*17)*.5+.5));pz(G.t,new SphereGeometry(.155,14,10),k,-.14,y,z,{s:[1.15,.72,1]});for(const s of[-1,1])pz(G.t,new THREE.ConeGeometry(.045,.16,6),k,-.14+s*.075,y+.13,z,{rz:-s*1.05,s:[1,1,.5]});pz(G.t,new SphereGeometry(.036,8,6),k,-.14,y+.12,z)}
  {/* petate enrollado */const z=-.98,y=Y(z)+.095;pz(G.p,new CylinderGeometry(.09,.09,.72,14),(x,yy)=>por(L(0xa9a062),.8+1.2*(yy-y)),.31,y,z,{rx:Math.PI/2,uv:[3,2]});for(const q of[-.22,.22])pz(G.t,new THREE.TorusGeometry(.093,.012,5,16),L(0x2b4a82),.31,y,z+q);for(const s of[-1,1])for(const r of[.028,.055])pz(G.p,new THREE.TorusGeometry(r,.006,4,12),por(L(0x7a7040),.7),.31,y,z+s*.362)}
  {/* cubo de achicar con zunchos de bambú */const z=-2.08,y=Y(z)+.1;pz(G.m,new CylinderGeometry(.115,.095,.2,14,1,true),mad(L(0xb58a62),150),-.17,y,z,{uv:[2,1]});pz(G.m,new CylinderGeometry(.105,.09,.19,14,1,true).scale(-1,1,1),por(HUMEDO,.9),-.17,y,z);pz(G.l,new THREE.CircleGeometry(.1,14),L(0x3d5a60),-.17,y+.03,z,{rx:-Math.PI/2});for(const q of[-.06,.05])pz(G.p,new THREE.TorusGeometry(.108+q*.09,.009,5,18),L(0xa8904a),-.17,y+q,z,{rx:Math.PI/2})}
  {/* cuerda de amarre en espiral, con el cabo hacia la argolla */const z=-2.72,y=Y(z)+.02;for(const [h,rs] of[[0,[.05,.082,.114]],[.024,[.062,.095]],[.046,[.075]]])for(const r of rs)pz(G.p,new THREE.TorusGeometry(r,.0155,5,18),(x,yy,zz)=>por(SOGA,.78+.22*Math.abs(Math.sin(Math.atan2(zz-z,x)*14))),.0,y+h,z,{rx:Math.PI/2});
    const cv=new THREE.CatmullRomCurve3([[.09,y+.03,z],[.13,y+.1,z-.18],[.1,y+.32,z-.42],[.03,1.0,-3.42]].map(a=>new THREE.Vector3(...a)));pz(G.p,new THREE.TubeGeometry(cv,14,.0125,5,false),SOGA,0,0,0)}
  {/* tetera de hierro y calabaza de agua */const z=-.86,x=-.26,y=Y(z)+.075,H=(a,b,c)=>por(HIERRO,.8+.5*(n3(a*30,b*30,c*30)*.5+.5));pz(G.l,new SphereGeometry(.085,14,10),H,x,y,z,{s:[1,.78,1]});pz(G.l,new CylinderGeometry(.045,.05,.016,12),H,x,y+.064,z);pz(G.l,new SphereGeometry(.013,6,5),H,x,y+.08,z);pz(G.l,new CylinderGeometry(.01,.017,.085,7),H,x+.095,y+.025,z,{rz:-.95});pz(G.l,new THREE.TorusGeometry(.07,.007,5,14,Math.PI),H,x,y+.055,z);
    const g=L(0xb9853f),k=(a,b)=>por(g,.8+.9*Math.max(0,b-Y(-.3)-.05));const zc=-.24,xc=.42,yc=Y(zc)+.075;pz(G.l,new SphereGeometry(.075,12,9),k,xc,yc,zc);pz(G.l,new SphereGeometry(.048,10,8),k,xc,yc+.095,zc);pz(G.l,new CylinderGeometry(.013,.017,.045,7),L(0x5a3a26),xc,yc+.155,zc);pz(G.t,new THREE.TorusGeometry(.031,.007,5,12),L(0xa83a2c),xc,yc+.052,zc,{rx:Math.PI/2})}
  /* ---- mallas ---- */
  const g=new THREE.Group(),M=(map,em)=>new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,emissive:em,...(map?{map:tex(map)}:{})});
  for(const [k,m] of[['m',M('cedro',0x1a110a)],['p',M('straw',0x120d06)],['t',M('cloth',0x0c0808)],['l',M(null,0x080706)]]){if(k==='m')m.side=THREE.DoubleSide;const q=new THREE.Mesh(mergeGeometries(G[k]),m);G[k].forEach(x=>x.dispose());g.add(q)}
  return g}
