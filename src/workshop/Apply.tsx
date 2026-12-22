import { useState } from 'react';
import { PencilLine, Check, RotateCcw } from 'lucide-react';
import type { AcademyId, AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';

export function situation(id: AcademyId, lang: AppLanguage, variant: number) {
  const t = translator(lang);
  const n = (variant % 6) + 3;
  switch (id) {
    case 'ku': {
      const span = 2 * n + 5;
      return {
        prompt: t(
          'Un puente de ' +
            span +
            ' m tiene una pieza central de 5 m y dos extremos iguales. ¿Cuánto mide cada extremo?',
          span +
            ' m-ko zubiak 5 m-ko erdiko pieza du eta bi mutur berdin. Zenbat neurtzen du mutur bakoitzak?',
          'A ' + span + ' m bridge has a 5 m centre and two equal ends. How long is each end?',
        ),
        hint: t(
          'Quita el centro antes de repartir.',
          'Kendu erdia banatu aurretik.',
          'Subtract the centre before sharing.',
        ),
        answer: String(n),
        unit: 'm',
        why: '(' + span + ' − 5) ÷ 2 = ' + n + ' m',
      };
    }
    case 'doinu': {
      const bars = 2 + (variant % 3),
        beats = 4 * bars,
        missing = beats - n;
      return {
        prompt: t(
          'En ' +
            bars +
            ' compases de 4/4 ya hay ' +
            n +
            ' negras. ¿Cuántas corcheas faltan para llenarlos sin silencios?',
          '4/4ko ' +
            bars +
            ' konpasetan ' +
            n +
            ' beltz daude. Zenbat kortxea falta dira isilunerik gabe osatzeko?',
          'There are ' +
            n +
            ' quarter notes across ' +
            bars +
            ' bars of 4/4. How many eighth notes fill the remaining beats?',
        ),
        hint: t(
          'Cada compás tiene cuatro pulsos. En uno caben dos corcheas.',
          'Konpas bakoitzak lau pultsu ditu. Bakoitzean bi kortxea sartzen dira.',
          'Each bar has four beats. Two eighth notes fit in a beat.',
        ),
        answer: String(missing * 2),
        unit: '♪',
        why: '(' + bars + ' × 4 − ' + n + ') × 2 = ' + missing * 2 + ' ♪',
      };
    }
    case 'historia': {
      const year = [1500, 1501, 1522, 1800, 1903, 1969][variant % 6],
        century = Math.ceil(year / 100);
      return {
        prompt: t(
          'El archivo recibió un documento de ' + year + '. ¿A qué siglo pertenece? Usa cifras normales.',
          'Artxiboak ' + year + 'ko agiria jaso du. Zein mendetakoa da? Idatzi zenbakiz.',
          'The archive received a document from ' + year + '. Which century is it from? Use digits.',
        ),
        hint: t(
          'El primer siglo va del año 1 al 100, incluido.',
          'Lehen mendea 1. urtetik 100.era doa, biak barne.',
          'The first century runs from year 1 through 100 inclusive.',
        ),
        answer: String(century),
        unit: t('siglo', 'mendea', 'century'),
        why:
          century * 100 - 99 + ' – ' + century * 100 + ' → ' + t('siglo ', 'mendea ', 'century ') + century,
      };
    }
    case 'bira': {
      const word = ['mendi', 'baso', 'etxe', 'herri', 'eskola', 'hiri'][variant % 6];
      const kind = (variant + Math.floor(variant / 6)) % 3;
      const suffix = [word.endsWith('a') ? 'n' : 'an', 'ra', 'tik'][kind];
      const sentence = [
        'Non dago Kimu? Kimu ___ dago.',
        'Nora doa Kimu? Kimu ___ doa.',
        'Nondik dator Kimu? Kimu ___ dator.',
      ][kind];
      return {
        prompt:
          t('Escribe la forma correcta de', 'Idatzi hitz honen forma egokia', 'Type the correct form of') +
          ' «' +
          word +
          '». ' +
          sentence,
        hint: t(
          'Distingue ubicación, destino y origen. Añade la terminación a la raíz.',
          'Bereizi kokapena, helmuga eta jatorria. Gehitu atzizkia hitzari.',
          'Distinguish location, destination and origin. Add the ending to the stem.',
        ),
        answer: word + suffix,
        unit: 'EU',
        why: word + ' + ' + suffix + ' → ' + sentence.replace('___', word + suffix),
      };
    }
    case 'natura': {
      const visits = 2 + (variant % 3);
      return {
        prompt: t(
          'Se registran ' +
            n * visits +
            ' visitas a flores. Si cada abeja hace ' +
            visits +
            ' visitas, ¿cuántas abejas participaron?',
          'Loreetan ' +
            n * visits +
            ' bisita zenbatu dira. Erle bakoitzak ' +
            visits +
            ' bisita egin baditu, zenbat erle aritu dira?',
          'Observers count ' +
            n * visits +
            ' flower visits. If each bee makes ' +
            visits +
            ' visits, how many bees took part?',
        ),
        hint: t(
          'Una visita no equivale a una abeja diferente. Agrupa las visitas.',
          'Bisita bakoitza ez da erle berri bat. Taldekatu bisitak.',
          'A visit need not mean a new bee. Group the visits.',
        ),
        answer: String(n),
        unit: t('abejas', 'erle', 'bees'),
        why: n * visits + ' ÷ ' + visits + ' = ' + n,
      };
    }
    case 'zientzia': {
      const rate = 5 * ((variant % 3) + 1);
      return {
        prompt: t(
          'Una turbina entrega ' + rate + ' kW constantes durante ' + n + ' horas. ¿Cuánta energía genera?',
          'Turbina batek ' + rate + ' kW ematen ditu ' + n + ' orduz. Zenbat energia sortzen du?',
          'A turbine delivers a steady ' + rate + ' kW for ' + n + ' hours. How much energy does it produce?',
        ),
        hint: t(
          'Multiplica la potencia por las horas.',
          'Biderkatu potentzia ordu kopuruaz.',
          'Multiply power by time in hours.',
        ),
        answer: String(rate * n),
        unit: 'kWh',
        why: rate + ' kW × ' + n + ' h = ' + rate * n + ' kWh',
      };
    }
  }
}

// Optional, untimed transfer task. No multiple-choice cues and no additional rewards.
export function Apply({ id, lang }: { id: AcademyId; lang: AppLanguage }) {
  const t = translator(lang);
  const [variant, setVariant] = useState(() => Math.floor(Math.random() * 18));
  const [entry, setEntry] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [right, setRight] = useState(false);
  const item = situation(id, lang, variant);
  return (
    <details className="apply-case">
      <summary>
        <PencilLine size={17} />
        {t('Ponlo en práctica · Sin reloj', 'Jarri praktikan · Denborarik gabe', 'Apply it · Untimed')}
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (right) {
            setVariant((v) => v + 1);
            setEntry('');
            setAttempts(0);
            setRight(false);
            return;
          }
          if (!entry.trim()) return;
          if (entry.trim().toLowerCase() === item.answer) {
            setRight(true);
            AudioManager.playSuccess();
          } else {
            setAttempts((n) => n + 1);
            AudioManager.playError();
          }
        }}
      >
        <div>
          {item.prompt}
          <span>
            <input
              aria-label={t('Respuesta', 'Erantzuna', 'Answer')}
              onKeyDown={(e) => {
                if (e.key !== 'Escape') e.stopPropagation();
              }}
              inputMode={id === 'bira' ? 'text' : 'numeric'}
              autoComplete="off"
              disabled={right}
              maxLength={24}
              value={entry}
              onChange={(e) => setEntry(e.currentTarget.value)}
            />
            {item.unit}
            <button type="submit">
              {right ? <RotateCcw size={16} /> : <Check size={16} />}
              {right
                ? t('Otro caso', 'Beste kasu bat', 'Another case')
                : t('Comprobar', 'Egiaztatu', 'Check')}
            </button>
          </span>
        </div>
        <div role="status">
          {right ? '✓ ' + item.why : attempts > 1 ? item.why : attempts ? item.hint : ''}
        </div>
      </form>
    </details>
  );
}
