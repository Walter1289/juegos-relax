/* carga.js — carga de los juegos 3D: barra de avance y paso directo entre el río y la cabaña.
   Va en <head>, sin defer: si vienes caminando del otro juego, el telón ya está puesto antes de que se pinte la portada.
   Uso: <script src="../shared/carga.js" data-k="rio|casa" data-t="../shared/three-X.js" data-n="bytes de app.js,bytes de three">
   Descarga app.js y Three.js contando bytes (0–60 %), ejecuta app.js (60–90 %) y termina cuando el juego avisa que ya dibujó (CARGA.listo). */
(function(){
  var D=document,me=D.currentScript,K=me.getAttribute('data-k'),N=(me.getAttribute('data-n')||'1,1').split(',').map(Number),T=me.getAttribute('data-t'),L='es';
  function lee(k){try{return localStorage.getItem(k)}catch(e){return null}}
  var l=lee('rio3d-lang');if(l==='en'||l==='ja')L=l;
  var X={rio:{es:'Preparando el río',en:'Preparing the river',ja:'川を準備しています'},casa:{es:'Preparando la cabaña',en:'Preparing the cabin',ja:'小屋を準備しています'},
    aCasa:{es:'Subes la colina hacia la cabaña…',en:'Walking up the hill to the cabin…',ja:'丘をのぼって小屋へ…'},aRio:{es:'Sales por la puerta hacia el sendero…',en:'Stepping out onto the hill path…',ja:'戸口から丘の小道へ…'},
    arma:{es:'Ya casi: dando forma al paisaje…',en:'Almost there: shaping the landscape…',ja:'もうすぐです：景色を整えています…'},armaC:{es:'Ya casi: encendiendo los faroles…',en:'Almost there: lighting the lanterns…',ja:'もうすぐです：灯りをともしています…'},
    mal:{es:'No se pudo cargar. Revisa tu conexión y toca para reintentar.',en:'Could not load. Check your connection and tap to retry.',ja:'読み込めませんでした。接続を確認し、タップして再試行してください。'}};
  /* ¿se llega caminando desde el otro juego? Las marcas las leen y las borran arrival.js y llegada.js */
  var llega=K==='rio'?lee('rio3d-arrive')==='templo'&&lee('rio3d-camino')==='1':lee('tomo-llegada')==='templo';
  var css=D.createElement('style');css.textContent='.cgb{height:6px;border-radius:9px;background:rgba(90,70,45,.24);overflow:hidden}.cgb i{display:block;height:100%;width:100%;border-radius:9px;background:#a8382f;transform:translateX(-100%);transition:transform .3s linear;will-change:transform}'+
    '#cgp{display:flex;flex-direction:column;gap:7px;color:#5a4e40;font:500 .84rem system-ui,sans-serif;font-variant-numeric:tabular-nums}#cgo{position:fixed;inset:0;z-index:99;background:#14100d;color:#e8d9b4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:600 1rem Georgia,"Hiragino Mincho ProN",serif;text-align:center;padding:24px;transition:opacity 1.1s ease}'+
    '#cgo b{font-size:3.4rem;font-weight:600;line-height:1.2}#cgo .cgb{width:min(56vw,220px);margin-top:14px;height:3px;background:rgba(232,217,180,.16)}#cgo .cgb i{background:#d9a95a}html.cg-espera #go,html.cg-espera #go2{opacity:.45;pointer-events:none}';
  D.head.appendChild(css);
  var fill=null,txt=null,pct=0,hecho=false,ov=null;
  function barra(){var b=D.createElement('div');b.className='cgb';b.setAttribute('role','progressbar');b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100');fill=b.appendChild(D.createElement('i'));return b}
  function pone(v,ms){if(v<pct)return;pct=v;if(!fill)return;/* solo transform: sigue moviéndose aunque el hilo principal esté armando la escena */
    fill.style.transition='transform '+(ms||300)+'ms '+(ms?'cubic-bezier(.1,.6,.3,1)':'linear');fill.style.transform='translateX('+(v*100-100)+'%)';fill.parentNode.setAttribute('aria-valuenow',Math.round(v*100));
    if(txt&&!ms)txt.textContent=X[K][L]+'… '+Math.round(v*100)+' %'}
  function telon(quien){if(ov)return ov;ov=D.createElement('div');ov.id='cgo';ov.setAttribute('role','status');var b=D.createElement('b');b.textContent=quien==='casa'?'家':'寺';var t=D.createElement('div');t.textContent=X[quien==='casa'?'aCasa':'aRio'][L];ov.append(b,t,barra());(D.body||D.documentElement).appendChild(ov);return ov}
  function abre(){hecho=true;pone(1);if(!ov)return;var o=ov;ov=null;o.style.pointerEvents='none';setTimeout(function(){o.style.opacity=0;setTimeout(function(){o.remove()},1200)},120)}
  window.CARGA={llega:llega,pone:pone,abre:abre,
    /* el juego ya dibujó: se puede entrar. Llegando a pie el telón sigue hasta que arrival.js o llegada.js lo abren */
    listo:function(){if(llega){pone(.94,9000);return}if(hecho)return;hecho=true;pone(1);D.documentElement.classList.remove('cg-espera');setTimeout(function(){var p=D.getElementById('cgp');if(p)p.remove()},420)},
    /* salir caminando hacia el otro juego: mismo telón a los dos lados, sin portada en medio */
    sale:function(url){var o=telon(/cabana/.test(url)?'casa':'rio');o.style.opacity=0;o.style.transition='opacity .7s ease';requestAnimationFrame(function(){requestAnimationFrame(function(){o.style.opacity=1})});setTimeout(function(){location.href=url},760)}};
  addEventListener('pageshow',function(e){if(e.persisted&&ov)location.reload()});   /* «Atrás» tras salir caminando: la página vuelve con el telón puesto */
  if(llega)telon(K);else D.documentElement.classList.add('cg-espera');
  D.addEventListener('DOMContentLoaded',function(){
    if(ov&&D.body)D.body.appendChild(ov);
    if(!llega){var go=D.getElementById('go');if(go){var p=D.createElement('div');p.id='cgp';txt=p.appendChild(D.createElement('div'));p.appendChild(barra());go.parentNode.insertBefore(p,go)}}
    pone(Math.max(pct,.01))});
  var rec=[0,0],tot=N[0]+N[1];
  function baja(u,i){return fetch(u).then(function(r){if(!r.ok)throw 0;if(!r.body||!r.body.getReader)return r.arrayBuffer().then(function(){rec[i]=N[i];pone(.6*(rec[0]+rec[1])/tot)});
      var R=r.body.getReader();return (function sig(){return R.read().then(function(q){if(q.done){rec[i]=N[i];return}rec[i]=Math.min(N[i],rec[i]+q.value.length);pone(.6*(rec[0]+rec[1])/tot);return sig()})})()}).catch(function(){})}
  function mal(){if(txt){txt.textContent=X.mal[L];txt.style.cursor='pointer';txt.onclick=function(){location.reload()}}else if(ov){ov.children[1].textContent=X.mal[L];ov.onclick=function(){location.reload()}}}
  Promise.all([baja('app.js',0),baja(T,1)]).then(function(){function va(){pone(.6);requestAnimationFrame(function(){pone(.9,7000);if(txt)txt.textContent=X[K==='rio'?'arma':'armaC'][L];requestAnimationFrame(function(){setTimeout(function(){var s=D.createElement('script');s.type='module';s.src='app.js';s.onerror=mal;D.body.appendChild(s)},30)})})}
    if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',va);else va()});
})();
