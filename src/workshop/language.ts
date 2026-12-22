import { translator } from '../valley/puzzles';
import type { AppLanguage } from '../types/world';
import type { Stop } from '../valley/learning';

export function letter({ level, seed }: Stop, lang: AppLanguage) {
  const t = translator(lang);
  const places = [
    ['etxe', t('casa', 'etxea', 'house')],
    ['mendi', t('monte', 'mendia', 'mountain')],
    ['baso', t('bosque', 'basoa', 'forest')],
    ['eskola', t('escuela', 'eskola', 'school')],
    ['herri', t('pueblo', 'herria', 'village')],
  ];
  const [origin, from] = places[seed % places.length];
  const [dest, to] = places[(seed + 2) % places.length];
  const at = (s: string) => (s.endsWith('a') ? s + 'n' : s + 'an');
  const forms = (s: string) => [s + 'tik', at(s), s + 'ra'];
  const plural = (seed + level) % 2 === 1;
  const subject = plural ? 'Kimu eta Luma' : 'Kimu';
  const verbs = [
    ['dago', 'daude'],
    ['doa', 'doaz'],
    ['dator', 'datoz'],
  ][level];
  const rows = [
    {
      label: ['Non?', 'Nora?', 'Nondik?'][level],
      options: forms(level === 1 ? dest : origin),
      index: [1, 2, 0][level],
    },
    ...(level === 2 ? [{ label: 'Nora?', options: forms(dest), index: 2 }] : []),
    { label: subject, options: verbs, index: Number(plural) },
  ];
  const route = [from, '→', to];
  return {
    title: t('Correo del valle', 'Haraneko posta', 'Valley post'),
    task: [
      t(
        'Indica dónde está el remitente. Elige el lugar y el verbo.',
        'Adierazi igorlea non dagoen. Aukeratu lekua eta aditza.',
        'Say where the sender is. Choose the place and verb.',
      ),
      t(
        'Indica hacia dónde va. Haz que el verbo concuerde con el sujeto.',
        'Adierazi nora doan. Lotu aditza eta subjektua.',
        'Give the destination. Match the verb to the subject.',
      ),
      t(
        'Cuenta el viaje completo, desde el origen hasta el destino.',
        'Kontatu bidaia osoa, abiapuntutik helmugara.',
        'Describe the whole trip from origin to destination.',
      ),
    ][level],
    context: level === 0 ? from : route.join(' '),
    subject,
    rows,
    answer: rows.map((r) => r.index),
    hint: t(
      'Non indica lugar, nora destino y nondik origen. Cuenta cuántos viajan.',
      'Non kokapena da, nora helmuga eta nondik abiapuntua. Zenbat bidaiari daude?',
      'Non asks where, nora where to, nondik where from. Count the travellers.',
    ),
    why: [
      t(
        'El lugar se marca con -an o -n. Dago es singular y daude es plural.',
        'Lekuak -an edo -n hartzen du. Dago singularra da eta daude plurala.',
        'Use -an or -n for location. Dago is singular and daude is plural.',
      ),
      t(
        'El sufijo -ra marca el destino. Doa pasa a doaz con dos viajeros.',
        '-ra atzizkiak helmuga adierazten du. Bi bidaiarirekin doaz erabiltzen da.',
        'The suffix -ra marks destination. With two travellers doa becomes doaz.',
      ),
      t(
        'El origen lleva -tik y el destino -ra. Dator y datoz distinguen uno de varios.',
        'Jatorriak -tik eta helmugak -ra hartzen dute. Dator singularra da eta datoz plurala.',
        'Use -tik for origin and -ra for destination. Dator and datoz distinguish one from several.',
      ),
    ][level],
  };
}

// Fictional local sources. Their dates, authorship and claims are visible before a judgement.
export function archive({ level, seed }: Stop, lang: AppLanguage) {
  const t = translator(lang);
  const year = 1840 + (seed % 7) * 10;
  const cases = [
    {
      task: t(
        'Selecciona las dos fuentes que juntas acotan cuándo apareció el reloj en la torre.',
        'Aukeratu erlojua dorrean agertu zen garaia mugatzen duten bi iturriak.',
        'Select two sources that together bound when the clock appeared in the tower.',
      ),
      docs: [
        [
          year,
          t('Inventario', 'Inbentarioa', 'Inventory'),
          t(
            'La torre sigue sin reloj.',
            'Dorreak ez du oraindik erlojurik.',
            'The tower still has no clock.',
          ),
        ],
        [
          year + 65,
          t('Leyenda', 'Kondaira', 'Legend'),
          t('Lo trajeron gigantes.', 'Erraldoiek ekarri zuten.', 'Giants brought it.'),
        ],
        [
          year + 4,
          t('Diario', 'Egunkaria', 'Diary'),
          t(
            'Hoy oí el reloj de la torre.',
            'Gaur dorreko erlojua entzun dut.',
            'Today I heard the tower clock.',
          ),
        ],
        [
          year + 2,
          t('Factura', 'Faktura', 'Invoice'),
          t('Reparación del puente.', 'Zubiaren konponketa.', 'Bridge repairs.'),
        ],
      ],
      answer: [0, 2],
      hint: t(
        'Busca una ausencia y luego una presencia del mismo objeto.',
        'Bilatu objektu bera falta denean eta gero agertzen denean.',
        'Find an absence and a later presence of the same object.',
      ),
      why: t(
        'Sabemos que apareció entre ambos registros. No podemos fijar el día exacto.',
        'Bi agirien artean agertu zen. Ezin dugu egun zehatza jakin.',
        'It appeared between these records. We cannot pin down the exact day.',
      ),
    },
    {
      task: t(
        '¿Qué dos testimonios independientes respaldan que la riada paró el reloj?',
        'Zein bi lekukotasun independentek diote uholdeak erlojua gelditu zuela?',
        'Which two independent accounts support the claim that the flood stopped the clock?',
      ),
      docs: [
        [
          year + 8,
          t('Antología', 'Antologia', 'Anthology'),
          t(
            'Copia literal del diario del alcalde.',
            'Alkatearen egunkariaren kopia zehatza.',
            'Verbatim copy of the mayor’s diary.',
          ),
        ],
        [
          year,
          t('Relojera', 'Erlojugilea', 'Clockmaker'),
          t(
            'Retiré barro del reloj parado tras la riada.',
            'Uholdearen ondoren lokatza kendu nion gelditutako erlojuari.',
            'I removed mud from the stopped clock after the flood.',
          ),
        ],
        [
          year,
          t('Alcalde', 'Alkatea', 'Mayor'),
          t(
            'Vi pararse las agujas al entrar el agua.',
            'Ura sartzean orratzak gelditzen ikusi nituen.',
            'I saw the hands stop when water came in.',
          ),
        ],
        [
          year,
          t('Plano', 'Planoa', 'Plan'),
          t('Altura de la torre, 14 m.', 'Dorrearen altuera, 14 m.', 'Tower height, 14 m.'),
        ],
      ],
      answer: [1, 2],
      hint: t(
        'Una copia no añade un testigo. Busca dos observaciones directas.',
        'Kopia batek ez du lekukorik gehitzen. Bilatu bi behaketa zuzen.',
        'A copy adds no witness. Look for two firsthand observations.',
      ),
      why: t(
        'La relojera y el alcalde describen indicios distintos. Las copias no son observaciones independientes.',
        'Erlojugileak eta alkateak aztarna desberdinak eman dituzte. Kopiak ez dira behaketa independenteak.',
        'The clockmaker and the mayor report different clues. Copies are not independent observations.',
      ),
    },
    {
      task: t(
        'La placa afirma que el reloj original nunca se cambió. Elige dos documentos que, juntos, la contradigan.',
        'Plakak dio jatorrizko erlojua ez zela inoiz aldatu. Aukeratu hori gezurtatzen duten bi agiri.',
        'The plaque says the original clock was never replaced. Find two records that together contradict it.',
      ),
      docs: [
        [
          year,
          t('Inauguración', 'Inaugurazioa', 'Opening'),
          t('Reloj de la torre, serie A17.', 'Dorreko erlojua, A17 seriea.', 'Tower clock, serial A17.'),
        ],
        [
          year + 1,
          t('Recibo', 'Ordainagiria', 'Receipt'),
          t('Pintura para la torre.', 'Dorrerako pintura.', 'Paint for the tower.'),
        ],
        [
          year + 2,
          t('Catálogo', 'Katalogoa', 'Catalogue'),
          t('Se venden relojes B24.', 'B24 erlojuak salgai.', 'B24 clocks for sale.'),
        ],
        [
          year + 3,
          t('Inspección', 'Ikuskapena', 'Inspection'),
          t(
            'Único reloj instalado en la torre, serie B24.',
            'Dorrean dagoen erloju bakarra, B24 seriea.',
            'Only clock fitted in the tower, serial B24.',
          ),
        ],
      ],
      answer: [0, 3],
      hint: t(
        'Compara identificadores de objetos instalados. Un anuncio solo indica disponibilidad.',
        'Konparatu jarritako objektuen kodeak. Iragarkiak eskaintza besterik ez du erakusten.',
        'Compare identifiers of installed objects. An advert only shows availability.',
      ),
      why: t(
        'La serie instalada cambió de A17 a B24. La documentación no indica el motivo del cambio.',
        'Jarritako seriea A17tik B24ra aldatu zen. Agiriek ez dute arrazoia ematen.',
        'The installed series changed from A17 to B24. The records do not explain why.',
      ),
    },
  ];
  const item = cases[level];
  // Rotate the records without changing the relation between the clues.
  const order = [0, 1, 2, 3].map((i) => (i + seed) % 4);
  return {
    ...item,
    title: t('Archivo de Ortz · Ficción', 'Ortzen artxiboa · Fikzioa', 'Ortz’s archive · Fiction'),
    docs: order.map((i) => item.docs[i]),
    answer: item.answer.map((i) => order.indexOf(i)),
  };
}
