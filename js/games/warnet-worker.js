/* Memahat bagian-bagian badan di latar belakang supaya layar tidak macet. */
import { carve } from './warnet-cast.js?v=1';
onmessage = ({ data: k }) => { const p = carve(k), l = []; for (const d of [p.fine, p.thin]) l.push(d.pos.buffer, d.nor.buffer, d.col.buffer, d.idx.buffer); postMessage({ k, p }, l); };
