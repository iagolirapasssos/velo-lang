// AES-256-GCM, scrypt and SHA-256 for crypto.encrypt in web pages, from @noble/ciphers and @noble/hashes
// by Paul Miller (MIT). Node.js, Bun and executables use aes.js (Node's own crypto) instead.
import { gcm } from "@noble/ciphers/aes.js";
import { scrypt as scryptN } from "@noble/hashes/scrypt.js";
import { sha256 as sha256N } from "@noble/hashes/sha2.js";
export const gcmEncrypt = (k, iv, pt) => gcm(k, iv).encrypt(pt);
export const gcmDecrypt = (k, iv, both) => gcm(k, iv).decrypt(both);
export const scrypt = (pw, salt, o) => scryptN(pw, salt, o);
export const sha256 = (data) => sha256N(data);
