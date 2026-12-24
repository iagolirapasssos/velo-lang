// AES-256-GCM, scrypt and SHA-256 for crypto.encrypt in Node.js, Bun and executables (Node's own crypto,
// so nothing from npm is needed). Web pages use aes.web.js (the same functions from @noble/ciphers and @noble/hashes).
import { R, rt } from "../core.js";
const C = (what) => { if (!R.node || !R.node.crypto) throw new Error(rt("webOnlyNode", what)); return R.node.crypto; };
const u8 = (b) => new Uint8Array(b.buffer, b.byteOffset, b.length);
export function gcmEncrypt(k, iv, pt) {
  const c = C("crypto.encrypt").createCipheriv("aes-256-gcm", k, iv);
  const a = c.update(pt), b = c.final(), t = c.getAuthTag();
  const out = new Uint8Array(a.length + b.length + t.length); out.set(a); out.set(b, a.length); out.set(t, a.length + b.length);
  return out;
}
export function gcmDecrypt(k, iv, both) {
  const d = C("crypto.decrypt").createDecipheriv("aes-256-gcm", k, iv);
  d.setAuthTag(both.subarray(both.length - 16));
  const a = d.update(both.subarray(0, both.length - 16)), b = d.final();
  const out = new Uint8Array(a.length + b.length); out.set(a); out.set(b, a.length);
  return out;
}
export const scrypt = (pw, salt, o) => u8(C("crypto.encrypt").scryptSync(pw, salt, o.dkLen, { N: o.N, r: o.r, p: o.p }));
export const sha256 = (data) => u8(C("crypto.decrypt").createHash("sha256").update(data).digest());
