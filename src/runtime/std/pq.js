// crypto.pq: post-quantum cryptography, safe against attackers with quantum computers.
// Uses the NIST standards FIPS 203 (ML-KEM, "Kyber"), FIPS 204 (ML-DSA, "Dilithium") and
// FIPS 205 (SLH-DSA, "SPHINCS+"), and X-Wing (ML-KEM-768 + X25519) for seal/open.
// The algorithms come from @noble/post-quantum and @noble/ciphers by Paul Miller (MIT license):
// https://github.com/paulmillr/noble-post-quantum  https://github.com/paulmillr/noble-ciphers
//
//   use crypto
//   let me = crypto.pq.seal_keys()                 # {public, secret}
//   let box = crypto.pq.seal("hello", me.public)   # anyone with the public key can seal
//   print(crypto.pq.open(box, me.secret))          # only the secret key opens
//
// Keys and signatures are text (the algorithm name, ":" and base64), so they can be saved and sent.
import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";
import {
  slh_dsa_sha2_128f, slh_dsa_sha2_128s, slh_dsa_sha2_192f, slh_dsa_sha2_192s, slh_dsa_sha2_256f, slh_dsa_sha2_256s,
} from "@noble/post-quantum/slh-dsa.js";
import { ml_kem768_x25519 } from "@noble/post-quantum/hybrid.js";
import { gcm } from "@noble/ciphers/aes.js";

// createPq({ Named, str }) builds crypto.pq. It takes Named and str from the runtime, so web pages can
// load this file only when a program uses crypto.pq (velo-pq.mjs) and still share the runtime's classes.
export function createPq({ Named, str }) {
const KEM = { "ml-kem-512": ml_kem512, "ml-kem-768": ml_kem768, "ml-kem-1024": ml_kem1024, "x-wing": ml_kem768_x25519 };
const SIG = {
  "ml-dsa-44": ml_dsa44, "ml-dsa-65": ml_dsa65, "ml-dsa-87": ml_dsa87,
  "slh-dsa-128f": slh_dsa_sha2_128f, "slh-dsa-128s": slh_dsa_sha2_128s, "slh-dsa-192f": slh_dsa_sha2_192f,
  "slh-dsa-192s": slh_dsa_sha2_192s, "slh-dsa-256f": slh_dsa_sha2_256f, "slh-dsa-256s": slh_dsa_sha2_256s,
};

const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const utf8 = (s) => new TextEncoder().encode(str(s));
const bytesOf = (m) => (m instanceof Uint8Array ? m : Array.isArray(m) ? Uint8Array.from(m) : utf8(m));
const rnd = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));

const opts = (a) => (a.length && a[a.length - 1] instanceof Named ? a.pop().o : {});
const pick = (table, name, what) => {
  const alg = table[String(name).toLowerCase()];
  if (!alg) throw new Error(`crypto.pq: unknown ${what} "${name}". Use one of: ${Object.keys(table).join(", ")}`);
  return alg;
};
// "ml-kem-768:public:BASE64" -> [algorithm name, kind, bytes]
function readKey(text, kind, table) {
  const m = /^([a-z0-9-]+):(public|secret):([A-Za-z0-9+/=]+)$/.exec(str(text).trim());
  if (!m) throw new Error(`crypto.pq: this is not a VelloScript post-quantum ${kind} key`);
  if (m[2] !== kind) throw new Error(`crypto.pq: a ${m[2]} key was given where the ${kind} key is needed`);
  if (!table[m[1]]) throw new Error(`crypto.pq: a "${m[1]}" key cannot be used here`);
  return [m[1], table[m[1]], unb64(m[3])];
}
const keyPair = (name, k) => ({ algorithm: name, public: `${name}:public:${b64(k.publicKey)}`, secret: `${name}:secret:${b64(k.secretKey)}` });

return {
  algorithms: () => ({ kem: Object.keys(KEM), sign: Object.keys(SIG) }),

  // key exchange (KEM): both sides end up with the same 32 secret bytes, usable with crypto.encrypt
  kem_keys(...a) { const o = opts(a); const name = String(o.algorithm ?? a[0] ?? "ml-kem-768").toLowerCase(); return keyPair(name, pick(KEM, name, "key exchange").keygen()); },
  encapsulate(pub) {
    const [, alg, key] = readKey(pub, "public", KEM);
    const r = alg.encapsulate(key);
    return { shared: Array.from(r.sharedSecret), cipher: b64(r.cipherText) };
  },
  decapsulate(cipher, secret) {
    const [, alg, key] = readKey(secret, "secret", KEM);
    return Array.from(alg.decapsulate(unb64(str(cipher)), key));
  },

  // signatures: ml-dsa-65 by default; slh-dsa-* is hash-based (bigger and slower, but relies only on hashes)
  sign_keys(...a) { const o = opts(a); const name = String(o.algorithm ?? a[0] ?? "ml-dsa-65").toLowerCase(); return keyPair(name, pick(SIG, name, "signature").keygen()); },
  sign(message, secret) {
    const [, alg, key] = readKey(secret, "secret", SIG);
    return b64(alg.sign(bytesOf(message), key));
  },
  verify(message, signature, pub) {
    const [, alg, key] = readKey(pub, "public", SIG);
    try { return alg.verify(unb64(str(signature)), bytesOf(message), key); } catch { return false; }
  },

  // seal/open: encrypt for someone's public key. X-Wing (ML-KEM-768 + X25519) and AES-256-GCM:
  // it stays safe if either ML-KEM or X25519 is broken.
  seal_keys: () => keyPair("x-wing", ml_kem768_x25519.keygen()),
  seal(text, pub) {
    const [name, alg, key] = readKey(pub, "public", KEM);
    const { cipherText, sharedSecret } = alg.encapsulate(key);
    const nonce = rnd(12);
    const data = gcm(sharedSecret, nonce, utf8(name)).encrypt(utf8(text));
    return ["pq1", name, b64(cipherText), b64(nonce), b64(data)].join(".");
  },
  open(box, secret) {
    const p = str(box).split(".");
    if (p.length !== 5 || p[0] !== "pq1") throw new Error("crypto.pq.open: this is not a box made by crypto.pq.seal");
    const [name, alg, key] = readKey(secret, "secret", KEM);
    if (name !== p[1]) throw new Error(`crypto.pq.open: the box was sealed for a ${p[1]} key, not ${name}`);
    const shared = alg.decapsulate(unb64(p[2]), key);
    // throws if the box was changed or the key is wrong
    return new TextDecoder().decode(gcm(shared, unb64(p[3]), utf8(name)).decrypt(unb64(p[4])));
  },
};
}
