#!/usr/bin/env node
// A program with the parts of JavaScript that need care. The test runs it in both languages.
import path, { join } from 'node:path';
import * as os from 'node:os';

/**
 * A stack.
 *   with a limit
 */
class Stack {
  static made = 0;
  #max = 3;
  items = [];
  constructor(max = 3, { name = 'stack', tag: label } = {}) { this.#max = max; this.name = name; this.label = label ?? null; Stack.made++; }
  get size() { return this.items.length; }
  set top(v) { this.items[this.items.length - 1] = v; }
  push(...xs) {
    for (const x of xs) {
      if (this.items.length >= this.#max) return false; // full
      this.items.push(x);
    }
    return true;
  }
  static of(...xs) { const s = new Stack(xs.length); s.push(...xs); return s; }
}
class Named extends Stack {
  constructor(name) { super(2, { name }); this.type = 'named'; }
  get size() { return super.size * 10; }
}

const s = Stack.of(1, 2, 3);
s.top = 9;
console.log(s.size, s.push(4), s.items.join('-'), Stack.made, new Named('n').size, new Named('q').name, new Named('z').type);

// loops
let text = '';
for (let i = 0; i < 5; i++) { if (i === 2) continue; text += i; }
for (let i = 10; i >= 0; i -= 3) text += ',' + i;
for (let i = 0, j = 9; i < j; i++, j--) { if (i % 2) continue; text += `;${i}${j}`; }
const grow = [1];
for (let i = 0; i < grow.length; i++) if (grow.length < 5) grow.push(i);
let k = 0;
do { k++; } while (k < 3);
while (true) { if (++k > 6) break; }
const re = /(\w)=(\d+)/g;
let m;
const got = [];
while ((m = re.exec('a=1 b=22 c=333')) !== null) got.push(m[1] + m[2]);
console.log(text, grow.length, k, got.join('|'));

// switch, with cases that share code and a default
function kind(x) {
  switch (typeof x) { case 'string': return 'text'; case 'number': case 'bigint': return 'number'; default: }
  switch (x) {
    case null:
    case undefined: return 'none';
    case true: { const word = 'yes'; return word; }
    default: return Array.isArray(x) ? 'list' : 'other';
  }
}
console.log([1, 'a', null, undefined, true, [], {}].map(kind).join(' '));
let steps = '';
for (const c of 'abcd') { switch (c) { case 'a': steps += 1; break; case 'b': continue; default: steps += c; } steps += '.'; }
console.log(steps);

// what is true and what is equal
const none = [], one = { a: 1 }, other = { a: 1 };
const user = { list: [], name: '' };
console.log(user.name || 'nobody', !user.name, none ? 'list' : 'no list', !none, one === other, one === one, one !== other, !!'x');
console.log(none[0] || 'first', none[0]?.x ?? 'gone', user.nothing === undefined, user?.nothing?.deep, 'a' in one, delete one.a, 'a' in one);

// assignments inside expressions, and names that VelloScript keeps for itself
let a, b, i = 0;
a = b = 4;
const xs = [5, 6, 7], type = 'T', fn = (match) => match + type;
const first = xs[i++];
[a, b] = [b + 1, a];
({ x: a, y: b = 8 } = { x: a * 2 });
const last = () => (i = i + 5);
console.log(a, b, i, first, last(), i, fn('m'), ({ type, or: 1 }).type, i > 5 && (i = 0), i);
const counts = {};
for (const w of ['x', 'y', 'x']) counts[w] = (counts[w] || 0) + 1;
for (const [w, n] of Object.entries(counts)) console.log(w, n);
const map = new Map([['k', [1, 2]]]);
for (const [key, [p, , q = 'def']] of map) console.log(key, p, q);

// texts
const quote = `<a href="${['x', 'y'].map((v) => `"${v}"`).join('')}">it's {ok}</a>`;
console.log(quote, 'back\\slash', "tab\there", `two
  lines`, `
    kept
      as is`);
console.log(+'5' + 1, -7 % 5 === -2 ? 'js' : 'velo', 7 / 2 | 0, -1 >>> 28, 2 ** 3 ** 2, (-2) ** 2, 1 + 2 + 'x' + 1 + 2);

// functions
const make = ({ n = 1, deep: { d } = { d: 7 } }, [h, ...t] = [1, 2, 3], ...more) => [n, d, h, t.length, more.length].join('');
function* count(n) { for (let q = 0; q < n; q++) yield q; }
const later = async (v) => { await null; if (v) throw new TypeError('bad ' + v); return 'fine'; };
console.log(make({}), make({ n: 2, deep: { d: 3 } }, [4], 5, 6), [...count(4)].join(''));
try { await later(1); } catch (e) { console.log(e.message, e instanceof TypeError); } finally { console.log('end'); }
console.log(await later(0), join('a', 'b'), path.basename('/x/y.txt'), typeof os.cpus === 'function', typeof notHere === 'undefined');
var n = 0;
n ||= 3; n &&= n + 1; n ??= 9;
s.push && s.items.length && (n += 1);
console.log(n, void 0 === undefined, [3, 1, 2].sort((x, y) => x - y).join(''), (() => { let z = 1; return z++ + z; })());
