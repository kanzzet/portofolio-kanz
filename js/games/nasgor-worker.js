/* Memahat karakter di latar belakang supaya layar tidak macet. */
import { record } from './nasgor-clay.js?v=1';
import { build, CAST, GHOST } from './nasgor-cast.js?v=1';
onmessage = ({ data: name }) => { const parts = record(); build(CAST[name] || GHOST[name]); postMessage({ name, parts }, parts.flatMap(p => [p.pos.buffer, p.nor.buffer, p.idx.buffer, ...(p.col ? [p.col.buffer] : [])])); };
