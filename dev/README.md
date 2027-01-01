# Fuentes (respaldo)
- `src2d/rio`, `src2d/cabana`: juegos 2D en módulos ES (esbuild → un solo fragmento HTML con `template.html`).
- `rio3d-src/rio/*`, `rio3d-src/cabin/*`: Río 3D y Cabaña 3D en módulos ES; `ux.js`, `pause.js`, `i18n.js`, `audio*.js` compartidos.
- `tests/boot.js`: prueba de arranque por juego (es/en/ja). `build2d.sh`, `build3d.sh`, `sync.sh`: compilación y publicación.
Las rutas de los scripts asumen /home/claude; ajusta si se clona en otro lado.
- `style.js` también reúne lo compartido de animación y rendimiento: `windify()`/`windTick()`/`gustAt()` (viento único para la vegetación de ambos juegos, en el sombreador de vértices) y `bake()` (funde mallas estáticas por material para bajar llamadas de dibujo).
- El lanchero (`rio/boat.js`) usa brazos de dos huesos con cinemática inversa; la canoa, el farol y los faroles del porche se mueven con muelles/péndulos, no con senos fijos.
- Pescadores (`rio/scenery.js`), patos y garzas (`rio/fauna.js`, `rio/lm-parts.js`) siguen la escala y el estilo del lanchero. En la cabaña, la estructura fija y cada objeto reparable se funden con `bake()` al construirse; las mallas marcadas con `S()` (oclusores) y las manchas quedan sueltas.

### Agua, ondas y ranas (Río 3D)
- `rio/ripples.js`: las ondas son trenes de anillos (cresta clara / valle oscuro) con contorno irregular, instanciadas en **una** llamada de dibujo. `spawnRipple(x,z,size,life,amp)`.
- `rio/shore.js`: `laceTex` (encaje de espuma en mosaico) lo comparten la estela (instanciada, se deshace por erosión), la espuma de la orilla y la de las rocas. Las ondas de proa nacen a lo largo del rumbo.
- `rio/env.js`: el agua deforma su dominio con `cloudTex` (vetas que serpentean) y tiene rachas de viento (`gu`) y rizado por lluvia (`ruf`).
- `rio/frogs.js`: ranas en ~30 % de las rocas (`mkFrog`, `updateFrog`); saltan si la canoa pasa a menos de `r+4.6` m y vuelven cuando se aleja 55 m. Sonido `A.croak`.
- Velocidad de la canoa: remada 2.34 y corriente .99 (10 % menos que antes).

### Vegetación orgánica y pirotecnia de la aldea
- `style.js`: `lumpy` (bultos de follaje irregulares), `tierGeo` (pisos de conífera con falda en zigzag), `trunkGeo` (tronco curvo con raíces y ramas), `sprayGeo` (penacho de hojas de bambú), `tuftGeo` (mata de hierba). Los usan `rio/props.js`, `cabin/world.js` y `cabin/terrain.js`.
- `rio/moments.js`: los fuegos salen de tierra tras las casas de la aldea (`festVillage`), suben con estela (~1,2 s), estallan a 13–20 m y se apagan en 1,5 s (2 s el sauce dorado). Tipos: peonía, anillo, sauce. Respetan la profundidad (los tapan árboles y montes) y el agua refleja cada estallido (`fwP`/`fwC` en el shader del agua).

### Estructuras y sitios orgánicos (Río 3D)
- `rio/lm-parts.js`: `roofGeo`/`hipRoof` (tejado japonés cóncavo con esquinas levantadas; `roof()` lo usa, así que templo y pagoda lo heredan), `torii` myōjin (vigas curvas `beamGeo`, cuñas, placa, opción `water`/`rope`), `rockGeo`/`rock` (roca con estratos), `fallGeo` + `fallMat` (cortina de cascada abombada, velos que aceleran, espuma), risco de `farCabin` con estratos.
- `rio/lm-build.js`: puente (pilas con tajamar hasta las vigas), aldea (tejados de paja/teja, postes, engawa, celosías, arco-torii), sakura (troncos curvos, copas irregulares), camino a la cabaña (losas irregulares, matas, torii de entrada), cascada (rocas, repisas, helechos, ondas al pie vía `g.userData.fall`), casa de té, estanque de lotos (instancias de `padM`/`lotM`).
- `rio/dragon.js`: cuerpo de 10 lados con vientre de placas, cresta de llamas, patas redondas con garras, cabeza con hocico, astas y bigotes; se mece con `dragonU` (shader). `world.js: clearAt` despeja árboles a su alrededor.
- `sw.js`: VERSION v92. Acordarse de subirla en cada publicación.

## Bajar a tierra a meditar (rio/visit.js)
Desde la primera vuelta cerrada (`vueltas()` en lightmsg.js: cuenta vueltas con o sin linternas) aparece un botón al pasar por la aldea, el templo y la casa de té.
Cada lugar deja en `g.userData.visit` su tipo, las vistas (`ref` + `eye`/`look` en coordenadas locales) y lo que se anima (faroles de la plaza, campana y mazo, vapor del té).
visit.js detiene la canoa (STILL), mueve la cámara con un fundido, muestra frases sin prisa y activa `A.zen(kind)` (cuencos, campanillas y koto suelto; el tambor calla).
Acciones: encender los ocho faroles de la piedra ceremonial, tocar la campana (`A.gong`), tomar té y cambiar entre sala y galería. Prueba: `/home/claude/shots/vis.js`.

## Ornamentos y más paradas (rio/lm-deco.js)
lm-deco.js reúne piezas japonesas reutilizables (pinturas en lienzo `paintTex`, biombo, montante, armadura, hogar irori, ikebana, pino niwaki, tsukubai, cerca de bambú, chōchin, fūrin, cojín, musgo, velas, soporte de espadas).
Las vistas de una parada pueden ser más de dos (`views[i].label` es el texto del botón para pasar a la siguiente) y llevar acción propia (`act`: 'rake' | 'lord').
Castillo: torre, jardín seco del patio alto (la arena cambia de trazo al rastrillar) y salón del señor en el 2.º piso de la torre (entre los zócalos macizos del lote; no bajar al 1.º: sus cajas de madera tapan el suelo).
`visit.furin` = campanillas que se mecen; `act2:'furin'` añade el botón para tocarlas (puente, y galerías del samurái y la casa de té).

- **Pergamino de sellos** (`sellos.js` + `sello-art.js`): las 11 estampas se pintan con Canvas 2D (pincel de ancho variable `st`, árbol recursivo, aguadas `blob`, grano de papel). `pintaSello(canvas,t,nivel)`: nivel = vueltas selladas (1 tinta y sol, 2 acentos rojos y pájaros, 3 aguadas y sello de firma). El pergamino es un rollo horizontal con desplazamiento; se pinta una estampa por fotograma al abrir. Ojo: el CSS global pone `canvas{position:fixed}`, por eso los lienzos del rollo fuerzan `position:static`.

- **Logotipo / iconos**: `pintaLogo` (en `sello-art.js`) dibuja la canoa con farol, el río, el sol y la rama. `dev/tools/logo.html` lo compone sobre papel y `node dev/tools/logo.js` exporta `icons/*.png` (necesita Playwright y un servidor en la raíz); después conviene reducirlos a paleta para que pesen poco.

- **Paleta de tinta y papel** (portada, menús, ajustes y avisos de los cuatro juegos): papel `#ece2cc`/`#f3ebd9`, tinta `#2a231c`, apagado `#6b5e4f`, filete `#b9a47c`, acento rojo `#c5463b` (texto sobre rojo `#f6efe1`), velo `rgba(226,215,192,a)`. Las variables `--bg/--panel/--ink/--muted/--lamp/--line` conservan el nombre. Río 2D no se recompila con `build.sh`: su paleta se cambió directamente en `rio/index.html` (y en `src2d/rio/template.html`).

- **Papel más oscuro con grano** (cuidado de la vista): fondo `#dccfb1`, panel `#e6dabf`, apagado `#5a4e40`, filete `#a8926a`, rojo `#a8382f`, velo `rgba(205,192,162,a)`. La textura es `--grain` (SVG con `feTurbulence`: grano + fibra) y se aplica con una regla común a `body`, paneles, menús y `[role=dialog]`. Ojo: esa regla usa `background-image!important`; si un elemento tiene un degradado como fondo hay que excluirlo y añadir `var(--grain)` como capa (caso de `#start`).
- **Colisiones** (`rio/collide.js`): desvío suave contra estructuras fijas. Cada lugar declara `g.userData.obs` en coordenadas locales: círculo `[x,z,r]` o caja `[x0,x1,z0,z1]` pegada a una orilla. Zona blanda de 1,7 m que empuja de lado (hacia el río si el obstáculo está junto a la orilla); al tocar, saca la canoa y le quita algo de velocidad. Las piedras ya tenían su propio empuje en `scenery.js`. Los pescadores (`updateFarBoats`) se apartan solos y nunca mueven la canoa. Pruebas: `shots/col.js`, `col2.js`, `fb.js` (gancho `__r3d.farBoats`).

## Santuario del bosque de bambú (rio/lm-nara.js)
El sendero del bambú ya no termina en un claro: sube por una escalinata de piedra con musgo (dos tramos y un descanso con komainu), pasa dos torii de madera envejecida con doble viga y llega a una terraza con una choza-santuario de techo de paja, haisen con suzu, linternas y cedros, a la manera de los santuarios escondidos de Nara. El shishi-odoshi quedó junto al camino.
`world.js: bambooPath(k)` calcula el trazado (`lay`: escalones, descanso, terraza) a partir del terreno de detrás —la terraza se alza hasta quedar sobre él (3,6–7,5 m)— y `bambooClear` despeja el bambú en toda la franja. `lm-nara.js: buildNara` devuelve `surf(x,z)` (altura caminable: rampa continua sobre los tramos, sin saltos) que `lm-build.js` pasa como `walk.yf(x,z)`; `visit.js` ahora llama `yf(x,z)`.
- Santuario, segunda parte: el botón de acción del bambú depende del sitio (`visit.js: ctx8`, puntos `d.spots`): cascabel (suzu, `A.suzu`) junto al haisen, campana de bronce (`A.kane`, torre `kaneTower`) a un lado de la terraza y flauta en el resto. La neblina (`mistSprites`) crece con `env.night`. El agua nunca calla: `A.brook(on,d,pan)` mantiene un arroyo continuo mientras estás en el lugar —más fuerte y por el lado de la fuente al acercarte (`d.water`)—, con gotas sueltas.
- Embarcadero del bambú: en lugar del primer torii, un muelle pequeño de madera envejecida (`lm-nara.js: pier`) con faroles y estandartes 竹林 como los de otros sitios; el recorrido a pie empieza en su punta (`pts[0]`) y `surf` devuelve la altura de la cubierta. Es obstáculo para la canoa (`userData.obs`). El torii al pie de la escalinata sigue.
- Claro del embarcadero: `bambooClear` abre un claro frente al muelle (también para los juncos de la orilla, en `terrain.js`) y allí hay tres farolas de piedra con halo amplio: un par junto al muelle y una guía mayor entre rocas y musgo, para verlas de noche y con niebla desde el río; entre ellas se alcanza a ver el torii de la escalinata.

- Jardín de la casa del samurái (`rio/lm-yashiki.js: jardinYashiki`, llamado desde `lm-build.js` tipo 3; referencia: templo Kyorinbo en otoño): tapiz de musgo que sigue el terreno (malla con color por vértice, `noMerge`), montículos y peñascos con musgo, camino de losas con cuerda y estacas, cuatro farolillos bajos con halo, seis arces rojos y dorados entre los cerezos (esquivan sus troncos), alfombra de hojas y pétalos (`InstancedMesh`, `userData.keep`) que se posa sobre los montículos, y baranda baja en la galería. El tejado pasa a teja rojiza (`0x7a4640`). Sustituye a las cinco piedras sueltas del camino.

- Claro y paseo en la casa del samurái: `gladeCut` quita los cerezos del centro y `clearAt` (world.js) los árboles y arbustos del terreno en el claro. `jardinYashiki` devuelve la zona caminable (`rects` en unión: jardín, patio, escalones, galería, sala; más `holes`/`boxes` y `yf` que sigue el terreno y la rampa de los escalones). La primera vista de la visita empieza en la orilla; `visit.js` admite `walk.rects` y `walk.indoorAt`. La cerca del patio tiene la puerta más ancha.

- Casa del samurái, ajustes: la visita tiene tres vistas (jardín a pie, sala, galería) con su propia etiqueta en el botón de vista (antes la tercera no tenía texto y congelaba el juego); sin hojas de estrella ni estandartes ni banco rojo: mojones de piedra (sekihi) con el nombre en la entrada y peñascos con musgo en su lugar.

### Clima por estación (Río 3D)
- `season.js`: cada estación tiene `wx` (duración de lluvia y pausa, intensidad máxima, niebla extra, atenuación de luz, aviso). Invierno usa `snow:1`.
- `rio/weather.js`: en invierno la lluvia se sustituye por 1500 copos (`Points` con sprite suave, deriva lateral, ocultos en interiores); no hay ondas en el agua. En las demás estaciones sigue la llovizna: primavera suave y frecuente, verano corta y escasa, otoño larga, fría y con más niebla.
- `audio-rio.js`: `setRain(r,snow)`: con nieve solo queda un siseo muy suave y no suenan gotas.
- Paisaje de invierno: suelo y orillas casi blancos (`gk .94`), sombras azuladas en vez de flores doradas (`terrain.js`), copas, pinos, arbustos y sombrillas en tonos nevados (`season.js`, `props.js`). El jardín de sakura sigue rosado.

### Clima por estación (Cabaña 3D)
- `cabin/estacion.js`: registro de colores (terreno, hierba, arbustos, árboles, rocas, llanura lejana) que se mezclan en vivo hacia el tinte de la estación al cambiarla: otoño cálido, invierno nevado (camino y orilla menos cubiertos). Usa `seasonNow()` de `story.js`.
- `cabin/fx.js`: con el tejado reparado, invierno = 700 copos suaves; primavera/otoño/verano = llovizna (verano más ligera, otoño más densa). `audio.js`: `A.snow` hace el sonido del techo un siseo muy suave con el subtítulo "Nieve sobre el tejado".

## Templo de la campana (Río 3D)
`rio/lm-tera.js` añade al templo una terraza ajardinada al lado opuesto de la pagoda: jardín verde con estanque de koi (senderos de losas, azaleas, arces, islote con farol, malecón, ranas que saltan y la acción de dar de comer a los koi), sala de meditación (tatami, shoji, tokonoma, incienso, campanillas), jardín de arces y musgo con estanque, pila de loto de bronce, puerta con tejas, muros blancos y techo artesonado en el campanario. Vistas: jardín (a pie) → sala → mirador de la pagoda → campanario. Los colores de los arces siguen la estación elegida al cargar.
`rio/lm-dojo.js` (junto a la pagoda): galería de tiro con arco con blanco sobre montículo (acción «Tensar el arco», flechas que vuelan y quedan clavadas), ruedo de paja, postes de golpeo, armero y estandartes. El suelo de tierra sigue el relieve. Además: peces koi en el estanque (no en invierno), puestos de amuletos y tablillas votivas en la plaza, y la sala de meditación enciende sus shoji al anochecer.
`rio/lm-torii.js`: el torii sobre el agua gana dos islotes de musgo con parejas de faroles, vallas rojas junto a los postes, piedras de paso desde la orilla izquierda, nenúfares, juncos, un sauce llorón y bruma. El centro (|x|<4,5) sigue libre para pasar en canoa.
`rio/lm-cascada.js`: la Cascadita de musgo pasa de ser una elevación a un barranco con dos saltos, poza turquesa, riachuelo que cruza un puente curvo hasta el río, y una ruta de pasarelas y escalinatas de madera con faroles y musgo. Es visitable (kind 6): empieza en el mirador alto, se baja caminando, hay vistas en el puente y en el malecón de la poza, con acciones «Lanzar una piedrita» y «Mojarte los pies». Se mantienen la roca sagrada con soga, la espuma, la bruma y las ondas al pie del riachuelo.

## Ruido procedural (`noise.js`, Río 3D y Cabaña 3D)
- CPU: `gn` (gradiente/Perlin con hash entero), `fbm`, `ridge` (crestas), `warp` (dominio deformado) y `patch` (color por zonas para arboledas). Todo determinista y sin `Math.random`.
- GPU: `noiseTex` (256², repetible; r fbm, g crestas, ba pendiente) llega a todos los materiales desde `fogfx.js`. `natural(mat,{amp,bump,far,rock,sk})` da manchas y ondulación de luz por píxel al suelo y a las rocas; los toon con textura reciben una aguada amplia que oculta la repetición. `WNGLSL` es el ruido del agua, sin `sin()`.
- `world.js: relief` sube y baja las lomas solo a más de 34 m de la orilla y a más de 62 m de cada lugar: los sitios conservan su terreno exacto. `vn` se queda como está porque de él depende la posición de todo.
- En la cabaña, los lomos de `ground()` empiezan lejos de la casa, del camino y del río.

## Relieve (`relieve.js`, normal mapping)
- Cada textura de madera, tablas, corteza, roca, piedra, teja, paja y cantera (`hewn`) genera su mapa de normales desde su propio dibujo (claro = alto, oscuro = hondo), leído antes de las aguadas. Se asigna solo: cualquier `MeshToonMaterial` cuyo `map` sea una de esas texturas recibe `normalMap`. Fuerza por material en `REL`.
- Las bandas toon ven solo el 30 % de la normal con relieve (`BANDA`); el resto entra como luz continua según el sol/luna y el cielo. Así no se ensucian los bordes de las bandas.
- `lm-parts.js: bx/cyl` sin opciones reconocen madera y piedra por color (`kindOf`) y les ponen textura con UV en metros y la veta a lo largo de la pieza. Para dejar una pieza lisa, pasar `{}` como opciones.
- Follaje, hierba y tela van sin relieve a propósito (rendimiento). La muralla del castillo tampoco: usa su propio sombreador sin UV.

## Rugosidad, brillo y humedad (`relieve.js`)
- three no da especular al toon: `brillo()` lo añade dentro de `RE_Direct_Toon`, así respeta sombras y luces puntuales. La rugosidad por píxel va en el alfa del mapa de normales (rango por material: `REL[..].r`).
- `acabado(m,color)` marca LACA o METAL por color exacto de paleta (`LACAS`, `METALES`); lo llaman `MT` (Río) y `mat` (Cabaña). Un rojo o dorado nuevo que deba brillar se agrega ahí.
- Humedad: `mojar(dt,lluvia)` mueve `MOJ.x` (se moja en ~15 s, seca en más de 1 min); en invierno queda en 0. `MOJ.y` es la línea de agua (franja húmeda en rocas y pilotes), `SECO`+`MOJ.z` la caja bajo techo de la cabaña.
- `farolesCerca()`: los halos no son luces; los 4 más cercanos a la cámara (< 30 m) dan reflejo cálido con fundido. `optimizeLM` guarda sus posiciones en `userData.halos`.
- El brillo tiene tope y se apaga entre 28 y 75 m para que nada titile (WCAG 2.3.1).
- Después de actualizar three: si cambia el texto de sus sombreadores, `must()` lanza un error al arrancar en vez de fallar en silencio.

## Oclusión ambiental (`oclusion.js`)
- Sin SSAO: cada lugar se voxeliza (celda .5 m; cabaña .14 m), se difumina y se sube como `Data3DTexture` de 1 byte. El sombreador toon lee dos puntos delante de la superficie (contacto y amplio) y oscurece hacia un tono frío. Un volumen activo a la vez (`AO.P.x` es el fundido).
- Se calcula con un generador, 3 ms por fotograma, cuando el lugar ya está armado. `disposeLM` lo libera (`aoSuelta`). En la cabaña, `applyVisuals` pide rehacerlo (`aoCambio`).
- Quedan fuera: castillo (otro sombreador), instancias, transparentes y `noMerge`. El suelo bajo los árboles se oscurece en el color del vértice (`terrain.js`).
- El canal azul del mapa de normales guarda cavidades; la z de la normal se reconstruye.
- `?medir=1` en Río 3D (`rio/medir.js`): cuatro escenas con resolución alta fija y resumen para copiar. El almacenamiento queda en solo lectura (script en `index.html`).

## Niebla volumétrica (`niebla.js`) y sombras suaves (`sombras.js`)
- `nieblaVol(ro,rd,L)` integra la densidad en tres tramos del rayo (una lectura de `noiseTex` por tramo), con caída por altura. La usan los materiales (`fogfx.js`), el agua, el cielo, las montañas y los macizos (`conNiebla`): si se agrega algo grande con `fog:false`, sumarla ahí o se verá recortado. `NV.A` = densidad, altura, tiempo, cobertura (0 jirones, 1 pareja). `weather.js` la gobierna por hora, zona y lluvia; `cabin/sky.js` la asienta en el valle.
- `nvFarol`: integral cerrada de la luz de los faroles sobre el rayo. Los 16 sprites de bruma del Río ya no se crean (`MS=0`).
- Sombras del Río: mapa de 1024 que sigue al jugador, redibujado 1 de cada 5 fotogramas (`sombrasPaso`). Los árboles proyectan con `silueta()`, mallas mínimas que solo existen para el mapa. Los lugares proyectan al fundirse (`proyecta`). El agua lee el mismo mapa (`SHU`). Canoa y personas solo reciben. El castillo no participa.
- Filtro de 5×5 (9 lecturas) en lugar del muestreo con grano de three; la sombra también enfría la luz ambiental (`AO.P.w`).
- En calidad baja las sombras se apagan. El primer mapa se dibuja siempre: three enlaza mal la textura vacía.
- Cabaña: la luz principal recorre el frente a lo largo del día; el mapa se rehace solo cuando cambia el ángulo.

## Rendimiento y translucidez
- Llamadas de dibujo: `optimizeLM` y `bake(g,{col:true})` funden piezas que solo difieren en color (`firma`, `colorAVertice`, `enBlanco` en `style.js`); el color va por vértice. Los materiales `nat` quedan aparte. Lo que está detrás de la niebla no se dibuja (`userData.solido`, linternas, pescadores, libélulas).
- El mapa de sombras del Río se rehace solo si el sol giró ~0.12°, la cámara se alejó 7 m o cambió el terreno (tope: 90 fotogramas).
- Calidad automática (`extras.js`): `X.fx()` 2 todo, 1 sin oclusión, brillo ni niebla cercana, 0 además sin sombras. Baja efectos antes que resolución (umbral ~49 fps) y sube al revés. Detecta equipos limitados a 30 fps y no recorta en vano. Para capturas o mediciones comparables, fijar calidad alta (`rio3d-q`=`hi`).
- Medir llamadas y costo por categoría antes de optimizar: el terreno y los lugares lejanos pesaban más que las sombras.
- `translucidez.js`: `hoja(material,k)` marca follaje (define `TRANSL`); el sol o la luna lo atraviesan a contraluz. Dirección y fuerza en `SSS`, color en `SSC` (`rio/env.js`, `cabin/sky.js`).
- `?medir=2`: diagnóstico del amanecer a 3×; repite la escena quitando una pieza cada vez (niebla, sombras, halos, agua, cielo, follaje, terreno) y da ms por fotograma y tiempo de CPU. Sirve para decidir qué optimizar con datos de la GPU real.

## Reflejo planar y agua (`reflejo.js`)
- `espejo()` dibuja la escena desde la cámara reflejada (plano cercano oblicuo) a ≤ 130 mil píxeles, 1 de cada 3 fotogramas (4 en calidad media, apagado en baja; 4 en el valle de la cabaña). El agua lo lee con `conReflejo()`; donde no hay nada (alfa 0) queda el cielo analítico `skyRefl`.
- El destino lleva `isXRRenderTarget`: sale en sRGB como el lienzo y no se compilan programas nuevos. Al actualizar three, comprobar que siga así (`renderer.info.programs.length` no debe duplicarse).
- Un solo plano a la vez: el río (y=0) o el estanque a menos de 17 m (`g.userData.plano`, lista de mallas de agua del lugar). Al cambiar de plano se funde a cero.
- Capa 1 = se ve en el juego y no en el espejo (`sinEspejo`, `layers.set(1)`): cielo, agua, ondas, lluvia, nenúfares, viñeta. Nunca ponerla a una luz: cambia el número de luces y recompila todo.
- `agua(orilla,hondo,{op,onda,flujo})`: material para estanques, pilas, cuencos y arroyos. Está en caché y `disposeLM` no lo libera (`userData.comp`).
- Viñeta y papel ya no son capas CSS con mezcla: son un rectángulo al final del dibujo (`veloQuad` en `style.js`). La niebla del follaje va por vértice (`NV_VERT`) y cada macizo tiene una sola bruma.
- `?medir=2` compara por parejas (con todo / sin la pieza), tres vueltas intercaladas, y da la diferencia con su rango: el teléfono se calienta y una sola pasada en orden engaña.

## Cáusticas (`caustica.js`)
- Textura de 256×256 calculada al arrancar: ~260 mil rayos refractados por una superficie ondulada en mosaico (`crea`). `caus(p)` devuelve la luz respecto a su media, así no cambia la exposición; lejos, los mipmaps la llevan a cero.
- Fondo: río (`rio/env.js`, con arena visible cerca de la orilla) y `agua()` en estanques y pilas (`red` = escala de la red; más alta cuanto más pequeña el agua).
- **Solo bajo el agua** (v159). Antes también subían a cascos, rocas y pilares; se quitó: confundía la madera y la piedra. Lo que está fuera se ilumina con sol, cielo, faroles y sombras.
- `causeRio` ajusta una cúbica al cauce alrededor de la cámara para saber en el sombreador la distancia a la orilla; `causeEstanque` la cambia por un círculo. `causticas` fija la fuerza según sol, luna, lluvia y bruma, y se mueve más lento con movimiento reducido.

## Texturas PBR de vegetación y suelo (`pbr.js`)
- Ocho capas de 256×256 en un `DataArrayTexture` (hoja, aguja, musgo, hierba, arena, roca, flor, corteza). Cada capa se arma como un montón de piezas en un mapa de alturas; de ahí salen normal (rg), oclusión (b) y tono/rugosidad (a). El color lo sigue poniendo el material o la instancia: el tono medio es .5.
- `veg(material,capa,metros)` activa la capa (defines `VEG`, `VEG_L`) y quita el `map`. Sin UV: proyección por el eje dominante en metros, antes del viento. `VEG_A` + atributo `aCapa` elige la capa por vértice (parasoles: tronco y copa en una malla). Una copa rosada cambia sola de hojas a flores.
- Una lectura por píxel (`textureGrad`, porque la proyección salta de eje). Sustituye a las dos que hacía `tex('leaf')`.
- Suelo y rocas: `natural()` añade hierba/arena (atributo `aSue`: 0 hierba, 1 arena) o roca de cerca, y lo apaga con la distancia. `nieve:1` usa solo grano suave.
- `tex('rock')` y `tex('bark')` se generan ahora con `celda()` (Worley) y ruido, no con trazos.
- `Material.clone()` no copia los defines: al clonar un material de planta, copiarlos a mano.

## Recorte de vértices y de composición (v153)
- Plantas grandes y juncos tienen versión lejana (`LEJ`, a más de 42 m): misma silueta y material, vértices soldados. `cullInstances` reparte y `sube()` envía a la GPU solo las instancias visibles.
- `lienzo.js`: contexto WebGL opaco. No usar `backdrop-filter` en nada que quede sobre el juego: obliga a desenfocar el lienzo en cada fotograma, y `?medir` no lo ve porque oculta la interfaz.
- El espejo del agua no cae en el mismo fotograma que el mapa de sombras.

## Mallas esculpidas (`escultura.js`, `rio3d-src/esculpido/`)
- Las piezas se tallan fuera del juego como funciones de distancia (`piezas.mjs`), se extraen a cientos de miles de triángulos y se simplifican (`sdf.mjs`, meshoptimizer). Cada vértice guarda la normal de la talla fina y su oclusión. Resultado: `escultura-datos.js` (generado; no editar).
- Rehacer: `node dev/rio3d-src/esculpido/esculpir.mjs [pieza,pieza]` y después `build.sh`. `caras` = triángulos finales, `celda` = detalle de la talla.
- Usar: `pon(grupo,'farol',material,x,y,z,escala,giro)`; en un `Batch`, `bt.malla(talla('shachi'),escala)`. Clonar `talla()` antes de transformarla.
- Piezas: farol, jizo, babero, armaRojo/armaNegro/armaOro, campana, giboshi, oni (remate de cumbrera de `hipRoof`), shachi, dragon (cabeza).
- Sillares del castillo (`ishigaki`) y escamas del dragón se tallan en código, con azar propio.
- `optimizeLM` conserva los índices: los vértices compartidos se calculan una vez.

## Rugosidad en todo (v155)
- Tallas: `aRug` por vértice (canto pulido = baja, hueco = alta), calculada al esculpir; define `RUG`. `optimizeLM` la conserva. `Batch.mesh` la deduce del color para castillo y dragón.
- `LACA` y `METAL` ya no son uniformes: el ruido en metros los marca con zonas opacas. `PATINA` (campanas) pone cardenillo donde no llega el roce.
- Vegetación: cada capa de `pbr.js` tiene su rugosidad (`RC`), modulada por el tono y el hueco. Usa el mismo lóbulo que `brillo()` y respeta la sombra.
- Suelo (`natural`): orilla húmeda, guijarros y charcos de lluvia (`nCha`, solo en terreno casi llano). Rocas: `nRug` desde la capa roca.

## Dispersión atmosférica (`atmosfera.js`)
- Rayleigh + Mie + ozono integrados en la CPU en una tabla 48×32 (rumbo respecto al sol × altura), dos filas por fotograma; entera solo si la hora salta. `skyBase` la lee con `cieloAtm`, así que sirve al cielo y a su reflejo.
- Se mezcla con la paleta (`atK.x`, menos al alba y al ocaso, nada de noche) y acerca `env.hor/top/fog` a la física. Por eso `atmosfera()` va justo después de `setEnv`.
- `AEREA`: perspectiva aérea por canal (el azul se dispersa antes) en `fogfx.js` y en el agua. `atK.y` = densidad.

## Simulación de ondas (`ondas.js`)
- Ecuación de onda en la CPU, 160×160 celdas de 16 cm, a paso fijo de 1/60 s; la GPU recibe pendiente (rg) y altura (b). Esponja en el borde; orillas y piedras reflejan (`tierraEn` en `main.js`).
- `empuja(x,z,r,f)` mete energía. `spawnRipple` la usa si cae en la rejilla; si no (lejos o calidad baja), dibuja el anillo de siempre.
- El brillo directo del agua casi no sigue estas ondas a propósito: con lluvia sobre el camino de luna titilaría. Si se suben las fuerzas, volver a medir destellos.

### Tirones: trabajo repartido (`traza.js`, `calienta.js`)

- **Causa encontrada**: al entrar un lugar en el radio de 340 m se armaba, fundía, compilaba y subía a la GPU entero en uno o dos fotogramas (hasta 264 ms aquí). Ahora `obraLM` (en `rio/lm-build.js`) es un generador: cada `yield` es un punto donde puede parar. Los jardines, el templo, la cascada, el bambú, el dragón y el castillo también son generadores.
- `calienta(g,op)`: antes de sacarlo a escena compila sus programas (`compileAsync`) y sube texturas y mallas de una en una. Con `op.prisa` (inicio, saltos, a menos de 175 m) se termina de golpe.
- `avanza(gen,nombre)` reparte **un único presupuesto de 4 ms por fotograma** entre terreno, lugares, dragón y oclusión; antes cada uno gastaba 3–5 ms por su cuenta y se sumaban.
- Al añadir piezas a un lugar: `yield;` entre bloques. No dentro de funciones flecha.
- `marca(nombre)` anota trabajos ocasionales. `?medir=3` compara por parejas el porcentaje de fotogramas tarde (>21 ms) con y sin cada pieza, y qué marca los precede.

## Personajes y animales esculpidos (`persona.js`, `esculpido/seres.mjs`)

- Cada pieza que se mueve por su cuenta se talla aparte y **en el mismo sistema local que tenía la pieza vieja**, así que las animaciones (cinemática inversa, respiración, nado, salto) no cambian. Personas, koi, pato y rana miran a −z; la garza a +z.
- `persona.js` arma al lanchero para la canoa, la cabaña, los pescadores y las manos del taller. Ojos y cejas son mallas sueltas porque parpadean.
- **Tintas**: en estas tallas el color guardado (rojo, verde, azul) dice cuánta tinta 1, 2 y 3 lleva cada vértice. `tinta(pieza,[c1,c2,c3],opciones)` las cambia por la paleta: con un solo pato tallado salen macho, hembra y patitos.
  Opciones: `mate` (0 pulido, 1 sin brillo: algodón, plumón), `espejo` (lado izquierdo), `tela:[vueltas,rep/m]` (coordenadas para la trama), `sc`, `pos`.
- Al esculpir con `tintas:` el color pesa en la simplificación y los triángulos a caballo entre dos tintas toman la del centro: bordes limpios sin texturas.
- `junta([...])` une tallas con piezas sencillas (ojos de la rana) en una malla con color y rugosidad.
- Sin esculpir todavía: gente de las fiestas del castillo (de lejos; tallarlas sumaría unos 90 mil vértices), aves en vuelo, libélulas, zorro y búho visitantes.

## Canoa: madera y sombras propias (`sombrabote.js`, v159)

- Textura `cedro` (`style.js`, 512 px): anillos de crecimiento, fibras, nudos y juntas finas. La usan la canoa y los botes de pescadores.
- La canoa se mueve cada fotograma y el mapa de sombras no, así que su sombra se calcula: rayo hacia la luz en el sistema de la canoa contra la silueta del casco, el cuerpo y el sombrero.
  `BOTE 1` = interior (bordas + lanchero), `BOTE 2` = lanchero (solo sombrero), y `sombraCasco()` en el agua. La fuerza es la misma que la del mapa (`SHU.shK`).
- Si cambia la forma del casco en `rio/boat.js` (`bw`, `sheerH`, `keelY`, `ZS`, `ZB`), hay que cambiar `boW`, `boH`, `k` y `boU`.

## Puntos en el espejo y calidad automática (v160)

- three calcula el tamaño de `THREE.Points` con la altura de la pantalla, también al dibujar en el espejo (mucho más bajo): salían ~5 veces más grandes. `puntos(material)` en `reflejo.js` los encoge durante ese dibujo (luciérnagas, fuegos artificiales).
  Pétalos, hojas, nieve y salpicaduras llevan `sinEspejo`: a su tamaño real miden menos de un píxel del espejo y parpadearían.
- Calidad automática (`extras.js`): empieza según la cantidad de píxeles (tope 1,9 millones), por debajo de 27 fps baja efectos y nitidez a la vez, y recuerda en `rio3d-auto` lo que aguantó ese tamaño de pantalla.
- `?medir=3` da milisegundos además de porcentaje tarde, y compara 2×, 1.5×, 1.25× y los tres niveles de efectos. Fuerza calidad alta: no es el ritmo de una partida normal.

## Reflejo solo de lo cercano y prueba para tableta (v161)

- Las montañas (`massifs` y las del horizonte) llevan la capa 1: no entran en el espejo. Además `espejo(...,lejos)` desvanece el reflejo entre el 55 % y el 100 % de esa distancia (130 m en el río); más allá el agua devuelve solo cielo.
- `?medir=4`: parejas con y sin cada pieza a 1.5× en amanecer, templo y aldea. «Todo oculto» da el costo fijo que no depende del dibujo.

## Arquitectura procedural (`rio/casas.js`, v162)

- Cada casa sale de una semilla y seis pasos: solar en tramos (`K` = 1.45 m) → oficio → armazón → fachadas por tramo → tejado → enseres. Oficios en `OFICIO`; piezas de fachada en `PZ`; enseres en `VIDA`; reparto por orilla en `REPARTO` y `PLANTA`.
- Para añadir una pieza: función en `PZ` con `(F,b,c)`; `F` es el grupo del tramo (x a lo largo, z hacia fuera), `b` el lote de detalle (Batch) en el mismo marco.
- Detalle por distancia: lo grande se funde con el lugar; lo menudo va en una malla por casa (`g.userData.finos`) que solo se dibuja a menos de 46 m y no entra en el espejo.
- Papeles, celosías y mostradores son un solo atlas pintado (`ATLAS`): sin geometría por listón. Texturas nuevas: `kawara` (teja), `cal` (enlucido), `namako` (zócalo de almacén).

## Saltos de agua (`rio/salto.js`, `flujo.js`, v162)

- **Mapas de flujo** calculados, no pintados: `mapaCortina` suelta 2600 gotas que esquivan `salientes()` (las mismas piedras que se ven); `mapaPoza` y `mapaArroyo` suman fuente, desagüe y piedras. `fluye()` arrastra el ruido en dos fases que se relevan.
- `agua(...,{mapa:{k,t,esc}})` activa la corriente en cualquier estanque o arroyo; `k` es la clave de caché.
- `bruma()` y `salpica()`: mallas instanciadas animadas enteras en la GPU. `saltoPaso()` les da tiempo y luz, y recorta su número según la calidad y «menos movimiento».
- `H()` en `world.js` hunde el terreno bajo la poza: antes asomaba en algunas vueltas.


## Lotes: menos órdenes de dibujo (`lotes.js`, v163)
- La medición del iPad (`?medir=4`) sigue el mismo orden que las llamadas a la GPU por fotograma, no el de los píxeles. Es una correlación: la confirma la fila «Separar los lotes».
- `lotes.js` agrupa por acabado (`firma` + sombras + orden) las mallas pequeñas y opacas en un `THREE.BatchedMesh`. La malla original sigue en la escena, se anima y se oculta igual; su `layers.test` devuelve `false` mientras el lote la dibuja. `sincroniza` corre en `scene.onBeforeRender`, una vez por pasada (juego, espejo).
- Un lote solo actúa con 5 piezas o más a la vista (`MIN`); con menos, sus tablas cuestan más que dibujarlas sueltas. Quedan fuera: geometría de más de 4200 vértices, transparencias con textura, materiales con sombreador propio, escala negativa y `userData.noLote`.
- Los halos (`spr`) van en una malla instanciada. `?sinlotes` lo apaga todo; en pruebas, `__r3d.lotesOn(false)`: la imagen debe quedar igual.
- Espejo: sin koi, libélulas ni ranas, y sin lugares a más de 160 m. Plantas con cero copias: `visible=false`.
- `?medir=4` indica versión y dibujos por escena.

## Rocas y monumentos por reglas (`rio/rocas.js`, `rio/monumentos.js`, v164)
- `forma(r,seed,{tipo,sy,det,agua})`: estratos → fracturas (tres familias de planos) → desgaste (norma p: `p` alto = arista viva) → `pinta` (capas, juntas, liquen, algas bajo el agua, nieve) → `manto` (musgo recortado por su línea exacta). Tipos: `penasco`, `canto`, `monolito`, `laja`.
- `roca(padre,r,color,x,y,z,seed,o)` es la vía normal; `rock()` de `lm-parts.js` la usa (verdes y blancas siguen siendo cojines de musgo y nieve). `ROCM`/`MUSM` son compartidos (`userData.fijo`: `fundeLM` no los suelta).
- `sagrada(padre,roca,y,rad,n)`: soga de tres cabos ceñida al contorno real de la piedra y papeles en zigzag. `malSoga` y `shide` sirven sueltos.
- `patina(grupo,{edad,seed,alto})`: envejece laca, piedra y madera solo con color por vértice. `tourou(...,'yukimi')`: farol bajo de tejado ancho.
- `updateOrilla`: peñascos de orilla cada ~84 m, lejos de los lugares; seis conjuntos hechos al arrancar.

## Nacimiento de la cascada (`rio/world.js`, `rio/lm-cascada.js`, v165)
- `H()` levanta una loma detrás del salto (`LOMA`): meseta en pendiente que se derrama a los lados y se funde con las colinas. `alza.v` guarda los metros que añadió la última llamada a `H`, para decidir color y árboles por la altura de antes.
- El arroyo (`arroyoZ`) brota de una peña en x=62, baja por la loma y se asoma al borde. En su eje el terreno es liso a propósito: la malla es de 2,6 × 3 m y una zanja no se dibujaría.
- `arraiga` alarga hacia abajo toda roca grande hasta enterrarla; `cima` coloca una roca por su punto más alto.

## Detalle por campos de distancia (`sdf.js`, v165)
- `texSDF`: distancia a las fracturas en dos escalas (Voronoi exacto, con zonas intactas). Se lee en la capa «roca» de `pbr.js` (`ROCA_SDF`): corte, canto vencido y hueco oscuro, y se apaga cuando un píxel cubre más de 13 cm.
- `bordes()` da a cada caja de `bx` el atributo `aBor` (posición en la cara y medias medidas, en metros). Con él: canto gastado y, si la media anchura es negativa, sillería. `fundeLM` lo escala y activa el define `SDF`.

## Olas de Gerstner (`olas.js`, v165)
- Cuatro trenes; unos 9 cm de valle a cresta en el centro, cero en la orilla. `ola()`/`olaN()` en el sombreador y `olaY()` en JS son la misma cuenta: canoa, linternas, patos, botes y nenúfares (`define OLA`) suben con la ola. El nivel medio baja para que ninguna cresta pase de y=0.
- `mallaAgua`: anillos alrededor de la cámara; más allá de 62 m, pocos triángulos.
- «Menos movimiento»: 45 % de la altura.

## Mapeo tonal (`tono.js`, v165)
- Función `tono()` en espacio de pantalla al final de cada sombreador: sin niebla en `colorspace_fragment`, con niebla al final de `fog_fragment`. Hombro que conserva el color, contraste suave, contención de saturación y tinte de sombras y luces. `espejo()` lo apaga para no aplicarlo dos veces. `?sintono` lo quita. En la cabaña está apagado.

## Sonda de tableta (`rio/sonda.js`, v166)
- `?medir=4` ya no compara el ritmo de la pantalla (saltaba de 16 a 33 y a 50 ms, el chip cambia de velocidad y las compilaciones del arranque caían en la primera escena). Espera a que no haya obras ni programas pendientes (`obrasPend`), y cronometra cada dibujo vaciando la cola con `readPixels`. Cinco parejas por pieza: mediana y margen. Un ahorro menor que su margen no cuenta.
- Con datos de v165, juntar órdenes de dibujo (lotes) no bajó los tiempos del iPad: lo que más respondió fue la resolución.
- `calienta` cede con `yield 'espera'` mientras la GPU compila; `avanza` lo deja para el fotograma siguiente en vez de girar 4 ms.
- Calidad automática: empieza con un máximo de 1,5 Mpx (antes 1,9).

## Refracción y dieta de geometría (`sumergido.js`, v167)
- **Lecho** (`SGGLSL.lecho`): dentro del sombreador del agua. `refract` con 0,75, dos pasos hasta `honda()` (la misma curva que `H0`), guijarros, bolos, arena y algas; Beer-Lambert por canal. `suP.w` lo enciende. El suelo del Fresnel baja de 0,26 a 0,07 donde se ve el fondo.
- **Sumergido** (`sumergido()`): capa 2, misma cámara, recorte oblicuo bajo y=0, unos 220 mil píxeles. Se apuntan objetos con `sumerge(o, alcance)`: carpas, rocas del río y remos. Sin nada cerca no se dibuja. `window.__sinRfr` lo apaga en pruebas. Solo con efectos altos.
- El ruido `wn()` del agua pasó a textura (`wv()`).
- La sonda de v166 mostró que el espejo (14 ms con 130 mil píxeles) y unos 8–14 ms del dibujo eran geometría. `planta()` mete los juncos de un lugar en `cullInstances`, con versión lejana desde 26 m; el terreno se dibuja por franjas (`setDrawRange`); `plantasEspejo` deja en el espejo solo plantas y terreno a menos de 125 m y en versión ligera. `cadencia`: el espejo se rehace cada 3 a 6 fotogramas según lo lejos que esté la orilla.
- `dev/tests/destellos.js <sitio>`: porcentaje de pantalla con más de 3 destellos por segundo.

## Follaje de hojas, cerezos crecidos y castillo ligero (`follaje.js`, `rio/cerezo.js`, v168)

- **Follaje instanciado**: pinos, copas, sombrillas, arbustos y arces son un núcleo oscuro de pocos triángulos más hojas en cometa (4 vértices, 2 triángulos), sin recorte por transparencia. `aHoja` = fase + palanca: el viento mueve la punta de cada hoja y el núcleo queda quieto (define `HOJA` en `windify`). Cada planta tiene versión lejana con menos hojas y más grandes.
- **Cerezos**: `esqueleto()` crece por colonización del espacio; grosor por regla de vasos; racimos, pétalos y flores de cinco pétalos en las ramas finas. Dos árboles (semillas 11 y 29), instanciados en el bosque, el jardín de sakura y el castillo con `cerezos(par,lista)`.
- **`aCapa` = 7 (corteza)** no toma el color de la planta: el tronco no cambia con la estación.
- **`Batch` con índice** (4 vértices por cuadrilátero) y `ishigaki` con sillería de `sdf.js` en lugar de bloques modelados: el castillo pasa de 470k a 199k vértices.
- `aBor.z` = 99 significa «sin datos»; las medias anchuras reales deben quedar por debajo de 98.

## Meta de 30 cuadros parejos y poda de capas (`extras.js`, `capas.js`, v169)

- **Calidad automática**: antes perseguía 60 fps y, en una tableta que no llega, terminaba quitando sombras y reflejo. Ahora la meta es 30 parejos con el paisaje completo. Escalera: nitidez hasta 1,25× → efectos finos → 1,1× y 1× → al final sombras y reflejo. La oclusión solo se va en el último nivel.
- **Ritmo**: entre 17 y 33 ms por cuadro se dibuja uno de cada dos (`X.salta`); en la vuelta que se salta se mira una valla de la GPU (`X.valla`) para saber si sobra tiempo y volver a subir.
- **Fuera los lotes** (`lotes.js`): en el iPad ayudaban 1–2 ms en v166 y nada en v168 (−1 a 0 ms, dentro del margen); no compensan su complejidad. Hay más órdenes de dibujo que antes (Amanecer 130 → ~250). **Fuera la rugosidad fina** por ruido: cambiaba el 0,1 % de los píxeles.
- **Más barato**: oclusión con lectura de un solo nivel; brillo hasta 48 m; faroles con alcance de 11 m.
- **`?sin=relieve,brillo,sdf,oclusion`** apaga capas para comparar; `?medir=4` las mide por separado.

## Lancha del viajero, caminar erguido y sin relieve (`rio/lancha.js`, v170)

- **`rio/lancha.js`**: casco de cinco tablones traslapados por banda, cuadernas, piso de tablas, roda curva, popa con marco y equipaje. Cuatro mallas con color por vértice; el desgaste (gris del sol, línea de agua, verdín, roces, tabla cambiada, parche de cobre) se pinta ahí. `sombrabote.js` repite las curvas `bw`, `sheerH` y `keelY`: si cambian, hay que cambiarlas en los dos sitios.
- **Caminar**: ojos a 1,72 m del piso en todas las visitas (`PIE` en `visit.js`, medido con `dev/tests/altura.js`), un paso cada 0,72 m. Se llega de pie; solo tras 14 s quieto, o al hacer algo sentado, baja la vista.
- **Relieve de texturas**: fuera del Río (la Cabaña lo conserva). Cada textura aporta solo su rugosidad media (define `BRI`), así faroles y lluvia siguen brillando.

## Agua siempre transparente, fuego y casa de té (`rio/fuego.js`, `rio/lm-te.js`, v171)

- **Transparencia del agua**: el fondo y las cáusticas solo se dibujaban con efectos en nivel 2 y la calidad automática bajaba a 1 a los pocos segundos. Ahora siguen en el nivel 1, y la escalera agota la nitidez (hasta 1×) antes de quitar efectos.
- **`rio/fuego.js`**: `llama`, `vela`, `vapor` (planos que giran hacia la cámara, forma por ruido) y `BRASA`. Materiales compartidos. Los usan `irori` y `shokudai` en todos los lugares. Sin destellos (0 % de zonas con más de 3/s).
- **`rio/lm-te.js`**: interior completo de la casa de té. `interior(h,sel)` pone el define `DENTRO`: luz ambiente cálida multiplicada por el color de cada pieza (sustituye a los `emissive` sueltos) y permite fundir casi todo. También la usa la casa del jardín de sakura.
- Bajo techo (`S.indoor`), el fuego y las lámparas alumbran también de día.

## Versiones 0.x y tirones cascada → casa de té (V 0.172)

- **Numeración**: el juego está en desarrollo; la versión pasa a `0.NNN` (`VERSION = 'v0.172'` en `sw.js`). `build.sh` la copia al menú y a la sonda.
- **Causa de los tirones**: al asomar un lugar, el primer uso de cada programa consulta todos sus uniformes de golpe (~20 programas en un cuadro). `calienta.js` lo hace ahora de uno en uno antes de mostrarlo. El bambú y el follaje lejano se preparan al empezar (`previa` en `main.js`).
- `R.debug.checkShaderErrors` solo está activo en local: los registros de programa esperan a la GPU.
- **Obras más finas**: cascada, casa de té, bambú, templo, puente y casa del jardín ceden el paso más a menudo; `fundeLM` une las mallas por partes (`une`); los mapas de corriente y la oclusión se calculan por filas.
- **Ritmo**: con más de un cuadro largo de cada doce se fija en 30, y espera más antes de volver a probar 60.
- Pruebas: `dev/tests/pasos.js <sitio> "[6]"` (pasos largos al armar un lugar) y `dev/tests/tramo.js <sitio>` (recorrido con las llamadas a la GPU que más tardan).

## Faroles de la plaza y de la calle (V 0.173)

- **`rio/farol.js`**: `Acopio` junta caras planas con UV en metros y color por vértice (prismas, listones, tornos). Cada farol se arma una vez y se repite; las piezas se funden en cuatro materiales (piedra, madera, tejuela, bronce).
- **Plaza** (`farolPlaza` + `papelPlaza`): seis caras, basa de piedra, ménsulas, celosía y tejado de tejuela. El papel sale de dos lienzos (`map` de día, `emissiveMap` al trasluz). El ideograma corresponde a la sombra que aleja ese farol y sigue el orden de `SOMBRAS` en `visit.js`: si cambia uno, cambiar `KJ`.
- **Calle** (`farolCalle`): cuatro caras, versión ligera. `globo`/`globoMat`: farol plegable con gajos, usado por `chochin` y las casas. `altar` y `banco`: ofrendas y bancos de la plaza.
- **`glowMat`** desvanece los halos que quedan a menos de medio tamaño de la cámara: el de 46 m de la aldea se cortaba en línea recta contra el suelo de la plaza.

## Fase 1 de rendimiento: no dibujar lo invisible (V 0.174)

- **Plan en cuatro fases**: 1) quitar lo invisible (hecho); 2) abaratar cada píxel; 3) niveles por equipo; 4) emparejar la calidad de las bajadas (taller, dojo y pagoda primero). Tope por vista: unas 150 órdenes y 300 mil triángulos.
- **`rio/cerrado.js`**: cuartos sin vista afuera. La vista lleva `solo:'ref'` (solo su grupo) o `solo:'g'` (todo el lugar). La cámara pasa a la capa 4 y `main.js` salta espejo, refracción, cáusticas, ondas, recorte de plantas y mapa de sombras. Si un cuarto gana una ventana abierta, quitarle `solo`.
- **`LEJ2`** (`rio/props.js`): tercera versión de cerezos, pinos y arbustos a más de 80 m.
- **`compacta(g,quedan)`** (`rio/lm-parts.js`): funde los grupos que se mueven enteros (campanillas, koi, ranas, flechas) y los deja sin sombra (`sinSombra`). El taller se funde aparte con `fundeLM`.
- Prueba: `dev/tests/cerrado.js <sitio> [carpeta]` compara cada cuarto con y sin recorte en ocho direcciones.

## Taller de faroles nuevo (`rio/lm-taller.js`, V 0.175)

- Primer espacio de la fase 4. Zaguán de losas (−0,22 m) por donde se camina y tarima donde trabaja el maestro (piezas de `persona.js` con canas y ropa de trabajo; respira y mueve la cabeza en `tick`).
- **Luz horneada**: `horneaLuz()` suma en el color de cada vértice lo que llega de las lámparas de `LUZ` y las manchas de `SOMBRA`. El define `CUARTO` (`oclusion.js`) anula sol y cielo, así que el cuarto se ve igual a cualquier hora y no cuesta nada por píxel. Suelo, techo y muros van en malla fina para que haya vértices donde guardar la luz. Si se mueve una lámpara, mover también su entrada en `LUZ`.
- El farol de trabajo usa la misma curva (`perf`) en el molde, los aros, el papel y la tinta.
- Costo: hasta 32 órdenes y 77 mil triángulos por vista. Solo existe en pantalla al entrar.

## Dojo del templo nuevo (`rio/lm-dojo.js`, V 0.176)

- **Terraza**: `dojoH` (`rio/world.js`) corta la ladera a ras del patio; antes el terreno enterraba el muro norte, el armero y la armadura. `clearAt` despeja los árboles hasta 58 m a lo largo de la orilla en la franja del dojo.
- Galería de tiro con tarima (se sube 30 cm: `yf`), altar, arcos, aljabas, tablillas de nombres y tambor; carril de grava; caseta con banco de arena y tres blancos; ruedo de balas de paja; armería. `boxes` añade paredes a la zona caminable.
- `bajoTecho()` usa `DENTRO` para que lo techado no quede negro. Los postes y vigas van en un solo `Acopio` (`farol.js`).
- Probar siempre los dos lados del río: `lmType(k)===5` con `hash(k,9)` a cada lado (k 4 y k 26).

## Primera medición en teléfono (`?medir=4`, V 0.174, iPhone 390×699, dpr 3)

- Amanecer / Templo / Aldea: ritmo 33 / 17 / 17 ms; dibujo 12 / 9 / 10; JS 6 / 5 / 3; espejo 5 / 4 / 5; órdenes 218 / 61 / 76.
- Casi sin píxeles aún quedan 5–8 ms de dibujo: la mitad es fija (órdenes y vértices), al revés que en el iPad. Bajar de 1,5× a 1× solo ahorra 2 ms.

## Pagoda, jardín del templo y recortes (V 0.177)

- **`rio/pagoda.js`**: pagoda de cuatro pisos (ménsulas, cabios, celosías, barandales, campanitas, aguja). La visita sube al balcón de arriba (`userData.mirador`), con el cuenco a un lado.
- **Jardín**: `dojoH` (world.js) también aterraza el jardín. Azaleas con hojas, hojas caídas una por una, losas irregulares (`laja`), baranda del malecón, lotos, galería de tablas y montantes calados. `muroTeja` (lm-dojo.js) es el muro común.
- **`bancoKoi`**: siete peces en una malla; el lomo se dobla en CPU cada cuadro, solo con la cámara a menos de 40 m.
- **Detalle por cercanía**: `detalle`/`aDetalle` separan lo menudo del dojo y del jardín; van en `userData.finos` con su radio `r` (landmarks.js). No salen en el espejo ni dan sombra.
- `bajoTecho` aclara el color en vez de usar otro material: el templo pasa de 104 mallas fundidas con `DENTRO` a compartirlas.
- Desde el río: 109 órdenes y 224 mil triángulos (V 0.175: 118 y 223 mil). Los conteos anteriores a esta versión sumaban el mapa de sombras, que no se rehace en cada cuadro.

## Animales, botes y faroles unidos (`rio/articula.js`, V 0.178)

- **`articula(g,{une,fuera,radio})`** funde las piezas de un animal o bote sin perder sus articulaciones. Cada pieza sigue en la jerarquía y se anima igual (`neck.rotation`, `arms[i].m.scale`…), pero ya no es malla: sus vértices van a una `SkinnedMesh` que lee la matriz de su pieza en una textura común de 32×32 (256 piezas como máximo; `huesos()` dice cuántas hay).
- Las matrices son relativas al grupo, un hueso por vértice. Se rehacen una vez por cuadro: `ticArticula()` en el bucle de `main.js`.
- Una pieza con `visible=false` desaparece (matriz cero). Cambiar el material de una pieza ya fundida no hace nada: lo que cambie de color o brillo debe quedar en `fuera`.
- `une` lleva todo lo opaco sin textura a un solo acabado mate. Llamarla después de `bake`, de `sinEspejo` y de `marcaBote`, y antes de `sumerge`.
- La canoa se une en `uneCanoa()`; los remos y el papel del farol quedan aparte.
- **Faroles del río** (`lanterns.js`): todos en tres dibujos por instancias (cajas, reflejos, halos). `mkLantern` sigue para la ceremonia, la visita y el farolillo del día. El reflejo ya no sale cortado sobre el agua.
- Gotas de salpicadura redondas (`gotaTex`, `shore.js`); eran cuadrados.
- Órdenes, vista de teléfono (V 0.177 → V 0.178): Amanecer 157 → 124, Templo 125 → 91, Aldea 194 → 136. Jardín del templo 200 → 144.

## Versión para lejos, puente y embarcadero (V 0.179)

- **`aligera(g)`** (`lm-parts.js`): al terminar de fundir un lugar, cada malla de más de 1500 triángulos recibe un segundo índice detrás del completo, con los vértices agrupados por celda (22 cm; 75 cm si es `VEG`) y sentido de la cara. `landmarks.js` cambia de tramo con `setDrawRange` a 100 m (vuelve a 94). Mismos vértices, mismas órdenes. `m.userData.lod={n,l,lejos}`: quien recorra el índice debe usar `lod.n` (así lo hace `oclusion.js`). `window.__lod=1` lo fuerza para compararlo.
- Dojo con la cascada vecina a la vista: 413 → 332 mil triángulos.
- **`rio/lm-muelle.js`**: `muelle()` (embarcadero tabla por tabla, pilotes con línea de agua, amarras, peldaños) y `barca()` (sampán de tablas, también en `lm-edo.js`). El piso se ajusta al terreno: la altura queda en `dk.userData.DY` y la de los ojos en `dk.userData.ojo`. El fondo interior de la barca va por encima del agua. `muelleAt` (world.js) quita juncos y nenúfares.
- **Puente** (`lm-puente.js`): tablero de 144 tablas, balaustres a plomo, pilas de sillería (`pila`), chōchin en el pabellón y hojas de arce o pétalos (`caida`). Las piezas de `Acopio` llevan `userData.sinPatina`.

## Santuario del bambú y casa del samurái (V 0.180)

- **`rio/lm-take.js`**: `escalera` y `terraza` (losas sueltas con musgo en las juntas), `pajizo` (tejado de paja por hiladas), `capilla`, `torreCampana`. `lm-nara.js` los coloca; el embarcadero es el de `lm-muelle.js`.
- **`bambuH`** (`world.js`): corta la ladera a ras de la escalinata y la terraza; antes el terreno enterraba el santuario. `bambooPath` mide con `H0` (terreno sin cortar): con `H` se llamaría a sí misma. `bambuHondo` deja que el bambú suba por detrás.
- **Cañas** (`props.js`): redondas y con nudos en textura; a más de 28 m, prisma de cuatro caras.
- **`rio/lm-buke.js`**: casa del samurái completa (tatamis sueltos, `pintura()` para las puertas, tokonoma, repisas, cielo de varillas, shoji). `papel()` sale de `lm-te.js`.
- **`aligeraTodo`** (`lm-parts.js`): el castillo también tiene versión para lejos (`obraLM` y `landmarks.js`). La distancia se mide a la caja de cada malla.

## Salón del castillo, campanario y paredes que tapan (V 0.181)

- **`visit.abre`** (`visit.js: deEspaldas`): sala con un solo vano `{ref, sala:[x0,x1,z0,z1], vano:[x0,y0,z0,x1,y1,z1]}`. Mientras el vano no entra en el recorte de la cámara, el paisaje no se dibuja (mismo mecanismo que `cerrado.js`). Casa del samurái: de ~180 a ~40 órdenes. `dev/tests/cerrado.js` lo comprueba (k 9).
- **`rio/lm-salon.js`**: salón del señor. Usa `puertas`, `tatami` y `pintura` de `lm-buke.js`; `puertas(...,[primera,total])` reparte un cuadro entre tramos separados.
- **`rio/lm-kane.js`**: `campanario` (postes, ménsulas, cabios, barandal, piso) y `ariete` (tronco colgado; `visit.js` mueve su `position.z`, reposo 2,6).
- **`petalosSuelo`** (`lm-deco.js`): pétalos sueltos bajo los cerezos del jardín y del castillo.

## Detalle por equipo y menos vértices (V 0.182)

Primera medición en iPad (`?medir=4`, V 0.180, 1180×688, dpr 2, a 1,5×), Amanecer / Templo / Aldea: ritmo 35 / 37 / 23 ms; dibujo 29 / 24 / 21; JS 7 / 7 / 3; espejo 7 / 10 / 6. Sin píxeles aún quedan 14 / 7 / 11 ms: geometría y órdenes. Bajar de 1,5× a 1× ahorra 7–8 ms.

- **`nivel.js`** (`det()`): multiplica las distancias a las que plantas, lugares, detalle menudo y animales pasan a su versión ligera. Lo mueve la escalera de `extras.js`, cuyos peldaños ahora son `[nitidez, efectos, detalle]`: a 1,5× y 1,25× primero baja el detalle y después la nitidez. `window.__det` lo fuerza.
- **`parte`** (`lm-parts.js`): las mallas grandes de un lugar se reparten en tramos de unos 28 m con índice y caja propios; comparten los vértices. Así hay recorte por cámara y versión lejana por tramo.
- **`articula`**: vértices soldados (la canoa usaba 43 mil, tres por triángulo) y versión ligera con `celda`/`lejos`.
- **`props.js`**: tercera versión (más de 80 m) también para el árbol de copa y el parasol.
- **Espejo del agua**: `lugaresEspejo` dibuja siempre los lugares aligerados; con detalle bajo se refresca un cuadro más tarde.
- Vértices por cuadro (detalle 1 antes → ahora → detalle .5): Amanecer 287 → 231 → 177 mil; Templo 329 → 243 → 239; Aldea 415 → 334 → 292.
- La sonda mide también «Detalle medio» y «Detalle bajo» y dice en qué peldaño queda el equipo al jugar.

## Ritmo parejo y transparencia intocable (V 0.183)

- **Escalera** (`extras.js`): el último efecto que se cede es 1 (sin brillo fino ni niebla cercana). El 0 —sin sombras, reflejo ni transparencia del agua— ya no lo usa ni el automático ni «Baja»; queda para pruebas (`window.__fxM=0`). Tras subir un peldaño se esperan 20 s.
- «Alta» se limita a unos 1,9 millones de píxeles (1,5× en un iPad; 2× en un teléfono). La cadencia fija de 30 vale también con la calidad puesta a mano.
- Con detalle menor de .8 el espejo alcanza 95 m en vez de 130.
- iPad, V 0.182, calidad «Alta»: ritmo 28 / 41 / 33 ms, dibujo 37 / 42 / 29. No es comparable con la V 0.180: todas las piezas salieron más caras, también las que no cambiaron (posible bajada de velocidad por calor). El efecto 1 ahorra 9 ms en el templo; el detalle por distancia, 0–3.
- **`yashH`** (`world.js`): terraza bajo la casa del samurái. Antes la cerca, el musgo y los escalones iban a la altura del piso y colgaban ladera abajo.

## Sombreador más barato y «Alta» que sabe ceder (V 0.184)

- iPad, V 0.183 (amanecer / templo / aldea, a 1,5×): ritmo 27 / 51 / 22, dibujo 41 / 43 / 18. En el templo los edificios son 22 ms y casi todo es costo por píxel; brillo y faroles, 7.
- **Brillo** (`relieve.js`, `pbr.js`): el exponente se calcula una vez por píxel y no por luz, `pow` pasa a una gaussiana con `exp2`, los faroles se resuelven en marco de mundo, y lejos (>48 m) se salta todo el bloque.
- **SDF y hojas**: `textureLod` con el nivel calculado a mano en vez de `textureGrad`; los cantos de menos de un píxel no leen textura. **Oclusión**: una transformación en vez de tres.
- La imagen no cambia (diferencia igual a la de repetir la misma foto). En el dibujado por procesador ahorra un 3 %; en una GPU real hay que medirlo.
- **«Alta»**: el tope de píxeles es solo para pantallas táctiles. Ahí, además, puede ceder dos pasos (nitidez ×.83, luego brillo fino) tras 4 s por debajo de 30; la transparencia no se toca.
- El JavaScript del templo es tan barato como el del resto (0,8 ms de simulación en pruebas): los 10 ms del iPad son probablemente espera a la GPU.

## Vista desde la torre y tramo castillo → puente (V 0.185)

- **`ALTO.k`** (`weather.js`): 1 cuando se visita un lugar a más de ~26 m de altura. La niebla empieza a 125 m y cierra a 240 (antes 19–217, y 164 con bruma), la volumétrica baja un 92 % y la aérea un 55 %. Con lluvia se abre algo menos. `ensureTerrain` centra su ventana. `PIE` (`niebla.js`) funde el pie de los macizos en la bruma.
- **Tirones**: a unos 70 m del puente empieza a armarse la aldea con su taller, el lugar más caro (≈0,8 s de JavaScript repartido). Presupuesto por cuadro en el río: 2,5 ms (antes 4).
- Pasos largos partidos: normales del terreno por filas (antes 10–14 ms de golpe), `cajaDe` con orden nativo (40 → <1), `parte` cede el paso, `volumen` sin objetos intermedios.
- Los programas de un lugar ya no se sueltan al dejarlo atrás (`usedTimes++` en `calienta.js`).
- Ojo al medir en localhost sin KHR_parallel_shader_compile: los `getProgramParameter` de cientos de ms son del navegador de pruebas.

## Templo de noche (V 0.186)

- Cerca del 85 % del costo de esa escena son píxeles; los efectos juntos son un 28 % y el resto es dibujo base. No hay una pieza única que quitar.
- **Espejo del agua**: solo se dibuja si se ve agua (`hayAgua` en `main.js`, `espejoAlaVista` en `reflejo.js`). De cara al templo: 0 en 60 cuadros (antes 15, a unos 13 ms cada uno en el iPad). Al volver la vista se rehace en ese mismo cuadro.
- **Cielo y montañas después de lo opaco**, pegados al fondo del volumen de profundidad (`gl_Position.z=w*.9999…`): lo que tapan edificios y árboles no se calcula. Orden de fondo: cielo .99999, estrellas .999985, montañas .99998–.99996.
- Luz de faroles en la niebla con una arcotangente en vez de dos; sombra tenue (<.45) con 4 lecturas en vez de 9.

### Ritmo del agua (misma V 0.186)

- **Ondas** (`ondas.js`): la pantalla muestra el estado intermedio entre los dos últimos pasos de la simulación (60 fijos), así la estela no avanza a saltos. Al correr la rejilla solo se preguntan las celdas nuevas: antes 6 ms de golpe cada 2 m.
- **Reflejo**: se busca a 18 m por el rayo que rebota y no en el punto del agua; entre un espejo y otro (3 o 4 cuadros) la imagen vieja encaja con la cámara nueva.
- **Corriente**: todas las capas de la superficie bajan hacia −z a ~0,5 m/s (antes unas subían). Olas de Gerstner a .72 de su velocidad física (antes .5), rizado ×1,45, cáusticas ×1,5.
- Medido cuadro a cuadro sobre el agua: quieto con cuadros irregulares, la variación baja de 22 % a 9 %; navegando a 30, desaparece el escalón de cada tercer cuadro.

## Piedra de cerca, halos y computadoras (V 0.187)

- En el templo, el 71 % de la pantalla está a menos de 20 m: simplificar los materiales lejanos no serviría. Se abarata lo que paga cada píxel.
- **Halos** (`glowMat`, `haloGeo`): octógonos, y el color (conversión y mapeo tonal) se resuelve por vértice; los apagados no se dibujan.
- **Todos los toon** (`tono.js`): las seis bandas de luz son una cuenta, no una textura; la luz puntual de la canoa se salta fuera de sus 22 m.
- **`rio/orden.js`**: en pantallas no táctiles lo opaco va de cerca a lejos (3–5 % en el dibujado por procesador). En iPad y teléfono no se toca: su GPU ya descarta lo tapado.
- **Sonda**: mide a 1,5× o a la nitidez de la pantalla si es menor.
- iPad, V 0.186: ritmo 27 / 34 / 23, dibujo 25 / 26 / 19.
- Laptop con Radeon integrada (0x1636), 1920×911, dpr 1, V 0.186: dibujo 44 / 62 / 50 a 1,5×; a 1× (lo que usa al jugar) unos 28 / 39 / 40. Márgenes de medida altos.
- En el dibujado por procesador, templo 1185 → 1134 y aldea 735 → 688 antes de contar el orden.

## Torii sobre el agua (V 0.188)

- `lm-torii.js` rehecho. `granTorii`: torii ryōbu con dos troncos labrados, cuatro pilares de manga con travesaños y tejadillo, doble viga curva, techo de corteza en capas, cartela por las dos caras, faroles de bronce colgados (sustituyen a un halo sin lámpara) y shimenawa con borlas. `edad` gasta el bermellón por vértice: marea, escurrimiento, verdín y sol.
- `toriiAdornos`: valla de tablillas, islotes con lajas de paso, bruma con 4 sprites en vez de 6.
- Reutilizables para garzas y lotos: `juncos`, `sauce`, `nenufares`.
- Costo: 23 órdenes (antes 24), 44 mil triángulos (antes 26 mil). Paso de construcción más largo: 14 ms en pruebas.

## Garzas y lotos (V 0.189)

- `rio/lm-ribera.js`: `canaveral` y `lotos` sustituyen a `canaveralEdo` y `lotosEdo`. Reutilizan `muelle`, `capilla`, `pajizo`, `juncos`, `sauce` y `nenufares`.
- Cañaveral: cabaña sobre pilotes, cormoranes modelados (`cormoran`, posados o secando las alas), cañizo caña por caña, bancos de limo, tronco varado. Cañas secas: 600 en vez de 900.
- Lotos: `hojaLoto`, `florLoto`, `vaina`, `lirios`, puente en arco (`arco`), pasarela en zigzag y capilla lacada (`lacar`). En otoño, hojas secas; en invierno, solo vainas. Sin halos rosados en cada flor (16 sprites menos).
- `rockAt` (`scenery.js`): ninguna roca entre 34 m antes y 20 m después de un torii.
- Costo (órdenes / triángulos del lugar): garzas 23→25–33 / 48→78–87 mil; lotos 17→17 / 22→52 mil.

## Remar y momentos entre lugares (V 0.190)

- `P.rem` (0–1) en `player.js`: sube mientras se mantiene presionado (o Espacio / ↑ / W) y baja al soltar. Lleva `P.v` de 1,2 a ~3,1; a eso se suman 0,99 de corriente. `P.br` es la fase de la palada: mueve los remos en 1.ª persona, marca la onda y el sonido (`A.paddle`).
- `rio/tramo.js`: dos momentos fijos por tramo, en `lmPos(k)+92` y `+176` (±7 m). `tipo(e)` sale de una lista de 22 que rota en cada vuelta, sin iguales seguidos. Flores de luz, garzas que cruzan, cuerda de campanillas, carpas, barquero con shakuhachi y racha de pétalos.
- Los avisos salen una sola vez (`rio3d-tramo` en localStorage). Con `?medir=` no hay momentos, para que las mediciones sigan siendo comparables.
- Costo: como mucho dos o tres dibujos más; las garzas se crean una por cuadro antes de hacer falta.
- Sin dirigir, la canoa rodea sola las piedras (`esq`) y, si algo la frena más de un segundo, se suelta hacia el centro del cauce (`P.libre`). Remando 1500 m sin tocar la dirección: 19 golpes → 3.
- Tiempos medidos entre lugares: 126 s a la deriva, 73 s remando. Entre momentos, 40–50 s y 15–30 s.
- Diagnóstico: `__r3d._tramo()`, `sitio(e)`, `tipo(e)`.

## Música y mirada con el ratón (V 0.191)

- Los temas de lugar (`temas.js`) cubrían ±250 m con lugares cada 260 m: las melodías del camino casi nunca sonaban y no había silencio. Ahora la distancia se multiplica por 2,2 (`temas()` en `audio-rio.js`) y el tema vive a ±110 m.
- Melodías de camino por hora: `r1` mañana, `r2` atardecer, `r3` noche (4 frases cada una), 4 del río y una más por lugar. Se turnan hora, lugar cercano, hora y río; la mitad de las veces una segunda frase contesta a la primera.
- `acompana` (`melodias.js`, opción `ac`): acorde partido del koto cada cuatro pulsos, solo en Río 3D. `A.espera` calla las melodías mientras toca el barquero.
- Balance: `lowshelf` a 220 Hz y realce a 1300 Hz antes de `UX.out`, más fuertes en pantallas de menos de 520 px; armónicos del bordón (`arm`).
- `RATON` y `ratonPaso` (`input.js`): el cursor marca la mirada sin presionar; al borde sigue girando; el clic en cualquier parte rema y al arrastrar dirige. Funciona también a pie y en las visitas (`RATON.pie` gira el cuerpo). Se guarda en `rio3d-raton`; un toque o el mando lo ceden.

## Tirones de la primera vez (V 0.192)

- `instr.js`: las cuerdas nuevas del koto se calculan en un hilo aparte (`abreHilo`, `ksDatos`); sin `Worker`, como antes. Tarea más larga de los temporizadores al entrar en un lugar, con la CPU frenada 4 veces: 94 ms → 14 ms. `ksDatos` no puede usar nada de fuera: su texto se copia al hilo.
- `extras.js` `X.snap`: la foto del diario se comprime con `toBlob` 400 ms después, no dentro del fotograma.
- `calienta.js`: espera a que los programas enlacen hasta 45 s (antes 4 s); `prisa` lo corta al acercarse.
- `main.js` `previa`: además de las plantas, prepara los momentos del tramo y la canoa con el lanchero, que se estrenaban en la primera escena de cámara.

## Imagen para compartir (V 0.193)

- `icons/og-tomoshibi.jpg` (portada) y `icons/og-rio3d.jpg` (Río 3D), 1200×630. Las demás páginas siguen con el icono. No van en la lista de `sw.js`: solo las piden las redes.
- `tramo.js`: el halo de una flor pegada a la canoa se atenúa; se pinta por encima y tapaba al lanchero en 3.ª persona.

## Mirada más natural y sonda (V 0.194)

- `ratonPaso`: la vista sigue al cursor con un muelle amortiguado (arranca y frena suave, sin pasarse); alcance 74° → 70°, giro al borde 0,85 → 0,68 rad/s.
- La sonda añade el dibujo «al empezar → al terminar» de cada escena: si baja mucho, el equipo aún estaba calentando o compilando y la mediana no es fiable. Motivo: iPad, V 0.193, amanecer 43 ms, pero «Todo oculto» solo quitaba 22 (en las otras escenas quedan 3).

## Remar empujando y estreno de materiales (V 0.195)

- `IN.ade` (0–1): cuánto se empuja hacia adelante. Tocar ya no rema ni camina; la fuerza es proporcional. Joystick izquierdo táctil, stick izquierdo o cruceta arriba del mando, ↑ y W (y Espacio). Con el ratón sigue siendo el clic.
- `calienta.js` `estrena`: compilar no basta, la gráfica termina cada material la primera vez que lo **dibuja**. Se dibuja un triángulo de cada combinación, bajo el suelo y uno por cuadro, antes de sacar el lugar a escena. Pico al asomar la aldea: 579 → 55 ms (navegador de pruebas).
- `X.denso` (`landmarks.js`): a menos de 125 m del templo, «Alta» en táctil baja la nitidez un paso (×.83) antes de llegar y la recupera al salir (150 m); lo que haya cedido dentro no se queda fuera.

### V 0.195 (misma versión) · la cabaña de la colina y su sendero
- **Una sola fuente**: `COL`, `colina(k)` y `colinaH` (`rio/world.js`) dan el trazado, la altura y los claros; `rio/lm-colina.js` construye encima la casa, el cantil y el sendero; `rio/walk.js` camina por lo mismo.
- **La casa es la de Cabaña 3D** (`casaColina`): teja a dos aguas, entramado, shōji encendidos, terraza sobre pilotes. La gemela lejana de la casa de té usa `cabanaRisco`. Se quitó `farCabin` (una maqueta escalada).
- **Caminata**: posición libre dentro de un corredor (`userData.senda.ancho/libre`), rumbo propio con inercia; si no diriges, el cuerpo sigue la curva mirando 7 puntos adelante. Paso, balanceo y sonido (`A.paso`: hierba, piedra, madera) salen de la distancia recorrida. `UX.calm` reduce el balanceo a la cuarta parte.
- Medido (solo empujando): 153 m en 67 s, giro máximo 33°/s, sin atascos; empujar contra el borde no saca del sendero.

## V 0.196 · Cabaña 3D con la arquitectura del Río
- **Kit común** (`rio/base.js`): halo, sprite y `MT` sin renderizador ni escena. Las piezas (`casas`, `farol`, `rocas`, `lm-parts`, `lm-deco`, `lm-take`, `lm-colina`) importan de ahí, así que sirven en los dos juegos. `rio/plantas.js` y `rio/macizos.js` salieron de `props.js` y `scenery.js` por lo mismo. Comprobado: Río 3D se dibuja igual píxel a píxel.
- **`cabin/bosque.js`**: las especies del Río con nivel de detalle fijo (la cámara orbita siempre el mismo punto). `planta()` apunta, `siembra()` crea las instancias, `tinta(estación)` las recolorea.
- **`cabin/risco.js`**: pared de rocas, jardín y borde del estanque. `alCambiar(fn)` registra obras que se rehacen al cambiar de estación (la nieve va en los vértices de la roca); `ponEstacion` cambia `SE` en vivo.
- **`cabin/struct.js`, `items-a/b.js`**: misma planta y mismas medidas (caminos del personaje, sitios de decoración, enfoque y guardado no cambian); cambian muros, armazón, tejado (`tejado` de casas.js, versión sana y vieja), lucernario, faroles, macetas y bonsáis. La nieve del tejado es `userData.nieve`.
- **`cabin/mats.js`**: paleta de la casa de la colina; la veta sigue el lado largo de cada pieza.
- Medido: 13 de 13 objetos se tocan igual que antes; dibujos 492→~430; triángulos 403→~535 mil; cuadro ~15 % más lento en el navegador de pruebas (sin GPU).

## V 0.197 · Personas con esqueleto completo
- **`cuerpo.js`** (`Cuerpo`): 46 huesos por persona (antes unas 12 piezas rígidas) y piel con hasta cuatro huesos por vértice. Tronco en tres tramos, cuello y cráneo; clavícula, húmero, antebrazo con dos huesos de giro, mano, índice, resto de dedos y pulgar en dos falanges; fémur, tibia, pie y puntera. Hombro, codo, cadera y rodilla llevan un hueso intermedio con medio giro para que la piel no se estrangule. `pose(p,dt)` recibe metas (pelvis, tórax, cabeza, manos, tobillos) y resuelve lo demás sin estirar huesos y con topes de muñeca, giro y clavícula.
- **Manos**: cada una puede agarrar un eje (`eje`), poner la palma hacia algún lado (`pal`,`dir`) y cerrar los dedos (`c`); `ya` = sujeta algo que se mueve y no puede quedarse atrás.
- **`andar.js`**: talón, planta, despegue sobre la puntera y vuelo. El pie de apoyo retrocede lo mismo que avanza el cuerpo.
- Lo usan `cabin/hero.js`, `rio/boat.js`, los pescadores (`rio/scenery.js`) y el maestro (`rio/lm-taller.js`). El taller en primera persona dobla los dedos por falanges con `flexiona` (`persona.js`).
- Tallas: `pAntebrazo` sin puño, nuevas `pMano` y `pDedo` (`esculpido/seres.mjs`).
- El material necesita el define `PIEL`; `articula.js` sigue con un hueso por vértice y comparte el mismo cambio de sombreador.

## V 0.198 · Tirones al acercarse a un lugar
- **Causa**: al empezar a preparar un lugar se pedían juntos todos sus programas de sombreado, y la primera lectura esperaba al lote entero. Recorrido completo en el navegador de pruebas: 467, 238, 72, 218 y 220 ms (los dos últimos, camino de los lotos y del jardín de sakura). Ahora ninguno pasa de 60 ms después del arranque.
- `calienta.js`: un programa a la vez (pedir, esperar, leer), un paso por fotograma.
- `relieve.js` `bri()`: el brillo medio (`BRI`) se escribe en el sombreador; se redondea a cuatro valores, y `DENTRO` a dos. Los define se ordenan antes de buscar el programa ({A,B} y {B,A} se compilaban dos veces). Programas en una vuelta: 221 → 181. **Un valor nuevo de BRI o DENTRO es otro programa: usar los que hay.**
- `lm-parts.js` `aligera`: el mapa de sombras usa el índice ligero (menos en musgo). Castillo 114 → 54 mil triángulos por mapa; bambú 124 → 77 mil.
- `esculpido/ryu.mjs`: cuatro propuestas de dragón de piedra (pilar, guardián, relieve, arcos). Se eligió el relieve (V 0.199); las otras quedan como referencia.

## V 0.199 · La piedra del dragón
- `rio/dragon.js`: el dragón dorado se cambió por un relieve en un monolito, con peñascos, musgo y dos faroles de piedra. Una talla (`ryu`, 36 mil triángulos; de lejos y en sombras, índice ligero). No se mueve.
- Luz nocturna: `aLuz` por vértice (calculada desde los dos faroles) por `dragonLuz`; sin luces nuevas en la escena. En invierno la nieve se pinta donde la piedra mira arriba.
- `world.js` `dragonCerca`: sin juncos delante. `esculpe` acepta `acaba(color)`, retoque final del color por vértice.

## V 0.200 · Caminar, entrar y el mini río
- **`rio/paso.js`**: una sola forma de caminar para el sendero de la colina y todas las visitas: rumbo con inercia, paso que frena en cuesta, altura suavizada, vaivén y sonido según los metros andados de verdad. `curva()` acompaña el trazado si no diriges (`walk.path` o `walk.guia`). Suelos en `SUELO` y `walk.tipo` (`visit.js`): 0 hierba, 1 piedra, 2 madera, 3 tatami. `limita()` reúne los límites y obstáculos.
- **Losas** (`losaCuesta`, `lm-colina.js`): las del sendero de la colina, inclinadas con el suelo, en el bambú y en el jardín del samurái. Cascada: el cuerpo ya no pasa por encima del pasamanos (`altura.js` daba 0,70 m).
- **`rio/lm-shishi.js`**: caña de agua con nudos, boca al sesgo, soporte atado, pila, piedra de golpe y cazo. Ciclo de 9 s; `tick()` devuelve true en el golpe. Sitio en `bambooPath().fuente`, con el bambú despejado delante.
- **`shared/carga.js`**: barra de avance (bytes de app.js y Three.js, 0–60 %; montaje de la escena, 60–90 %; primeros cuadros, 100 %). `build.sh` escribe los tamaños en el HTML. Solo anima `transform`: se mueve aunque el hilo principal esté ocupado.
- **Paso directo**: la puerta de la cabaña se abre al caminar hacia ella; quien gira a mano en la terraza solo pasea (`w.pasea`). El mismo telón cubre la salida de un juego y la entrada al otro. Con el telón echado, los lugares se arman con 45 ms por cuadro (`cubierto()`), y ya no se reproduce detrás la escena de cámara del templo, que retenía la llegada.
- **`cabin/minirio.js`**: los once lugares en miniatura, en cinco mallas por material. Vista normal de la cabaña: dibujos 341 → 312, triángulos 473 → 531 mil.
- iPad, V 0.199: ritmo 50 / 45 / 19, dibujo 44 / 37 / 16, pero al terminar cada escena 30 / 19 / 17. Sin tirones en el recorrido.

### V 0.200 (misma versión) · el dragón exento y la bajada a pie
- `esculpido/ryu.mjs` `estatua()`: nueva pieza `ryu` (sustituye al relieve): cuerpo en S de perfil, boca abierta (`rugiente`), nubes de flor con voluta (`flor`), tres gradas de bloques (`grada`). 44 mil triángulos (antes 36). `tono` oscurece lo hondo entre escamas. En la orilla izquierda se refleja para que siempre mire al río.
- **Bajar**: desde el cartel de la cabaña se sale por la puerta de la casa de la colina (`bajaDesdeCabana`, `walk.js`) y se baja el sendero; al pie se entra al templo con `enter(g,true)`, sin botón. 110 m, 68 s empujando hacia adelante.
