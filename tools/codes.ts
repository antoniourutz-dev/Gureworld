/**
 * Codes for new players: `npx tsx tools/codes.ts 6 1 out-folder` makes six, from "Jugador 1" on.
 * It writes the SQL to run once in the Supabase editor and a page with the cards to print.
 * Both hold the codes in plain text: they never go into the repository.
 */
import { randomInt } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

/** Basque words a child can read and type: no accents, no doubts. */
export const words =
  'otso hartz azeri untxi katu txakur zaldi behi ardi ahuntz txori arrano hontza usoa enara bele sugandila igel dortoka apo marrazo izurde balea olagarro karramarro erle inurri tximeleta armiarma barraskilo eguzki ilargi izar hodei euri elur haize ekaitz tximista ostadar itsaso ibai mendi baso harri hondar uharte olatu iturri laku zuhaitz haritz pago lore hosto sagar udare gerezi marrubi mahats limoi laranja intxaur gaztaina ogi gazta ezti esne etxe zubi dorre leiho ate giltza kandela faroltxo kanpai liburu arkatz margo orri mapa itsasontzi txalupa tren hegazkin bizikleta pilota danbor txistu gitarra trikiti urre zilar perla koral kristal dragoi robot kometa planeta gaztelu altxor zapata txapel jertse poltsa aulki mahai ohe leihatila piano'.split(' ');
export function newCode(pick: (n: number) => number = (n) => randomInt(n)) {
  const a = words[pick(words.length)];
  let b = a;
  while (b === a) b = words[pick(words.length)];
  return `${a}-${b}-${String(pick(10000)).padStart(4, '0')}`;
}

if (process.argv[1]?.endsWith('codes.ts')) {
  const [n, from, out] = [Number(process.argv[2] ?? 6), Number(process.argv[3] ?? 1), process.argv[4] ?? 'codes'];
  const seen = new Set<string>();
  const list = Array.from({ length: n }, (_, i) => {
    let code = newCode();
    while (seen.has(code.replace(/-\d+$/, ''))) code = newCode();
    seen.add(code.replace(/-\d+$/, ''));
    return { label: `Jugador ${from + i}`, code };
  });
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}/players.sql`, list.map((p) => `select gureworld.new_player('${p.label}', '${p.code}');`).join('\n') + '\n');
  const card = (p: (typeof list)[number]) => `<section><h2>${p.label}</h2><p class="code">${p.code.split('-').map((w) => `<span>${w}</span>`).join(' ')}</p><p>1. Entra en <b>gureworld.vercel.app</b><br>2. Pulsa <b>«Ya tengo un código»</b><br>3. Escríbelo. Da igual con espacios, guiones o mayúsculas.</p><p class="who">Nombre: ________________________</p></section>`;
  writeFileSync(
    `${out}/cards.html`,
    `<!doctype html><html lang="es"><meta charset="utf-8"><title>Códigos de Gureworld</title><style>@page{size:A4;margin:12mm}body{margin:0;-webkit-print-color-adjust:exact;font:13pt/1.45 Nunito,"DejaVu Sans",sans-serif;color:#143047}main{display:grid;grid-template-columns:1fr 1fr;gap:8mm}section{box-sizing:border-box;height:82mm;padding:7mm;border:1.2mm solid #143047;border-radius:7mm;background:#fffaf0;break-inside:avoid}h2{margin:0;font-size:17pt}.code{margin:4mm 0;padding:3mm;border-radius:4mm;background:#ffd75a;font-size:19pt;font-weight:800;text-align:center}.code span{white-space:nowrap}p{margin:0}.who{margin-top:5mm}</style><main>${list.map(card).join('')}</main></html>`,
  );
  console.log(`${n} codes in ${out}`);
}
