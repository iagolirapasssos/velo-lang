// crypto.pq for programs joined by a bundler: imported only by the files that use it.
import { installPq } from "./std/pq-load.web.js";
import { createPq } from "./std/pq.js";
installPq(createPq);
