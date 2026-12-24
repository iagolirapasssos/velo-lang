// crypto.pq in Node.js, Bun and executables: always there.
// Web pages use pq-load.web.js instead, which loads velo-pq.mjs only when a program uses crypto.pq.
import { createPq } from "./pq.js";
import { Named, str } from "../core.js";
export const pq = createPq({ Named, str });
export const pqReady = () => true;
export function installPq() {}
