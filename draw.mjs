// Жеребьёвка Тайного Санты.
// Запуск: node draw.mjs
// Перемешивает участниц (никто не дарит сам себе), шифрует пару каждой
// её личным кодом и вшивает результат в friends.html. Коды пишутся в codes.txt.
import { webcrypto as crypto } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const people = ['Алина', 'Алена', 'Лена', 'Надя', 'Наташа'];
const words = ['снежок', 'ёлка', 'мандарин', 'гирлянда', 'олень', 'пряник', 'варежка', 'шарф', 'какао', 'звезда', 'санки', 'хлопушка'];

const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Один большой круг: А → Б → В → … → А. Никто не дарит себе и пар «друг другу» нет.
const order = shuffle([...people]);
const giftTo = Object.fromEntries(order.map((p, i) => [p, order[(i + 1) % order.length]]));

const norm = s => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '');
const enc = new TextEncoder();
const b64 = u => Buffer.from(u).toString('base64');

async function key(code, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(norm(code)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
}

const usedWords = shuffle([...words]);
const codes = {};
const data = [];
for (const [i, p] of people.entries()) {
  const code = `${usedWords[i]}-${10 + rnd(90)}`;
  codes[p] = code;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(code, salt), enc.encode(giftTo[p]));
  data.push({ name: p, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) });
}

const html = readFileSync('friends.html', 'utf8').replace(
  /\/\*DATA\*\/[\s\S]*?\/\*END\*\//,
  `/*DATA*/${JSON.stringify({ drawn: new Date().toISOString().slice(0, 10), people: data })}/*END*/`
);
writeFileSync('friends.html', html);
writeFileSync('codes.txt',
  'Отправь каждой подруге ТОЛЬКО её код (в личку):\n\n' +
  people.map(p => `${p}: ${codes[p]}`).join('\n') + '\n');
console.log('Готово! Пары зашифрованы в friends.html, коды — в codes.txt');
