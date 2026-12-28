/* Prueba de arranque por juego: carga la página, entra al juego, avanza unos fotogramas y verifica
   (1) cero errores de consola/página, (2) lienzo con contenido (no en blanco), (3) estado del juego válido.
   Uso: node tests/boot.js [carpeta-del-sitio] [es|en|ja ...]   (por defecto: la raíz del repo, los 3 idiomas) */
const {chromium}=require('playwright');
const path=require('path'),http=require('http'),fs=require('fs');
const SITE=path.resolve(process.argv[2]||path.join(__dirname,'../..'));
const LANGS=process.argv.slice(3).length?process.argv.slice(3):['es','en','ja'];
const IGN=/fonts\.(googleapis|gstatic)|net::ERR|Failed to load resource|favicon|serviceWorker|sw\.js/i;
const GAMES=[
  {name:'menú',path:'index.html',probe:async p=>({ok:(await p.locator('a.card').count())===4,info:'4 tarjetas'})},
  {name:'río 2D',path:'rio/index.html',go:'#go',settle:1500,probe:async p=>{const s=await p.evaluate(()=>window.__jr&&window.__jr.state());return {ok:!!s&&s.started&&s.dist>=0,info:JSON.stringify(s)}}},
  {name:'cabaña 2D',path:'cabana/index.html',go:'#go',settle:1500,probe:async p=>{const s=await p.evaluate(()=>window.__jr&&window.__jr.state());return {ok:!!s&&s.started,info:JSON.stringify(s)}}},
  {name:'río 3D',path:'rio3d/index.html',go:'#go',settle:1500,probe:async p=>{
    await p.evaluate(()=>__r3d.sim(60,.05));const d=await p.evaluate(()=>({dist:__r3d.P.dist,t:__r3d.P.t,fin:Number.isFinite(__r3d.P.px)&&Number.isFinite(__r3d.P.pz)}));return {ok:d.fin&&d.dist>0,info:JSON.stringify(d)}}},
  {name:'cabaña 3D',path:'cabana3d/index.html',go:'#go',settle:1500,probe:async p=>{const s=await p.evaluate(()=>window.__cab?({started:window.__cab.started,repaired:Object.keys(window.__cab.state.repaired||{}).length}):null);return {ok:!!s&&s.started===true,info:JSON.stringify(s)}}},
];
async function canvasVar(p){
  const png=await p.screenshot();const b64=png.toString('base64');
  return p.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();const c=document.createElement('canvas');c.width=im.width>>2;c.height=im.height>>2;const g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);
    const d=g.getImageData(0,0,c.width,c.height).data;let m=0,n=d.length/4;for(let i=0;i<d.length;i+=4)m+=d[i]+d[i+1]+d[i+2];m/=n*3;let v=0;for(let i=0;i<d.length;i+=4){const x=(d[i]+d[i+1]+d[i+2])/3-m;v+=x*x}return Math.sqrt(v/n)},b64);
}
/* los juegos 3D son módulos ES: file:// los bloquea, así que se sirve la carpeta por http en un puerto libre */
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(SITE,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
(async()=>{
  await new Promise(k=>srv.listening?k():srv.once('listening',k));
  const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  let fail=0,total=0;
  for(const g of GAMES.filter(g=>!process.env.ONLY||process.env.ONLY.split(',').includes(g.name)))for(const lg of LANGS){
    total++;const errs=[];const p=await b.newPage({viewport:{width:900,height:560}});
    p.on('pageerror',e=>errs.push('pageerror: '+e.message));
    p.on('console',m=>{if(m.type()==='error'&&!IGN.test(m.text()))errs.push('console: '+m.text().slice(0,140))});
    await p.addInitScript(l=>{try{localStorage.clear();localStorage.setItem('rio3d-lang',l)}catch(e){}},lg);
    let res={ok:false,info:''};
    try{
      await p.goto('http://localhost:'+srv.address().port+'/'+g.path);await p.waitForTimeout(1500);
      if(g.go){await p.click(g.go,{timeout:20000});await p.waitForTimeout(g.settle||1000)}
      res=await g.probe(p);
      const sd=await canvasVar(p);if(sd<4){res.ok=false;res.info+=' · pantalla casi uniforme (σ='+sd.toFixed(1)+')'}
    }catch(e){res={ok:false,info:'excepción: '+e.message.split('\n')[0]}}
    const good=res.ok&&!errs.length;if(!good)fail++;
    console.log((good?'OK   ':'FALLA')+' '+g.name.padEnd(10)+' '+lg+(good?'':'  '+res.info+' '+errs.slice(0,3).join(' | ')));
    await p.close();
  }
  await b.close();srv.close();
  console.log(fail?`\n${fail}/${total} pruebas fallaron`:`\nTodas las pruebas de arranque pasaron (${total})`);
  process.exit(fail?1:0);
})();
