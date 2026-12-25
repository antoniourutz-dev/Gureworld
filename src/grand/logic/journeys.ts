import type { ModelId } from '../models';
import { recallFirst, shuffle, tx, type Rng, type Text } from './util';

export interface Place {
  id: string;
  name: Text;
  fact: Text;
  model: ModelId;
  scale: number;
}
export interface Question {
  /** Id of the place that answers it. */
  to: string;
  text: Text;
  why: Text;
}
export interface Order {
  key: string;
  text: Text;
  steps: Text[];
  why: Text;
}
export interface Journey {
  /** World it belongs to: passing two of its trainings opens the trip. */
  from: 'historia' | 'zientzia' | 'natura';
  places: Place[];
  ask: Question[];
  deep: Question[];
  orders: Order[];
}
const p = (id: string, model: ModelId, scale: number, name: Text, fact: Text): Place => ({ id, model, scale, name, fact });
const q = (to: string, text: Text, why: Text): Question => ({ to, text, why });
const o = (key: string, text: Text, steps: Text[], why: Text): Order => ({ key, text, steps, why });

export const journeys = {
  egipto: {
    from: 'historia',
    places: [
      p('pyramid', 'pyramid', 3.4, tx('Pirámide', 'Piramidea', 'Pyramid'), tx('Las pirámides eran tumbas de faraones. La de Keops se terminó hacia el 2560 a. C.', 'Piramideak faraoien hilobiak ziren. Keopsena K.a. 2560 inguruan amaitu zen.', 'Pyramids were tombs for pharaohs. Khufu’s was finished about 2560 BCE.')),
      p('sphinx', 'sphinx', 1.5, tx('Gran Esfinge', 'Esfinge Handia', 'Great Sphinx'), tx('La Gran Esfinge tiene cuerpo de león y cabeza humana. Se talló en la propia roca de Guiza.', 'Esfinge Handiak lehoi-gorputza eta giza burua ditu. Gizako haitzean bertan landu zuten.', 'The Great Sphinx has a lion’s body and a human head. It was carved from the rock of Giza.')),
      p('nile', 'nileboat', 1.7, tx('Nilo', 'Nilo', 'Nile'), tx('Cada verano el Nilo se desbordaba y dejaba limo, una tierra negra muy fértil.', 'Udaro Nilok gainezka egiten zuen eta limoa uzten zuen, lur beltz oso emankorra.', 'Every summer the Nile flooded and left silt, a very fertile black soil.')),
      p('temple', 'temple', 1.5, tx('Templo', 'Tenplua', 'Temple'), tx('El templo era la casa del dios. A la sala más sagrada solo entraban los sacerdotes.', 'Tenplua jainkoaren etxea zen. Gelarik sakratuenera apaizak bakarrik sartzen ziren.', 'The temple was the god’s house. Only priests entered its most sacred room.')),
      p('scribe', 'scribe', 1.7, tx('Taller del escriba', 'Eskribaren lantegia', 'Scribe’s workshop'), tx('El escriba sabía leer y escribir. Anotaba cosechas e impuestos en hojas de papiro.', 'Eskribak irakurtzen eta idazten zekien. Uztak eta zergak papiro-orrietan idazten zituen.', 'Scribes could read and write. They recorded harvests and taxes on papyrus.')),
      p('mummy', 'mummy', 1.6, tx('Sala de momias', 'Momien gela', 'Mummy room'), tx('Para conservar el cuerpo lo secaban con natrón, una sal, y lo vendaban con lino.', 'Gorputza kontserbatzeko, natroiarekin (gatz bat) lehortzen zuten eta lihoz bildu.', 'To preserve a body, they dried it with natron, a salt, and wrapped it in linen.')),
      p('rosetta', 'rosetta', 1.7, tx('Piedra de Rosetta', 'Rosetta harria', 'Rosetta Stone'), tx('Repite un texto en tres escrituras. Gracias a ella Champollion descifró los jeroglíficos en 1822.', 'Testu bera hiru idazkeratan dakar. Horri esker, Champollionek hieroglifikoak deszifratu zituen 1822an.', 'It repeats one text in three scripts. It helped Champollion decipher hieroglyphs in 1822.')),
    ],
    ask: [
      q('pyramid', tx('¿Dónde enterraron al faraón Keops?', 'Non lurperatu zuten Keops faraoia?', 'Where was the pharaoh Khufu buried?'), tx('Las pirámides eran tumbas reales.', 'Piramideak errege-hilobiak ziren.', 'Pyramids were royal tombs.')),
      q('sphinx', tx('¿Qué monumento tiene cuerpo de león?', 'Zein monumentuk du lehoi-gorputza?', 'Which monument has a lion’s body?'), tx('La esfinge une la fuerza del león y la inteligencia humana.', 'Esfingeak lehoiaren indarra eta gizakiaren adimena batzen ditu.', 'The sphinx joins a lion’s strength and human intelligence.')),
      q('nile', tx('¿Quién regalaba tierra fértil cada verano?', 'Nork ematen zuen lur emankorra udaro?', 'What brought fertile soil every summer?'), tx('La crecida del Nilo dejaba limo en los campos.', 'Niloren uraldiak limoa uzten zuen soroetan.', 'The Nile flood left silt on the fields.')),
      q('scribe', tx('Hay que anotar los sacos de trigo. ¿A quién llamas?', 'Gari-zakuak idatzi behar dira. Nori deituko diozu?', 'Someone must record the sacks of wheat. Who do you call?'), tx('Muy poca gente sabía escribir. Los escribas eran muy respetados.', 'Oso jende gutxik zekien idazten. Eskribak oso errespetatuak ziren.', 'Few people could write. Scribes were highly respected.')),
      q('mummy', tx('¿Dónde usaban natrón y vendas de lino?', 'Non erabiltzen zituzten natroia eta lihozko bendak?', 'Where did they use natron and linen bandages?'), tx('Creían que el cuerpo hacía falta para la otra vida.', 'Gorputza beste bizitzarako beharrezkoa zela uste zuten.', 'They believed the body was needed for the afterlife.')),
      q('temple', tx('¿Dónde cuidaban los sacerdotes la estatua del dios?', 'Non zaintzen zuten apaizek jainkoaren estatua?', 'Where did priests look after the god’s statue?'), tx('Cada día la lavaban, la vestían y le ofrecían comida.', 'Egunero garbitu, jantzi eta janaria eskaintzen zioten.', 'Every day they washed it, dressed it and offered it food.')),
      q('rosetta', tx('¿Qué ayudó a leer los jeroglíficos?', 'Zerk lagundu zuen hieroglifikoak irakurtzen?', 'What helped people read hieroglyphs again?'), tx('Una de sus tres escrituras era griego, que sí se conocía.', 'Hiru idazkeretako bat grekoa zen, ezaguna.', 'One of its three scripts was Greek, which people knew.')),
    ],
    deep: [
      q('nile', tx('Heródoto llamó a Egipto «don» de algo. ¿De qué?', 'Herodotok Egipto zerbaiten «oparia» zela esan zuen. Zerena?', 'Herodotus called Egypt the “gift” of something. What?'), tx('Sin el Nilo casi todo Egipto sería desierto.', 'Nilorik gabe, ia Egipto osoa basamortua litzateke.', 'Without the Nile, nearly all of Egypt would be desert.')),
      q('rosetta', tx('Tienes un texto en griego, demótico y jeroglífico. ¿Dónde estás?', 'Testu bat duzu grekoz, demotikoz eta hieroglifikoz. Non zaude?', 'You have one text in Greek, Demotic and hieroglyphs. Where are you?'), tx('Comparar un texto conocido con otro desconocido permite descifrarlo.', 'Testu ezagun bat ezezagun batekin alderatuta deszifra daiteke.', 'Comparing a known text with an unknown one makes it possible to decipher.')),
      q('mummy', tx('¿Dónde se guardaban los órganos en vasos canopos?', 'Non gordetzen ziren organoak kanopo-ontzietan?', 'Where were organs stored in canopic jars?'), tx('Hígado, pulmones, estómago e intestinos iban en vasos aparte.', 'Gibela, birikak, urdaila eta hesteak ontzi banatan sartzen ziren.', 'Liver, lungs, stomach and intestines went into separate jars.')),
      q('scribe', tx('El papiro se inventó para el trabajo de alguien. ¿De quién?', 'Papiroa norbaiten lanerako erabiltzen zen. Norenerako?', 'Papyrus was essential for whose work?'), tx('La palabra «papel» viene de «papiro».', '«Paper» hitza «papiro» hitzetik dator.', 'The word “paper” comes from “papyrus”.')),
      q('pyramid', tx('¿Qué se hizo con unos dos millones de bloques de piedra?', 'Zer egin zen bi milioi harri-bloke ingururekin?', 'What was built with about two million stone blocks?'), tx('La levantaron trabajadores organizados en cuadrillas, no solo esclavos.', 'Taldeka antolatutako langileek eraiki zuten, ez esklaboek bakarrik.', 'Organised teams of workers built it, not only slaves.')),
      q('temple', tx('¿Dónde estaban las salas llenas de columnas con forma de loto?', 'Non zeuden loto-formako zutabez betetako gelak?', 'Where were the halls full of lotus-shaped columns?'), tx('La gran sala de columnas se llama sala hipóstila.', 'Zutabez betetako gela handiari areto hipostiloa deitzen zaio.', 'A great hall of columns is called a hypostyle hall.')),
      q('sphinx', tx('¿Qué figura protege la zona de las pirámides?', 'Zein irudik babesten du piramideen ingurua?', 'Which figure guards the area of the pyramids?'), tx('Durante siglos estuvo cubierta de arena casi hasta el cuello.', 'Mendeetan hondarrez estalita egon zen ia lepora arte.', 'For centuries it was buried in sand almost to its neck.')),
    ],
    orders: [
      o('mummy', tx('¿Cómo se hacía una momia?', 'Nola egiten zen momia bat?', 'How was a mummy made?'), [tx('Lavar el cuerpo', 'Gorputza garbitu', 'Wash the body'), tx('Sacar los órganos', 'Organoak atera', 'Remove the organs'), tx('Secar con natrón', 'Natroiarekin lehortu', 'Dry with natron'), tx('Vendar con lino', 'Lihoz bildu', 'Wrap in linen'), tx('Cerrar el sarcófago', 'Sarkofagoa itxi', 'Close the coffin')], tx('Todo el proceso duraba unos 70 días.', 'Prozesu osoak 70 egun inguru irauten zuen.', 'The whole process took about 70 days.')),
      o('nile', tx('El año de un campesino', 'Nekazari baten urtea', 'A farmer’s year'), [tx('El Nilo se desborda', 'Nilok gainezka egiten du', 'The Nile floods'), tx('El agua deja limo', 'Urak limoa uzten du', 'The water leaves silt'), tx('Sembrar trigo', 'Garia erein', 'Sow wheat'), tx('Cosechar', 'Uzta bildu', 'Harvest'), tx('Pagar el impuesto', 'Zerga ordaindu', 'Pay the tax')], tx('El año egipcio tenía tres estaciones: inundación, siembra y cosecha.', 'Egiptoko urteak hiru urtaro zituen: uholdea, ereitea eta uzta.', 'The Egyptian year had three seasons: flood, sowing and harvest.')),
      o('time', tx('Historia de Egipto', 'Egiptoko historia', 'History of Egypt'), [tx('Se une todo Egipto', 'Egipto osoa batzen da', 'Egypt is united'), tx('Pirámide de Keops', 'Keopsen piramidea', 'Khufu’s pyramid'), tx('Reina Tutankamón', 'Tutankamon errege', 'Tutankhamun reigns'), tx('Reina Cleopatra', 'Kleopatra erregina', 'Cleopatra reigns'), tx('Se leen los jeroglíficos', 'Hieroglifikoak irakurtzen dira', 'Hieroglyphs are read')], tx('Cleopatra vivió más cerca de nosotros que de la construcción de la Gran Pirámide.', 'Kleopatra gugandik hurbilago bizi izan zen Piramide Handiaren eraikuntzatik baino.', 'Cleopatra lived closer to our time than to the building of the Great Pyramid.')),
    ],
  },
  makinak: {
    from: 'zientzia',
    places: [
      p('lever', 'lever', 1.5, tx('Palanca', 'Palanka', 'Lever'), tx('Cuanto más lejos del punto de apoyo empujas una palanca, menos fuerza necesitas.', 'Zenbat eta euskarritik urrunago bultzatu palanka, orduan eta indar gutxiago behar duzu.', 'The further from the pivot you push a lever, the less force you need.')),
      p('gears', 'gears', 1.6, tx('Engranajes', 'Engranajeak', 'Gears'), tx('Una rueda dentada pequeña mueve a una grande más despacio, pero con más fuerza.', 'Horzdun gurpil txiki batek handi bat motelago mugitzen du, baina indar handiagoz.', 'A small gear turns a big one more slowly, but with more force.')),
      p('motor', 'motor', 1.7, tx('Motor eléctrico', 'Motor elektrikoa', 'Electric motor'), tx('La corriente convierte una bobina en imán. Otros imanes la empujan y la hacen girar.', 'Korronteak harila iman bihurtzen du. Beste iman batzuek bultzatu eta birarazi egiten dute.', 'Current turns a coil into a magnet. Other magnets push it and make it spin.')),
      p('robot', 'robot', 1.5, tx('Robot', 'Robota', 'Robot'), tx('Un robot repite tres pasos: siente con sensores, decide con un programa y actúa con motores.', 'Robot batek hiru urrats errepikatzen ditu: sentsoreekin sentitu, programarekin erabaki eta motorrekin egin.', 'A robot repeats three steps: it senses, decides with a program and acts with motors.')),
      p('chip', 'chip', 1.8, tx('Procesador', 'Prozesadorea', 'Processor'), tx('Un procesador trabaja con dos estados, 0 y 1. Con ocho bits forma 256 combinaciones.', 'Prozesadore batek bi egoerarekin lan egiten du, 0 eta 1. Zortzi bitekin 256 konbinazio egiten ditu.', 'A processor works with two states, 0 and 1. Eight bits give 256 combinations.')),
      p('net', 'net', 1.6, tx('Internet', 'Internet', 'Internet'), tx('Internet parte cada mensaje en paquetes. Viajan por separado y se ordenan al llegar.', 'Internetek mezu bakoitza paketetan zatitzen du. Bereizita bidaiatzen dute eta iristean ordenatzen dira.', 'The internet splits each message into packets. They travel separately and are put in order on arrival.')),
      p('solar', 'solar', 1.7, tx('Panel solar', 'Eguzki-panela', 'Solar panel'), tx('Un panel solar convierte la luz en electricidad sin quemar nada. De noche no produce.', 'Eguzki-panelak argia elektrizitate bihurtzen du ezer erre gabe. Gauez ez du ekoizten.', 'A solar panel turns light into electricity without burning anything. It makes none at night.')),
    ],
    ask: [
      q('lever', tx('¿Qué usarías para levantar una roca pesada con un palo?', 'Zer erabiliko zenuke harri astun bat makila batekin altxatzeko?', 'What would you use to lift a heavy rock with a stick?'), tx('El palo y una piedra de apoyo forman una palanca.', 'Makilak eta euskarri-harri batek palanka osatzen dute.', 'The stick and a stone to rest it on make a lever.')),
      q('gears', tx('¿Qué cambias en la bici para subir una cuesta?', 'Zer aldatzen duzu bizikletan aldapa igotzeko?', 'What do you change on a bike to climb a hill?'), tx('Las marchas son ruedas dentadas unidas por la cadena.', 'Martxak kateak lotutako horzdun gurpilak dira.', 'Bike gears are toothed wheels joined by the chain.')),
      q('motor', tx('¿Qué hace girar un ventilador?', 'Zerk birarazten du haizagailu bat?', 'What makes a fan spin?'), tx('También hay motores eléctricos en lavadoras, trenes y coches.', 'Garbigailuek, trenek eta autoek ere motor elektrikoak dituzte.', 'Washing machines, trains and cars have electric motors too.')),
      q('robot', tx('¿Quién siente, decide y actúa por sí mismo?', 'Nork sentitzen, erabakitzen eta egiten du bere kabuz?', 'What senses, decides and acts by itself?'), tx('Un aspirador que esquiva muebles es un robot.', 'Altzariak saihesten dituen xurgagailua robota da.', 'A vacuum cleaner that avoids furniture is a robot.')),
      q('chip', tx('¿Qué trabaja solo con ceros y unos?', 'Zerk lan egiten du zeroekin eta batekoekin bakarrik?', 'What works only with zeros and ones?'), tx('Fotos, música y juegos se guardan como ceros y unos.', 'Argazkiak, musika eta jokoak zero eta bateko gisa gordetzen dira.', 'Photos, music and games are stored as zeros and ones.')),
      q('net', tx('¿Por dónde viaja una videollamada?', 'Nondik bidaiatzen du bideodei batek?', 'What carries a video call?'), tx('La mayor parte cruza los océanos por cables submarinos.', 'Gehienak itsaspeko kableetatik zeharkatzen ditu ozeanoak.', 'Most of it crosses the oceans through undersea cables.')),
      q('solar', tx('¿Qué da electricidad con la luz del Sol?', 'Zerk ematen du elektrizitatea Eguzkiaren argiarekin?', 'What makes electricity from sunlight?'), tx('Es una energía renovable: el Sol no se gasta por usarla.', 'Energia berriztagarria da: Eguzkia ez da agortzen erabiltzeagatik.', 'It is renewable: using it does not use up the Sun.')),
    ],
    deep: [
      q('chip', tx('¿Cuántos valores caben en 8 bits? La respuesta está en…', 'Zenbat balio sartzen dira 8 bitetan? Erantzuna hemen dago…', 'How many values fit in 8 bits? The answer is at…'), tx('2 × 2 ocho veces: 2⁸ = 256.', '2 bider 2 zortzi aldiz: 2⁸ = 256.', '2 multiplied eight times: 2⁸ = 256.')),
      q('gears', tx('10 dientes mueven a 30: gira tres veces más lento. ¿Qué es?', '10 hortzek 30 mugitzen dituzte: hiru aldiz motelago biratzen da. Zer da?', '10 teeth drive 30: it turns three times more slowly. What is it?'), tx('30 ÷ 10 = 3. Pierde velocidad y gana fuerza.', '30 ÷ 10 = 3. Abiadura galdu eta indarra irabazten du.', '30 ÷ 10 = 3. It loses speed and gains force.')),
      q('lever', tx('Unas tijeras y un balancín son dos ejemplos de…', 'Guraizeak eta zabua zeren bi adibide dira?', 'Scissors and a seesaw are two examples of…'), tx('Todas tienen punto de apoyo, fuerza y carga.', 'Denek dituzte euskarria, indarra eta karga.', 'All of them have a pivot, an effort and a load.')),
      q('motor', tx('Si lo giras a mano, produce corriente. ¿Qué máquina es?', 'Eskuz biratzen baduzu, korrontea sortzen du. Zein makina da?', 'Turn it by hand and it makes current. Which machine is it?'), tx('Al revés, un motor funciona como generador. Así trabaja un aerogenerador.', 'Alderantziz, motorrak sorgailu gisa funtzionatzen du. Horrela dabil haize-errota bat.', 'Run backwards, a motor is a generator. Wind turbines work like that.')),
      q('robot', tx('Un semáforo que detecta coches usa la misma idea que…', 'Autoak detektatzen dituen semaforo batek zeren ideia bera erabiltzen du?', 'A traffic light that detects cars uses the same idea as…'), tx('Sensor, programa y acción: es un sistema de control.', 'Sentsorea, programa eta ekintza: kontrol-sistema bat da.', 'Sensor, program and action: it is a control system.')),
      q('net', tx('Si un paquete se pierde, se vuelve a pedir. ¿Dónde pasa esto?', 'Pakete bat galtzen bada, berriro eskatzen da. Non gertatzen da hori?', 'If a packet is lost, it is requested again. Where does that happen?'), tx('Por eso una página puede cargar a trozos.', 'Horregatik karga daiteke orri bat zatika.', 'That is why a page can load in pieces.')),
      q('solar', tx('Necesita una batería para dar luz por la noche. ¿Qué es?', 'Bateria behar du gauez argia emateko. Zer da?', 'It needs a battery to give light at night. What is it?'), tx('La batería guarda de día lo que se usa de noche.', 'Bateriak egunez gordetzen du gauez erabiltzen dena.', 'The battery stores by day what is used at night.')),
    ],
    orders: [
      o('net', tx('¿Cómo llega un mensaje?', 'Nola iristen da mezu bat?', 'How does a message arrive?'), [tx('Escribes el texto', 'Testua idazten duzu', 'You write the text'), tx('Se parte en paquetes', 'Paketetan zatitzen da', 'It splits into packets'), tx('Viajan por la red', 'Sarean bidaiatzen dute', 'They cross the network'), tx('Se ordenan al llegar', 'Iristean ordenatzen dira', 'They are put in order'), tx('Tu amiga lo lee', 'Zure lagunak irakurtzen du', 'Your friend reads it')], tx('Todo esto suele tardar menos de un segundo.', 'Hori guztia segundo bat baino gutxiagoan gertatu ohi da.', 'All this usually takes less than a second.')),
      o('design', tx('¿Cómo se inventa algo?', 'Nola asmatzen da zerbait?', 'How do you invent something?'), [tx('Encontrar un problema', 'Arazo bat aurkitu', 'Find a problem'), tx('Dibujar ideas', 'Ideiak marraztu', 'Sketch ideas'), tx('Construir un prototipo', 'Prototipoa eraiki', 'Build a prototype'), tx('Probarlo', 'Probatu', 'Test it'), tx('Mejorarlo', 'Hobetu', 'Improve it')], tx('Casi ningún invento funciona a la primera. Probar y mejorar es parte del trabajo.', 'Ia asmakizun batek ere ez du lehenengoan funtzionatzen. Probatzea eta hobetzea lanaren parte da.', 'Hardly any invention works first time. Testing and improving are part of the job.')),
      o('robot', tx('Un robot riega una planta', 'Robot batek landare bat ureztatzen du', 'A robot waters a plant'), [tx('Medir la humedad', 'Hezetasuna neurtu', 'Measure moisture'), tx('Comparar con el límite', 'Mugarekin alderatu', 'Compare with the limit'), tx('Decidir si hay que regar', 'Ureztatu behar den erabaki', 'Decide whether to water'), tx('Abrir el agua', 'Ura ireki', 'Turn on the water'), tx('Volver a medir', 'Berriro neurtu', 'Measure again')], tx('Volver a medir cierra el bucle. Se llama retroalimentación.', 'Berriro neurtzeak begizta ixten du. Berrelikadura deitzen zaio.', 'Measuring again closes the loop. That is called feedback.')),
    ],
  },
  bizia: {
    from: 'natura',
    places: [
      p('seed', 'sprout', 1.7, tx('Semillero', 'Hazitegia', 'Seedbed'), tx('Una semilla necesita agua, aire y una temperatura adecuada para germinar. Primero sale la raíz.', 'Hazi batek ura, airea eta tenperatura egokia behar ditu ernetzeko. Lehenengo sustraia ateratzen da.', 'A seed needs water, air and the right temperature to sprout. The root comes out first.')),
      p('leaf', 'bigleaf', 1.6, tx('Hoja gigante', 'Hosto erraldoia', 'Giant leaf'), tx('En la hoja, la planta usa luz, agua y dióxido de carbono para fabricar azúcar. Suelta oxígeno.', 'Hostoan, landareak argia, ura eta karbono dioxidoa erabiltzen ditu azukrea egiteko. Oxigenoa askatzen du.', 'In its leaves a plant uses light, water and carbon dioxide to make sugar. It releases oxygen.')),
      p('flower', 'bigflower', 1.6, tx('Flor y abeja', 'Lorea eta erlea', 'Flower and bee'), tx('La abeja lleva polen de una flor a otra. Después la flor se convierte en fruto con semillas.', 'Erleak polena lore batetik bestera eramaten du. Gero, lorea hazidun fruitu bihurtzen da.', 'Bees carry pollen from flower to flower. Then the flower becomes a fruit with seeds.')),
      p('butterfly', 'butterfly', 1.7, tx('Mariposario', 'Tximeleta-etxea', 'Butterfly house'), tx('La oruga se encierra en una crisálida y sale convertida en mariposa. Es una metamorfosis.', 'Beldarra krisalida batean sartzen da eta tximeleta bihurtuta ateratzen da. Metamorfosia da.', 'A caterpillar shuts itself in a chrysalis and comes out a butterfly. That is metamorphosis.')),
      p('pond', 'frog', 1.9, tx('Charca', 'Putzua', 'Pond'), tx('El renacuajo respira por branquias. Cuando es rana, respira con pulmones y también por la piel.', 'Zapaburuak zakatzen bidez arnasten du. Igel denean, birikekin eta azaletik ere bai.', 'A tadpole breathes with gills. As a frog it uses lungs and also its skin.')),
      p('fungi', 'fungi', 1.7, tx('Tronco con setas', 'Perretxikodun enborra', 'Log with mushrooms'), tx('Las setas no son plantas: son hongos. Descomponen restos y devuelven nutrientes al suelo.', 'Perretxikoak ez dira landareak: onddoak dira. Hondarrak deskonposatu eta mantenugaiak lurrera itzultzen dituzte.', 'Mushrooms are not plants but fungi. They break down remains and return nutrients to the soil.')),
      p('nest', 'nest', 1.7, tx('Nido', 'Habia', 'Nest'), tx('Las aves son ovíparas. Los padres dan calor a los huevos hasta que nacen los pollos.', 'Hegaztiak obiparoak dira. Gurasoek arrautzak berotzen dituzte txitak jaio arte.', 'Birds lay eggs. The parents keep them warm until the chicks hatch.')),
    ],
    ask: [
      q('seed', tx('¿Dónde empieza la vida de un roble?', 'Non hasten da haritz baten bizitza?', 'Where does an oak’s life begin?'), tx('La bellota es la semilla del roble.', 'Ezkurra haritzaren hazia da.', 'An acorn is an oak’s seed.')),
      q('leaf', tx('¿Dónde fabrica la planta su comida?', 'Non egiten du landareak bere janaria?', 'Where does a plant make its food?'), tx('Eso es la fotosíntesis. La clorofila da el color verde.', 'Hori fotosintesia da. Klorofilak ematen du kolore berdea.', 'That is photosynthesis. Chlorophyll gives the green colour.')),
      q('flower', tx('¿Dónde deja la abeja el polen?', 'Non uzten du erleak polena?', 'Where does a bee leave pollen?'), tx('A cambio la flor le da néctar.', 'Trukean, loreak nektarra ematen dio.', 'In return the flower gives it nectar.')),
      q('butterfly', tx('¿Quién pasa por una crisálida?', 'Nor igarotzen da krisalida batetik?', 'What goes through a chrysalis stage?'), tx('Huevo, oruga, crisálida y mariposa.', 'Arrautza, beldarra, krisalida eta tximeleta.', 'Egg, caterpillar, chrysalis and butterfly.')),
      q('pond', tx('¿Quién nace con branquias y crece con pulmones?', 'Nor jaiotzen da zakatzekin eta hazten birikekin?', 'What starts with gills and grows lungs?'), tx('Los anfibios viven entre el agua y la tierra.', 'Anfibioak uraren eta lurraren artean bizi dira.', 'Amphibians live between water and land.')),
      q('fungi', tx('¿Quién recicla las hojas caídas del bosque?', 'Nork birziklatzen ditu basoan eroritako hostoak?', 'What recycles the fallen leaves in a forest?'), tx('Hongos y bacterias son descomponedores.', 'Onddoak eta bakterioak deskonposatzaileak dira.', 'Fungi and bacteria are decomposers.')),
      q('nest', tx('¿Dónde incuban los petirrojos sus huevos?', 'Non txitatzen dituzte txantxangorriek arrautzak?', 'Where do robins incubate their eggs?'), tx('Incubar es dar calor para que el embrión se desarrolle.', 'Txitatzea beroa ematea da enbrioia garatzeko.', 'Incubating means keeping the embryo warm so it can develop.')),
    ],
    deep: [
      q('leaf', tx('Entra dióxido de carbono y sale oxígeno. ¿Dónde?', 'Karbono dioxidoa sartu eta oxigenoa ateratzen da. Non?', 'Carbon dioxide goes in and oxygen comes out. Where?'), tx('El intercambio ocurre por unos poros llamados estomas.', 'Trukea estoma izeneko poroen bidez gertatzen da.', 'The exchange happens through pores called stomata.')),
      q('fungi', tx('No tiene clorofila ni come como un animal. ¿Qué es?', 'Ez du klorofilarik eta ez du animaliek bezala jaten. Zer da?', 'It has no chlorophyll and does not eat like an animal. What is it?'), tx('Los hongos forman un reino propio, distinto de plantas y animales.', 'Onddoek erreinu propioa osatzen dute, landareetatik eta animalietatik bereizia.', 'Fungi have a kingdom of their own, apart from plants and animals.')),
      q('seed', tx('Puede esperar meses sin crecer hasta que llueve. ¿Quién?', 'Hilabeteak itxaron ditzake hazi gabe euria egin arte. Nork?', 'It can wait for months without growing until it rains. What?'), tx('Ese descanso se llama latencia.', 'Atseden horri latentzia deitzen zaio.', 'That rest is called dormancy.')),
      q('flower', tx('Si desaparecen las abejas, ¿qué se queda sin fruto?', 'Erleak desagertzen badira, zer geratzen da fruiturik gabe?', 'If bees disappear, what is left without fruit?'), tx('Muchas plantas que comemos dependen de los polinizadores.', 'Jaten ditugun landare asko polinizatzaileen mende daude.', 'Many plants we eat depend on pollinators.')),
      q('nest', tx('Animal de sangre caliente, con plumas y huevos de cáscara dura. ¿Dónde está?', 'Odol beroko animalia, lumekin eta azal gogorreko arrautzekin. Non dago?', 'A warm-blooded animal with feathers and hard-shelled eggs. Where is it?'), tx('Las aves descienden de dinosaurios.', 'Hegaztiak dinosauroen ondorengoak dira.', 'Birds are descended from dinosaurs.')),
      q('pond', tx('Su piel debe estar húmeda para respirar. ¿Quién es?', 'Azala heze eduki behar du arnasteko. Nor da?', 'Its skin must stay moist so it can breathe. What is it?'), tx('Por eso los anfibios sufren mucho la contaminación del agua.', 'Horregatik, anfibioek asko sufritzen dute uraren kutsadura.', 'That is why water pollution harms amphibians so much.')),
      q('butterfly', tx('De joven come hojas y de adulta bebe néctar. ¿Quién es?', 'Gaztetan hostoak jaten ditu eta heldutan nektarra edaten du. Nor da?', 'When young it eats leaves, as an adult it drinks nectar. What is it?'), tx('Así madres e hijas no compiten por la misma comida.', 'Horrela, helduak eta gazteak ez dira janari beragatik lehiatzen.', 'That way adults and young do not compete for the same food.')),
    ],
    orders: [
      o('plant', tx('La vida de una planta', 'Landare baten bizitza', 'The life of a plant'), [tx('La semilla cae', 'Hazia erortzen da', 'The seed falls'), tx('Sale la raíz', 'Sustraia ateratzen da', 'The root comes out'), tx('Crecen las hojas', 'Hostoak hazten dira', 'Leaves grow'), tx('Se abre la flor', 'Lorea irekitzen da', 'The flower opens'), tx('Madura el fruto', 'Fruitua heltzen da', 'The fruit ripens')], tx('Dentro del fruto hay semillas nuevas, y el ciclo empieza otra vez.', 'Fruituaren barruan hazi berriak daude, eta zikloa berriro hasten da.', 'New seeds are inside the fruit, and the cycle starts again.')),
      o('frog', tx('La vida de una rana', 'Igel baten bizitza', 'The life of a frog'), [tx('Huevos en el agua', 'Arrautzak uretan', 'Eggs in the water'), tx('Renacuajo', 'Zapaburua', 'Tadpole'), tx('Le salen patas', 'Hankak ateratzen zaizkio', 'It grows legs'), tx('Pierde la cola', 'Isatsa galtzen du', 'It loses its tail'), tx('Rana adulta', 'Igel heldua', 'Adult frog')], tx('Suele tardar unos tres meses en salir del agua.', 'Hiru hilabete inguru behar izaten ditu uretik ateratzeko.', 'It usually takes about three months to leave the water.')),
      o('water', tx('El viaje del agua', 'Uraren bidaia', 'The journey of water'), [tx('El Sol calienta el mar', 'Eguzkiak itsasoa berotzen du', 'The Sun warms the sea'), tx('El agua se evapora', 'Ura lurruntzen da', 'Water evaporates'), tx('Se forman nubes', 'Hodeiak sortzen dira', 'Clouds form'), tx('Llueve en el monte', 'Mendian euria egiten du', 'It rains on the hills'), tx('El río vuelve al mar', 'Ibaia itsasora itzultzen da', 'The river returns to the sea')], tx('El agua que bebes hoy ya ha dado muchas vueltas a este ciclo.', 'Gaur edaten duzun urak itzuli asko egin ditu ziklo honetan.', 'The water you drink today has been round this cycle many times.')),
    ],
  },
} satisfies Record<string, Journey>;
export type JourneyId = keyof typeof journeys;
export const journeyIds = Object.keys(journeys) as JourneyId[];

export function journeyQuestions(id: JourneyId, level: number, misses: string[], r: Rng) {
  const j: Journey = journeys[id];
  return recallFirst(r, level ? j.deep : j.ask, (x) => x.to, misses, level ? 7 : 5);
}
export const journeyOrders = (id: JourneyId, misses: string[], r: Rng) =>
  recallFirst(r, (journeys[id] as Journey).orders, (x) => x.key, misses, 3).map((x) => {
    let mixed = shuffle(r, x.steps.map((_, i) => i));
    while (mixed.every((v, i) => v === i)) mixed = shuffle(r, mixed);
    return { ...x, mixed };
  });
