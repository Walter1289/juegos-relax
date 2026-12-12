/* fiesta-id.js — qué festividad decora el castillo hoy (capa decorativa, independiente de la estación). Una sola a la vez: nunca se mezclan.
   Para probar: ?fecha=08-14 o localStorage rio3d-fecha = "08-14" (el mismo mecanismo del calendario). */
const V=[['shogatsu',[12,28],[1,7]],['hanami',[3,20],[4,12]],['kodomo',[4,25],[5,6]],['tanabata',[7,1],[7,8]],['obon',[8,12],[8,16]],['tsukimi',[9,12],[10,3]],['momiji',[11,10],[12,1]]];
export function fiestaId(){
  let m,d;try{const q=new URLSearchParams(location.search).get('fecha')||localStorage.getItem('rio3d-fecha');if(q&&/^\d{1,2}-\d{1,2}$/.test(q)){[m,d]=q.split('-').map(Number)}}catch(e){}
  if(!m){const n=new Date();m=n.getMonth()+1;d=n.getDate()}
  const v=m*100+d;
  for(const [id,a,b] of V){const x=a[0]*100+a[1],y=b[0]*100+b[1];if(x<=y?(v>=x&&v<=y):(v>=x||v<=y))return id}
  return null}
