# IkasiWorld

Juego educativo en castellano, euskera e inglés. El mapa abre ocho mundos, los laboratorios, la campaña **La isla dormida** y las aventuras anteriores. Consulta la [guía de aprendizaje](docs/aprendizaje.md) para interpretar los resultados.

## Ejecutar y comprobar

Usa Node.js 24 y npm. Desde la raíz del repositorio ejecuta `npm ci` y `npm run dev`. Abre la dirección de localhost que aparece en la consola. Para verificar la versión de distribución, ejecuta `npm run verify` y luego `npm run preview`. Los dos servidores locales incluyen la ruta de voz.

La verificación ejecuta TypeScript, las pruebas automáticas y la compilación. Las pruebas de voz usan respuestas de ejemplo y funcionan sin credenciales. Para evaluar grabaciones reales hay que activar el servicio.

## Despliegue en Vercel

1. Importa el repositorio de GitHub con la raíz del proyecto en `.` y la rama de producción en `main`. El archivo [vercel.json](vercel.json) define la instalación, la verificación y la salida `dist`.
2. Configura las dos variables del servidor en el entorno de destino. Para desarrollo local usa un archivo `.env.local` ignorado por Git. Reinicia el servidor o lanza un nuevo despliegue después de configurarlas.

| Variable | Contenido |
| --- | --- |
| `AZURE_SPEECH_KEY` | Una clave del recurso de Azure Speech que pueda usar síntesis y evaluación de pronunciación. |
| `AZURE_SPEECH_REGION` | El identificador de región de ese mismo recurso, en minúsculas, por ejemplo `francecentral`. |

3. Mantén las variables fuera del cliente y del repositorio. Evita el prefijo `VITE_` en ambas. La función [api/speech.ts](api/speech.ts) se ejecuta en el servidor. Un alojamiento que solo sirva `dist` permite jugar a las actividades locales pero carece de evaluación oral.
4. Abre `/api/speech` en el mismo dominio HTTPS del juego. `{"ready":true}` comprueba la presencia de las variables y el formato de la región. Para validar la clave, la disponibilidad y la cuota hace falta probar la síntesis y una grabación real.
5. Con un adulto, abre **Inglés → Repite y gana**. Comprueba que se escucha la frase, que la grabación empieza solo al pulsar el botón, que la evaluación muestra las palabras y que el cuaderno conserva el resultado al recargar. Comprueba también un silencio y la denegación del micrófono. Si el servicio está inactivo, se puede seguir practicando la conversación y escuchar la voz del dispositivo cuando esté disponible. La prueba oral y los capítulos 7 y 8 requieren evaluación para avanzar.

### Operación de la voz

La ruta solo admite referencias del [catálogo de frases](shared/voice.ts). Las peticiones GET con `?line=0` a `?line=26` devuelven un modelo de voz. Las peticiones POST a esas mismas rutas llevan WAV mono de 16 kHz y 16 bits. Se limita la duración y se valida la estructura del archivo. La función transmite la muestra a Azure y devuelve puntuaciones y palabras sin registrar el audio en la aplicación. El navegador mantiene la última muestra disponible para escucharla mientras dura ese turno.

La aplicación funciona sin cuentas. El filtro de origen y el límite en memoria de 24 solicitudes por minuto y dirección, con hasta tres en curso por instancia, no sustituyen una cuota global ni el control de acceso. Para un centro con muchos alumnos que comparten red, revisa los límites, establece alertas de consumo en Azure y aplica protección de acceso y límites globales en el alojamiento antes de abrir el servicio a gran escala. Revisa con el centro cómo se informará y gestionará el uso de voz infantil. Los perfiles locales están pensados para practicar y sus datos pueden modificarse desde el dispositivo.

## El valle, los personajes y los vehículos

- [villagePlan.ts](src/world/villagePlan.ts) es el plano único del valle: arcos, senderos, casas, árboles, farolas y monumentos. El escenario, las colisiones, el minimapa y los viajes rápidos leen de ahí. Mueve un lugar en el plano y ejecuta `npm test`: [plan.test.ts](tests/plan.test.ts) falla si dos lugares se solapan, si algo corta un sendero o si un personaje o un cofre queda dentro de una pared.
- Los cuatro barrios dan sentido a cada dirección: colina de los retos al norte, ribera al este, bosque al sur y juegos al oeste. Cada sendero lleva el color de su mundo.
- Los personajes están en [heroes.ts](src/systems/heroes.ts) y la pantalla de elección en [src/hero](src/hero). El nombre se guarda en la partida, y también en la nube si se inicia sesión. Conviene usar un apodo.
- Los vehículos están en [vehicles.ts](src/systems/vehicles.ts). El patinete y la bici están disponibles desde el principio. La pottoka se gana con tres estrellas y el coche al visitar tres mundos.
- La calidad gráfica baja sola si el equipo no mantiene unos 33 fotogramas por segundo: primero el brillo, después la hierba y por último las hojas y la resolución. En desarrollo, `?gpu` fuerza la versión completa en equipos sin tarjeta gráfica.

## Cómo evolucionar un mundo

- Los seis escenarios temáticos tienen módulos propios en [src/world/islands](src/world/islands). Comparten iluminación, materiales y comportamiento en [ThemedWorldsScene.tsx](src/world/ThemedWorldsScene.tsx). Arte e Inglés usan [GalleryScene.tsx](src/world/GalleryScene.tsx) y [Harbour.tsx](src/world/Harbour.tsx). El navegador solicita el escenario al entrar en él.
- [Growth.tsx](src/world/Growth.tsx) dibuja los santuarios y acompaña al jugador con la criatura que elige. Los niveles se calculan a partir de las evidencias del alumno en [progress.ts](src/voyage/progress.ts). Conserva los identificadores de las materias y el orden de las frases cuando publiques contenido nuevo para mantener los guardados.
- Los capítulos y los acertijos de dos controles están en [tales.ts](src/voyage/tales.ts). Cada modificación debe comprobarse en los tres idiomas. Las soluciones de referencia se verifican en [voyage.test.ts](tests/voyage.test.ts).
- Cada MP3 en [tracks](src/voyage/tracks) lleva el identificador de su mundo. Vite crea una URL con huella de contenido y el reproductor descarga la pista que se va a utilizar. El ajuste **Música** se activa desde la campaña o en los ajustes de la ciudad. El script opcional [scores.py](scripts/scores.py) regenera las ocho composiciones con NumPy y FFmpeg. La instalación y el despliegue usan directamente los MP3 incluidos.

## Guardado con código

Cada jugador tiene un código de una palabra y cuatro números. Con él sigue su partida en cualquier dispositivo. No hay correos ni contraseñas, y la base de datos no sabe quién es cada niño: solo una etiqueta («Jugador 1») y su partida.

- **Base de datos** (`supabase/migrations`): está dentro del proyecto de Lexikoa, en un esquema propio, `gureworld`, que la API no publica. El navegador solo puede llamar a `gureworld_enter`, `_pull`, `_push`, `_lay_aside` y `_leave`. No lee ni cambia nada de las otras aplicaciones, y se puede mover a un proyecto propio aplicando la migración y copiando el esquema. El código se guarda como hash, la palabra también va cifrada, hay un límite de 10 intentos fallidos cada cuarto de hora por conexión, 20 al día por palabra y 300 por hora en total, y se conserva una copia diaria durante 30 días.
- **Juego** (`src/cloud`): `session.ts` guarda primero en el dispositivo y envía después, así que sin conexión no se pierde nada. Si se ha jugado en dos sitios a la vez, el jugador elige partida y la otra se aparta durante 30 días. La dirección y la clave pública están en `config.ts`; sin ellas el código no se ofrece.
- **Varios jugadores en un dispositivo**: «¿Quién juega?» aparece al entrar si hay dos o más, y se abre también desde la cara del mapa y desde el menú de la ciudad. La primera vez se escribe el código; después basta con tocar la cara. Cada uno conserva su partida, también sin conexión. La partida que ya estaba en el navegador se ofrece a un solo jugador.
- **Jugadores nuevos**: `npx tsx tools/codes.ts carpeta 7 otso katu` prepara los códigos, el SQL y las tarjetas para imprimir. No se suben al repositorio.
- **Código perdido o compartido**: en el editor SQL, `select gureworld.change_code((select id from gureworld.players where label = 'Jugador 3'), 'palabra-1234');`. Saca a todos sus dispositivos y conserva la partida.
- **Recuperar una copia**: están en `gureworld.copies`.

La tabla `public.gureworld_saves` es del guardado anterior con correo. Está vacía y ya no se usa.

## Casas de estancias (`src/gelak`)

Ku, Zientzia, Bira, Place des Amis y English Harbour tienen una casa con seis salas seguidas, de 1.º de Primaria a Bachillerato. La puerta de cada sala se abre al superar la anterior y las salas ya abiertas se pueden repetir. La fachada enciende una lámpara por sala superada.

- [plan.ts](src/gelak/plan.ts) tiene los nombres, los cursos, las medidas de las salas y el lugar de cada casa en su mundo. Las colisiones, los carteles y los viajes leen de ahí.
- Los retos están en [logic](src/gelak/logic) y se generan en cada visita. [gelak.test.ts](tests/gelak.test.ts) comprueba que todos tienen solución.
- Hay cuatro mecánicas para toda la casa ([Games.tsx](src/gelak/scene/Games.tsx)): llevar cosas, cinta, ruedas y balanza. Las estrellas se guardan en `pedagogical.gelak`.
- Superar la primera sala cuenta como la actividad principal del mundo en las misiones; la cuarta, como su nivel avanzado.

Los demás juegos de los portales ocurren en un lugar completo, descrito en [Arena.tsx](src/grand/Arena.tsx).

## Grandes juegos (`src/grand`)

Cada mundo tiene un juego 3D con tres niveles, y el valle tiene el Correo.

- `logic/`: reglas y contenidos, sin gráficos. `tests/grand.test.ts` comprueba que cada partida se puede ganar y que ninguna trampa es en realidad correcta.
- `games/`: una escena por juego. `Kit.tsx` reúne cielo, plataforma, etiquetas y efectos; `models.ts`, los modelos.
- `stage.ts`: suelo, paredes y cámara de la plataforma. Mientras está activa sustituye a las colisiones del mundo.
- `progress.ts`: estrellas, premios y fallos recientes. Los fallos vuelven a salir al empezar la siguiente partida.

Tres familias amplían los ocho grandes juegos y comparten su base:

- **A saltos** (`games/Jauzi.tsx`, `logic/jauzi.ts`): uno por mundo, tres niveles. Mates, música, euskera e inglés se generan; ciencias, naturaleza, historia y arte salen de `logic/facts.ts`.
- **Viajes** (`games/Bidaia.tsx`, `logic/journeys.ts`): Egipto, la ciudad de las máquinas y el jardín de la vida. Se abren con dos niveles del gran juego de su mundo. Otro destino es otra entrada de datos con siete lugares, dos tandas de preguntas y tres procesos que ordenar.
- **¿Quién lo pintó?** (`games/Artistak.tsx`, `paintings.ts`): cuadros originales que imitan la forma de trabajar de cada artista. No hay reproducciones.

## El cielo, las islas del saber y Txingar (`src/sky`, `src/saber`, `src/ball`)

- **Volar.** Los vehículos con `climb` en `systems/vehicles.ts` vuelan: Espacio sube, Q baja y al soltar se mantiene la altura (`sky/flight.ts`). Caer desde lo alto abre un paracaídas. La avioneta está abierta desde el principio y el dragón se gana.
- **El helicóptero.** Solo hay uno y no se elige en el menú: se sube donde esté, se aterriza y se queda allí, también en la partida guardada (`narrative.heli`). `world/heli.ts` tiene las reglas: dónde cabe (`fits`), el hueco libre más cercano (`landingSpot`) y cómo baja solo si el piloto salta. Desde la H del aeródromo se le puede llamar.
- **Plano del cielo.** `sky/plan.ts` coloca las nueve islas y los tres circuitos de aros. Lo leen las colisiones, el dibujo y las pruebas.
- **Islas del saber.** Una por materia, con cuatro máquinas. El contenido (mandos, tres explicaciones y tres retos por máquina) está en `saber/logic/<materia>.ts` y el dibujo en `saber/scenes/<materia>.tsx`, en el mismo orden. Cada reto lleva una solución de ejemplo en `key`: las pruebas comprueban que funciona, que la máquina no empieza resuelta y que no se acierta al azar.
- **Historia.** `sky/story.ts` tiene los ocho guardianes, sus decisiones y el final. Las dos opciones son siempre válidas y cambian el carácter de Txingar.
- **Pelotas y globo.** En cada mundo hay una portería con pelotas-respuesta (`ball/quiz.ts`) y un globo que sube a su isla. `ball/field.ts` reserva el sitio.
- **Progreso.** Todo se guarda en `pedagogical.sky` y se sanea en `restoreSky`.

El escenario de los juegos (`grand/stage.ts`) cambia el suelo que miden las colisiones. Hay que cerrarlo antes de que el valle vuelva a montarse, porque el terreno mide su altura al crearse.

## Recreativa y premios

`src/fun` tiene cuatro juegos solo para divertirse. Cada uno se abre al superar 2, 4, 7 y 10 niveles, y cada partida cuesta una ficha. Superar un nivel da dos fichas.

`src/systems/wardrobe.ts` reúne los peinados y complementos. No se compran: cada uno pide un número de niveles o tres estrellas en un juego.

## Personajes (`src/figure`)

`mesh.ts` crea el cuerpo con huesos, `head.ts` la cara y el pelo, `rig.ts` lo anima todo y `brain.ts` decide qué hace cada vecino. `brain.ts` no dibuja nada y se prueba sin navegador.

### Escultura (`tools/sculpt`)

Cuerpos, cabezas, pelo y bufanda se esculpen como volúmenes y se guardan en `public/figure`, con una versión de cerca y otra de lejos. Para cambiarlos se edita `body.ts` o `head.ts` y se ejecuta `npx tsx tools/sculpt/bake.ts hair-short` (vale el principio de cualquier nombre; sin nombre los rehace todos). Los peinados están en `styles.ts` y la ropa, los pantalones y el calzado en `outfits.ts`. `LOD=near` o `LOD=far` hace solo una de las dos versiones y `DRAFT=1` saca un borrador rápido. Torso, pantalones y calzado se esculpen por separado y `compose` los une en una sola malla, así que vestirse no cuesta más dibujar. En desarrollo, `/studio.html` es un estudio de fotos para ver poses, ropa y vehículos. `/lineup.html` pone a muchos en fila para comparar peinados y prendas.

### Gestos (`src/gestures`)

Ocho gestos (G o menú → Gestos). Cada uno se dice en euskera, inglés, francés o castellano por turnos, y los vecinos que estén cerca contestan en ese idioma. Las frases usadas se guardan en `aventura.said`. F repite el último gesto.

## Parque de los inventos (`src/parkea`)

Columpios (el tiempo depende solo de la cuerda), balancín (peso × distancia), bomba de agua (veces que cabe) y manzano (reparto). `plan.ts` tiene la física y los retos por nivel, `bank.ts` las mismas ideas como preguntas para el repaso, `Park.tsx` el dibujo y `ParkPlay.tsx` el panel. Para sentar o colocar al personaje en cualquier objeto se usa `rt.perch`.

## Rendimiento (`src/engine`)

- `Batcher.tsx` une las piezas sueltas por material. Empieza a actuar a los pocos segundos: para medir hay que dejar pasar unos 170 fotogramas.
- `Opening.tsx` y `warm.ts`: al entrar en la ciudad, la pantalla «Preparando la ciudad…» no se abre hasta que las piezas están unidas, los sombreadores compilados y las imágenes en la tarjeta. Detrás de ella se mide el aparato (esperando a que la tarjeta gráfica termine cada imagen: sin eso, las primeras parecen rápidas porque quedan en cola) y se elige cuánto puede dibujar; se recuerda una semana en `gureworld_pace_2` (no es parte de la partida). Pase lo que pase, se abre a los 20 segundos.
- Con efectos y sin ellos los sombreadores son distintos: quitarlos de golpe paraba el juego más de dos segundos. `Plainer` prepara antes los nuevos, poco a poco.
- `world/ahead.ts` descarga el valle y pinta su suelo mientras se mira el mapa.
- `Economy.tsx`: `Scattered` dibuja muchas piezas iguales con una forma fina cerca y otra simple lejos; `Distant` quita lo que ocuparía menos de cuatro píxeles; `ShadowPace` calcula las sombras una de cada dos veces salvo en calidad alta.
- Las personas a más de 12 metros se dibujan en una sola pieza (`plainBody`), y nadie a la espalda de la cámara se dibuja.
- Presupuesto por fotograma en calidad media: 450 llamadas de dibujo y 1,3 millones de triángulos en la plaza; 350 y 0,7 millones en las demás zonas.

## Viajes al pasado (`src/denbora`)

La máquina del tiempo de Eneritz está junto a la plaza (`clockSpot` en `world/villagePlan.ts`). Ocho engranajes se han perdido en ocho épocas: la cueva de Ekain, el Coliseo de Roma (hacia el año 95), la isla de Guanahaní (12 de octubre de 1492), la nao Victoria (1522), la Gran Muralla (1571), la azotea de Galileo en Padua (1610), la casa de Ada Lovelace (1843) y el laboratorio de Marie Curie (1898).

- `ship.ts`: la nao entera (bodega, cubierta, cámara, fogón, castillos y cofa) como plano puro: suelos, paredes y escaleras por alturas. `tests/ship.test.ts` la recorre de punta a punta.
- `world/Costume.tsx`: la ropa del personaje en cada época. `dressFor` solo cambia lo que se ve durante el viaje; la ropa guardada no se toca.
- `plan.ts`: épocas, medidas de cada sala, experimentos, personas y descubrimientos. `trials.ts`: (con `trials2.ts`) los 24 experimentos con tres niveles, sin nada de pantalla; las pruebas los resuelven todos. `talk.ts`: conversaciones y datos. `bank.ts`: preguntas que vuelven otros días con las luces de repaso.
- Para viajar hay que acertar el siglo. Quien haya superado los tres experimentos de una época recibe su engranaje, que lleva grabada una pregunta. Con los cinco, el alumno elige la suya y el reloj anda (con la hora real).
- `scene/`: `Kit.tsx` (piezas, muebles, llamas, láminas), `stuff.ts` (madera, piedra, ladrillo… por fórmula, sin imágenes) y un archivo por lugar, que exporta `Room`, `things` y `machines`. Cada máquina recibe la tarea y los valores de los mandos, y dibuja lo que pasa.
- Los lugares, las fechas y los descubrimientos son reales; las conversaciones, y el personaje de Ora, son inventados, y el juego lo dice.
- Para añadir una época: una entrada en `eraIds`, `eras`, `trials`, `speeches`, `findTexts` y `faces`, un lote en `bank.ts` y una escena en `scene/Past.tsx`.

### Menú dentro de los lugares (`src/ui/PlaceMenu.tsx`)

En las islas, en Haizealde y en el pasado no se ve la barra del valle: el mismo botón «Menú» está siempre arriba a la izquierda, con Kimu, vestidor, ajustes, idioma, sonido y la vuelta. En el móvil sustituye también al botón de salir. Los paneles se fijan a la pantalla visible (`position: fixed`), no a la página, porque las barras del navegador tapan la parte de abajo.

## Segundo barrio de los mundos (`src/quarter`)

Al norte de cada mundo hay un puente y otra plaza. `plan.ts` guarda la forma y los puestos; colisiones, decorado y botones salen de ahí.

- **Ciencias**: Avenida de la Energía, de la hoguera a las olas, y una ciudad que hay que iluminar (`logic/zientzia.ts`).
- **Historia**: Paseo de las Épocas, con ocho épocas contadas por quien las vivió (`logic/historia.ts`).
- **Matemáticas**: Taller de Problemas, seis puestos con tres niveles y una torre sin fin (`logic/ku.ts`).
- **Naturaleza**: doce huertas que crecen en tiempo real, compost y cocina (`logic/natura.ts`).
- **Música**: diez instrumentos grabados y trece piezas para escuchar y mezclar (`music/`).

## Aventura y vestidor (`src/aventura`, `src/systems/closet.ts`)

Hay dos formas de jugar y se cambia de una a otra en el mapa o en Ajustes: **Aventura** (`mode: 'story'`), con una línea arriba que dice qué toca y un botón «Seguir» que lleva hasta allí, y **modo libre** (`mode: 'free'`), todo el valle sin guía. El progreso es el mismo.

- `chapter1.ts`: los pasos del capítulo. Cada paso tiene quién habla, dónde, sus frases, una máquina (`Machines.tsx`) y la idea que se aprende. `people.ts` tiene las cámaras de cada escena.
- `machines.ts`: la lógica de las máquinas para tres niveles, sin nada de pantalla. Los tests comprueban que todas tienen solución.
- `lamps.ts` y `progress.ts`: las luces. Cada idea aprendida enciende una; se atenúa a los 1, 3, 7, 30 y 60 días y se despierta con una pregunta en la fuente. Sin fallos espera más; con dos fallos vuelve al día siguiente. Fallar nunca quita nada. Jugar en libre también enciende luces (`gather`).
- El curso elegido da el nivel de partida. Tres aciertos seguidos lo suben y dos fallos seguidos lo bajan, asignatura por asignatura.
- `walk.ts`: el camino por los senderos cuando se pulsa «Seguir». Mover la palanca o las teclas lo detiene.
- `StoryScene.tsx`: cable, molino, niebla, faroles y señales en el valle. Lo que muestra viene de `store.ts`.

Para añadir un capítulo: otra lista de pasos como la de `chapter1.ts`, sus ideas en `lamps.ts` y sus cámaras en `people.ts`.

El vestidor (`src/ui/Closet.tsx`) reúne lo que antes eran Estilo y Tienda. Todo sale de la lista `closet`; se prueba en el espejo antes de comprar y las monedas solo se ganan jugando y aprendiendo. Los modelos están en `src/figure/Wear.tsx`. Las miniaturas de `public/wear` se dibujan con `wear.html` (solo en desarrollo): si se añade una prenda, hay que añadir su imagen; un test avisa si falta.

Los conjuntos (`src/systems/outfits.ts`) son ropa con historia: pelotari, dantzari, arrantzale… Cada uno trae una pregunta del sastre; si se acierta cuesta la mitad (tras un fallo se explica y se puede volver a probar), y quien ya lo tiene puede releer la curiosidad. La primera opción del archivo es siempre la correcta y en pantalla salen mezcladas. Los campos nuevos del avatar (`bottom`, `legs`, `neck`) son opcionales: una partida antigua conserva su aspecto (`src/figure/usual.ts`).

## Francés y pantalla de móvil

- **Place des Amis** (`src/french/`): plaza francesa con café, metro y mercado. Nueve conversaciones de tres frases (27 en total) en `talks.ts`; se responden montando la frase o hablando, si el navegador reconoce la voz. El progreso está en `progress.ts`.
- **La cour des mots** (`src/quarter/logic/french.ts` y `scenes/french.tsx`): reloj, colores, números, frases y mapa de Francia.
- El francés tiene además gran juego («Colette a dit»), juego de saltos, cartas del Correo del valle, puerta en el valle y punto en el mapa. No cuenta para las ocho escamas del dragón.
- La música de la plaza es un vals propio, hecho con las grabaciones que se citan en `public/instruments/LICENSE.txt`.
- **Móvil** (`src/ui/PhoneHud.tsx` y `phone.css`): cara, mapa, menú y mandos. Todo lo demás se abre al tocar. Se activa por debajo de 640 px de ancho o 540 px de alto.


## Haizealde: volar, conducir, navegar y hacer recados (`src/viaje`)

Región aparte, a la que solo se llega en avión desde la pista del valle (al norte de la plaza) o desde «Viajar». Tiene su propia escena: mientras se juega aquí, el valle no se dibuja. Cuatro islas, cuatro pueblos (Portuzar, Sagardi, Elurtza y Suharri), 2 km de carretera y tres pistas.

- `land.ts`: relieve, carreteras y caminos entre pueblos. `towns.ts`: casas, árboles, colisiones y lugares de la historia. `motion.ts`: coche, avión y paseo. Ninguno dibuja nada; `tests/viaje.test.ts` conduce entre todos los pueblos y vuela todas las rutas con el mando en cualquier posición.
- `story.ts`: los 18 pasos de «Los nombres que se llevó la niebla» y los recados sin fin (`errand(n)`). Cada paso dice quién habla, dónde y qué trabajo hay. `jobs.ts` prepara esos trabajos según el nivel del alumno: cargar cajas, dar el cambio, pesar, elegir carretera y unir palabras.
- En vuelo, cada puerta tiene tres aros y cada aro es una respuesta. Con el mando suelto el avión sigue su rumbo y siempre aterriza.
- `scene/`: `Land.tsx` (tierra, mar, bosque, cielo), `buildings.ts` y `kit.ts` (cada pueblo es una sola pieza con un solo material dibujado por la tarjeta gráfica, sin imágenes), `Models.tsx` (coche y avión) y `Life.tsx` (vecinos, carteles, niebla, aros).
- Se aprende: rumbos, distancia y tiempo, precios, cargas, volcanes y palabras que se unen. Cada tema enciende su luz (`src/aventura/travels.ts`).

- `tales.ts`: las cuatro aventuras. «Los nombres que se llevó la niebla» (avión y coche), «La canción de la ballena» (barco) y «Alerta en la cumbre» (helicóptero). Cada una guarda su paso y se cambia de una a otra tocando el objetivo. La del barco se abre cuando Portuzar recupera su nombre, y la del helicóptero, cuando lo recupera Elurtza.
- `craft.ts`: barco, helicóptero, rutas por mar que rodean las islas y el piloto automático de Kimu. `tests/kimu.test.ts` navega entre todos los muelles y vuela a todos los helipuertos, repisas y fuegos.
- En el mar, cada canal entre boyas es una respuesta. En la montaña, el mensaje de radio da una altura y hay que elegir la señal de humo correcta. El cubo contra incendios se llena hasta una fracción.
- El barco, el avión y el helicóptero siempre esperan en la isla en la que está el jugador (`gather` en `store.ts`).
- `finds.ts`: los 24 descubrimientos del Cuaderno de Kimu. Cada uno tiene un dato, una pregunta y su porqué. Al añadir uno, la prueba comprueba que se puede llegar hasta él.

En desarrollo, `/trip.html?step=5&grade=6&lang=eu` abre la historia en ese paso, `/trip.html?step=18&tale=whale&whale=4` abre la aventura del barco en su paso 4 (`tale=summit&summit=2` la del helicóptero) y `/viaje.html` enseña solo el paisaje.
- **Cursillo de vela** (`src/viaje/vela`, dibujo en `scene/Vela.tsx`). La escuela de Garazi está en la playa del sureste, con su pantalán. El cursillo es una aventura más (`tales.vela`): bolsa de a bordo, partes del velero, nudo en ocho, cinco prácticas en el agua, quién cede el paso y una regata contra tres barcos. Se puede empezar antes del primer vuelo. Al terminar quedan tres regatas, navegar por gusto y velas de colores que se ganan con estrellas.
  - `sailing.ts` es la física: ángulo con el viento, zona en la que no se puede navegar, ajuste de la vela, escora, virada y trasluchada. `course.ts` son las prácticas, las regatas y los rivales; no dibuja nada, y `tests/vela.test.ts` las navega enteras con un piloto.
  - El mando es solo el timón. La escota va en la barra de la derecha: abajo se caza y arriba se larga (flechas arriba y abajo en el teclado). Quien empieza puede pedir a Kimu que lleve la vela en las regatas, y que le enseñe cada práctica.
  - En el progreso: `viaje.vela` (pasos), `cups` y `times` (estrellas y mejor tiempo de cada regata) y `cloth` (vela). Las partidas anteriores los reciben a cero.
  - Para probar: `/trip.html?tale=vela&vela=3`, o `&vela=11&cups=3,3,0` con el cursillo acabado.

## Kimu, el ayudante (`src/kimu`)

- El botón con la cara de Kimu está en el valle, en los mundos, en los grandes juegos y en Haizealde. Da pistas por pasos: una idea, un ejemplo parecido ya resuelto y, si hace falta, quita una respuesta falsa. Nunca da directamente la solución de la pregunta que hay en pantalla.
- Se ofrece él mismo cuando pasan 25 segundos sin respuesta, cuando hay un fallo o cuando el alumno lleva un rato sin acercarse a su objetivo.
- `store.ts`: cada pantalla dice con `useTopic` qué está haciendo el alumno. Gana el tema más reciente sobre el de base.
- `lessons.ts`: una lección corta con dibujo (`Sketch.tsx`) para cada tema, y un glosario. `brain.ts` busca en todo lo que enseña el juego (lecciones, salas del saber, datos, artistas y descubrimientos), en los tres idiomas y con tolerancia a erratas. Si no encuentra nada, lo dice. No usa ninguna inteligencia artificial externa ni envía lo que escribe el alumno.

## Motor gráfico (`src/engine`)

- `Batcher.tsx` junta solo las piezas que comparten material en unas pocas órdenes de dibujo. En la plaza pasó de unas 900 a unas 430 por imagen.
- `Pace.tsx` y `judge.ts` miden la fluidez y ajustan la resolución a cada aparato. Primero bajan los píxeles y solo después quitan efectos; cuando sobra tiempo, los devuelven.
