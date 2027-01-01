/* sdf.mjs — cincel: funciones de distancia, extracción de malla (surface nets dispersas) y simplificación. Solo se usa al esculpir, nunca en el juego. */
import {MeshoptSimplifier} from 'meshoptimizer';
await MeshoptSimplifier.ready;
export const {hypot,sin,cos,abs,min,max,PI,atan2,sqrt,floor,pow,exp}=Math;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
/* unión, resta e intersección redondeadas: k = radio de la soldadura */
export const U=(a,b,k=0)=>{if(!k)return min(a,b);const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4},R=(a,b,k=0)=>-U(-a,b,k),I=(a,b,k=0)=>-U(-a,-b,k);
export const esf=(x,y,z,r)=>hypot(x,y,z)-r;
export const eli=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c),q=hypot(x/(a*a),y/(b*b),z/(c*c));return k<1e-6?-min(a,b,c):k*(k-1)/q};
export const caja=(x,y,z,a,b,c,r=0)=>{const u=abs(x)-a+r,v=abs(y)-b+r,w=abs(z)-c+r;return hypot(max(u,0),max(v,0),max(w,0))+min(max(u,v,w),0)-r};
export const cil=(x,y,z,r,h,q=0)=>{const u=hypot(x,z)-r+q,v=abs(y)-h+q;return hypot(max(u,0),max(v,0))+min(max(u,v),0)-q};
export const cap=(x,y,z,a,b,ra,rb=ra)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz));return hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-mix(ra,rb,t)};
/* tubo por una lista de puntos [x,y,z,r]; k suelda los tramos */
export const tubo=(x,y,z,P,k=0)=>{let d=9;for(let i=1;i<P.length;i++)d=U(d,cap(x,y,z,P[i-1],P[i],P[i-1][3],P[i][3]),k);return d};
export const toro=(x,y,z,r,q)=>hypot(hypot(x,z)-r,y)-q;
/* sólido de revolución: perfil [[r,y],...] de abajo arriba */
export const torno=(x,y,z,P)=>{const r=hypot(x,z);let d=1e9,dentro=false;const Q=[[0,P[0][1]],...P,[0,P[P.length-1][1]]];for(let i=0,j=Q.length-1;i<Q.length;j=i++){const [ax,ay]=Q[i],[bx,by]=Q[j],ex=bx-ax,ey=by-ay,wx=r-ax,wy=y-ay,L=ex*ex+ey*ey,t=L?clamp((wx*ex+wy*ey)/L):0;if(!(ax===0&&bx===0))d=min(d,hypot(wx-ex*t,wy-ey*t));if((ay>y)!==(by>y)&&r<(bx-ax)*(y-ay)/(by-ay)+ax)dentro=!dentro}return dentro?-d:d};
/* repite n veces alrededor de y: devuelve [x,z,i] con la pieza mirando a +z */
export const rueda=(x,z,n,f=0)=>{const p=2*PI/n,a=atan2(x,z)-f,i=Math.round(a/p),b=a-i*p,r=hypot(x,z);return[sin(b)*r,cos(b)*r,i]};
export const gira=(a,b,t)=>[a*cos(t)-b*sin(t),a*sin(t)+b*cos(t)];
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)&65535)/65535};
export const ruido=(x,y,z)=>{const a=floor(x),b=floor(y),c=floor(z),s=t=>t*t*(3-2*t),u=s(x-a),v=s(y-b),w=s(z-c),L=mix;return L(L(L(h3(a,b,c),h3(a+1,b,c),u),L(h3(a,b+1,c),h3(a+1,b+1,c),u),v),L(L(h3(a,b,c+1),h3(a+1,b,c+1),u),L(h3(a,b+1,c+1),h3(a+1,b+1,c+1),u),v),w)*2-1};
/* piedra trabajada: golpes de cincel y desgaste */
export const cincel=(x,y,z,k=.006)=>k*(ruido(x*9,y*9,z*9)*.9+ruido(x*23+5,y*23,z*23)*.45);
/* f(x,y,z) → distancia · color(x,y,z) → [r,g,b] 0..1 · caras: triángulos finales */
export function esculpe(nombre,{f,caja:[lo,hi],celda:c,caras,color,ao=.12,plano,tintas,acaba}){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/c)+3),o=lo.map(v=>v-c),B=8,val=new Map(),key=(i,j,k)=>i+n[0]*(j+n[1]*k);
  const at=(i,j,k)=>{const q=key(i,j,k);let v=val.get(q);if(v===undefined){v=f(o[0]+i*c,o[1]+j*c,o[2]+k*c);val.set(q,v)}return v};
  const vert=new Map(),P=[],idx=[],celdas=[];
  for(let bk=0;bk<n[2]-1;bk+=B)for(let bj=0;bj<n[1]-1;bj+=B)for(let bi=0;bi<n[0]-1;bi+=B){const m=f(o[0]+(bi+B/2)*c,o[1]+(bj+B/2)*c,o[2]+(bk+B/2)*c);if(abs(m)>B*c*1.6)continue;
    for(let k=bk;k<min(bk+B,n[2]-1);k++)for(let j=bj;j<min(bj+B,n[1]-1);j++)for(let i=bi;i<min(bi+B,n[0]-1);i++){let s=0;const v=[];for(let q=0;q<8;q++){const w=at(i+(q&1),j+(q>>1&1),k+(q>>2));v.push(w);if(w<0)s|=1<<q}
      if(s===0||s===255)continue;let x=0,y=0,z=0,t=0;for(let a=0;a<8;a++)for(const b of[a|1,a|2,a|4])if(b!==a&&(s>>a&1)!==(s>>b&1)){const u=v[a]/(v[a]-v[b]);x+=mix(a&1,b&1,u);y+=mix(a>>1&1,b>>1&1,u);z+=mix(a>>2,b>>2,u);t++}
      vert.set(key(i,j,k),P.length/3);P.push(o[0]+(i+x/t)*c,o[1]+(j+y/t)*c,o[2]+(k+z/t)*c);celdas.push([i,j,k])}}
  const quad=(a,b,d,e,inv)=>{const w=[a,b,d,e].map(q=>vert.get(q));if(w.some(q=>q===undefined))return;inv?idx.push(w[0],w[1],w[2],w[0],w[2],w[3]):idx.push(w[0],w[2],w[1],w[0],w[3],w[2])};
  for(const [i,j,k] of celdas){const a=at(i,j,k)<0;
    if(j&&k&&a!==(at(i+1,j,k)<0))quad(key(i,j,k),key(i,j-1,k),key(i,j-1,k-1),key(i,j,k-1),a);
    if(i&&k&&a!==(at(i,j+1,k)<0))quad(key(i,j,k),key(i,j,k-1),key(i-1,j,k-1),key(i-1,j,k),a);
    if(i&&j&&a!==(at(i,j,k+1)<0))quad(key(i,j,k),key(i-1,j,k),key(i-1,j-1,k),key(i,j-1,k),a)}
  const g=(x,y,z,e)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),d=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,d)||1;return[a/l,b/l,d/l,l/(2*e)]};
  const V=new Float32Array(P);for(let q=0;q<V.length;q+=3)for(let it=0;it<2;it++){const d=f(V[q],V[q+1],V[q+2]),h=g(V[q],V[q+1],V[q+2],c*.3),s=clamp(d/max(h[3],.4),-c*.6,c*.6);V[q]-=h[0]*s;V[q+1]-=h[1]*s;V[q+2]-=h[2]*s}
  let cen=null,I32=new Uint32Array(idx);const total=I32.length/3;
  if(caras&&total>caras){/* con tintas, el color cuenta al simplificar: los bordes entre telas, piel o plumas conservan sus aristas */
    let K=null;if(tintas){K=new Float32Array(V.length);for(let q=0;q<V.length;q+=3){const w=color(V[q],V[q+1],V[q+2]);K[q]=w[0];K[q+1]=w[1];K[q+2]=w[2]}}
    const [r,e]=tintas?MeshoptSimplifier.simplifyWithAttributes(I32,V,3,K,3,[tintas,tintas,tintas],null,caras*3,.08,[]):MeshoptSimplifier.simplify(I32,V,3,caras*3,.08,[]);I32=r;console.log(nombre.padEnd(16),total,'→',r.length/3,'error',e.toFixed(4))}else console.log(nombre.padEnd(16),total);
  const re=new Map(),pos=[],nor=[],col=[],rug=[],ix=[];let ct=0;
  for(const v of I32){
    /* triángulo a caballo entre dos tintas: se queda entero con la de su centro, en vez de un degradado sucio */
    if(tintas&&ct%3===0){const T=[0,1,2].map(q=>I32[ct+q]),W=T.map(q=>color(V[q*3],V[q*3+1],V[q*3+2]));let dm=0;for(let a=0;a<3;a++)for(let q=0;q<3;q++)dm=max(dm,abs(W[a][q]-W[(a+1)%3][q]));
      cen=null;if(dm>.45){const m=[0,1,2].map(q=>(V[T[0]*3+q]+V[T[1]*3+q]+V[T[2]*3+q])/3);cen=color(...m)}}
    ct++;const kv=cen?v+'|'+cen.map(q=>Math.round(q*20)).join():v;let w=re.get(kv);if(w===undefined){w=pos.length/3;re.set(kv,w);const x=V[v*3],y=V[v*3+1],z=V[v*3+2],h=g(x,y,z,c*.8);pos.push(x,y,z);nor.push(h[0],h[1],h[2]);
      /* oclusión: cuánto se aleja la superficie al avanzar por la normal; queda grabada en el color */
      let s=0,t=0;for(let i=1;i<=5;i++){const l=ao*i/5,w2=1/i;s+=w2*clamp(f(x+h[0]*l,y+h[1]*l,z+h[2]*l)/l);t+=w2}const k=mix(.34,1.06,s/t),q=cen||(color?color(x,y,z):[1,1,1]);{const w=q.map(u=>clamp(u*k));col.push(...(acaba?acaba(w):w))}
      /* rugosidad: los cantos y lo que sobresale están pulidos por el roce; en los huecos se junta polvo y pátina */
      const E=ao*.4,lp=(f(x+E,y,z)+f(x-E,y,z)+f(x,y+E,z)+f(x,y-E,z)+f(x,y,z+E)+f(x,y,z-E)-6*f(x,y,z))/E;rug.push(clamp(.55+.45*(1-clamp(s/t))-.42*sst(.35,1.6,lp)+.3*sst(-.25,-1.4,lp)+.09*ruido(x*4/ao*.12,y*4/ao*.12,z*4/ao*.12)))}
    ix.push(w)}
  return{nombre,pos,nor,col,rug,ix}}
