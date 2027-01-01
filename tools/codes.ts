/**
 * Codes for new players: `npx tsx tools/codes.ts out-folder 7 otso katu` makes two, from "Jugador 7" on, with those words.
 * It writes the SQL to run once in the Supabase editor and a page with the cards to print.
 * Both hold the codes in plain text: they never go into the repository.
 */
import { randomInt } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

/** Basque words a child can read and type: no accents, no doubts. */
export const words =
  'otso hartz azeri untxi katu txakur zaldi behi ardi ahuntz txori arrano hontza usoa enara bele sugandila igel dortoka apo marrazo izurde balea olagarro karramarro erle inurri tximeleta armiarma barraskilo eguzki ilargi izar hodei euri elur haize ekaitz tximista ostadar itsaso ibai mendi baso harri hondar uharte olatu iturri laku zuhaitz haritz pago lore hosto sagar udare gerezi marrubi mahats limoi laranja intxaur gaztaina ogi gazta ezti esne etxe zubi dorre leiho ate giltza kandela faroltxo kanpai liburu arkatz margo orri mapa itsasontzi txalupa tren hegazkin bizikleta pilota danbor txistu gitarra trikiti urre zilar perla koral kristal dragoi robot kometa planeta gaztelu altxor zapata txapel jertse poltsa aulki mahai ohe leihatila piano'.split(' ');
/** Four figures that are not the first ones anybody would try: no years, no 1234, no 7777. */
export function figures(pick: (n: number) => number = (n) => randomInt(n)) {
  for (;;) {
    const f = String(pick(10000)).padStart(4, '0');
    if (!/^(19|20)|^(\d)\2\2\2$|^(0123|1234|2345|3456|4567|5678|6789|9876|4321|1212|0007)$/.test(f)) return f;
  }
}
export const newCode = (word = words[randomInt(words.length)]) => `${word}-${figures()}`;

if (process.argv[1]?.endsWith('codes.ts')) {
  const [out, from, ...given] = process.argv.slice(2);
  if (!out || !Number(from) || !given.length || given.some((w) => !/^[a-z]{3,40}$/.test(w)) || new Set(given).size < given.length) throw new Error('codes.ts folder first-number word word…  (different words, a to z, three letters or more)');
  const list = given.map((w, i) => ({ label: `Jugador ${Number(from) + i}`, code: newCode(w) }));
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}/players.sql`, list.map((p) => `select gureworld.new_player('${p.label}', '${p.code}');`).join('\n') + '\n');
  const card = (p: (typeof list)[number]) => `<section><h2>${p.label}</h2><p class="code">${p.code.split('-').map((w) => `<span>${w}</span>`).join(' ')}</p><p>1. Entra en <b>gureworld.vercel.app</b><br>2. Pulsa <b>«Ya tengo un código»</b><br>3. Escribe la palabra y los cuatro números.</p></section>`;
  writeFileSync(
    `${out}/cards.html`,
    `<!doctype html><html lang="es"><meta charset="utf-8"><title>Códigos de Gureworld</title><style>@page{size:A4;margin:12mm}body{margin:0;-webkit-print-color-adjust:exact;font:10.5pt/1.4 Nunito,"DejaVu Sans",sans-serif;color:#143047}main{display:grid;grid-template-columns:1fr 1fr;gap:8mm}section{box-sizing:border-box;height:62mm;padding:6mm;border:1.2mm solid #143047;border-radius:7mm;background:#fffaf0;break-inside:avoid}h2{margin:0;font-size:17pt}.code{margin:3mm 0;padding:3mm;border-radius:4mm;background:#ffd75a;font-size:22pt;font-weight:800;text-align:center}.code span{white-space:nowrap}p{margin:0}.who{margin-top:5mm}</style><main>${list.map(card).join('')}</main></html>`,
  );
  console.log(`${list.length} codes in ${out}`);
}
