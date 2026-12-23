/* Outfit Oren. Tiap outfit mengembalikan bagian tambahan untuk kepala dan badan,
   plus warna lengan (arm), telapak (paw), celana (leg), dan sepatu (foot). */
import * as T from '../vendor/three.module.min.js';

const ball = (x, y = x, z = x) => ({ g: new T.SphereGeometry(1, 22, 16), scale: [x, y, z] });
const box = (w, h, d) => ({ g: new T.BoxGeometry(w, h, d) });
const tube = (a, b, h, open = false) => ({ g: new T.CylinderGeometry(a, b, h, 26, 1, open) });
const ringOf = (r, t) => ({ g: new T.TorusGeometry(r, t, 8, 28), rot: [Math.PI / 2, 0, 0] });
const BW = .35, BZ = .33;

const shirt = (color, k = 1.05) => ({ ...ball(BW * k, .4, BZ * k), color, at: [-.012, .43, 0] });
const belt = (color, y = .2, h = .1) => ({ ...tube(BW * 1.02, BW * 1.03, h), color, at: [0, y, 0], scale: [1, 1, BZ / BW] });
const cape = (color, w = .62, h = .95) => ({ g: new T.CylinderGeometry(.3, w, h, 20, 1, true, Math.PI + .3, Math.PI - .6), color, at: [.02, .34, 0] });
const band = color => [
  { ...tube(.445, .46, .12, true), color, at: [0, .235, 0], scale: [.94, 1, 1] },
  { ...ball(.07), color, at: [-.42, .22, 0] },
  ...[-1, 1].map(z => ({ ...ball(.23, .055, .035), color, at: [-.6, .13, z * .07], rot: [0, z * .25, .45] }))
];

export const OUTFITS = [
  { key: 'merah', name: 'Ikat Merah', note: 'Gaya asli Oren, jagoan gang.', price: 0, make: () => ({ head: band('#d8261c') }) },
  {
    key: 'petani', name: 'Anak Sawah', note: 'Caping bambu, singlet putih, dan sarung kotak.', price: 0,
    make: () => ({
      head: [
        { g: new T.ConeGeometry(.74, .42, 30), color: '#e3bd6c', at: [-.02, .5, 0] },
        ...[.7, .5, .3].map((r, i) => ({ ...ringOf(r, .014), color: '#a87a35', at: [-.02, .3 + i * .112, 0] })),
        { ...ball(.06), color: '#a87a35', at: [-.02, .72, 0] }
      ],
      body: [
        shirt('#f7f4ea'), { ...ball(BW * .55, .2, BZ * .62), color: '#ffe9c9', at: [.19, .66, 0] },
        { ...tube(BW, BW * 1.1, .3), color: '#2d5f9e', at: [0, .1, 0], scale: [1, 1, BZ / BW] },
        ...[.02, .12, .22].map((y, i) => ({ ...tube(BW * 1.04, BW * 1.07, .022), color: i % 2 ? '#f2c230' : '#f7f4ea', at: [0, y, 0], scale: [1, 1, BZ / BW] }))
      ]
    })
  },
  {
    key: 'ustad', name: 'Pak Ustad', note: 'Peci hitam, baju koko, sarung hijau, dan tasbih.', price: 100,
    make: () => ({
      arm: '#fbfaf4', foot: '#6b4226',
      head: [
        { ...tube(.4, .425, .27), color: '#1d1f24', at: [-.03, .36, 0], rot: [0, 0, .05], scale: [.95, 1, 1] },
        { ...ringOf(.405, .012), color: '#c9a24a', at: [-.03, .27, 0], rot: [Math.PI / 2, .05, 0], scale: [.97, 1, 1] }
      ],
      body: [
        shirt('#fbfaf4', 1.08), { ...tube(.2, .23, .09, true), color: '#fbfaf4', at: [.01, .8, 0] },
        { ...ball(.04, .25, .05), color: '#2f7d5b', at: [.345, .52, 0], rot: [0, 0, .12] },
        ...[.4, .5, .6].map(y => ({ ...ball(.018), color: '#e8c35a', at: [.392 - Math.max(0, y - .5) * .25, y, 0] })),
        { ...tube(BW * 1.03, BW * 1.16, .36), color: '#2f7d5b', at: [0, .06, 0], scale: [1, 1, BZ / BW] },
        ...[-.06, .04, .14].map((y, i) => ({ ...tube(BW * (1.085 - y * .3), BW * (1.1 - y * .3), .02), color: i === 1 ? '#e8c35a' : '#dff0e4', at: [0, y, 0], scale: [1, 1, BZ / BW] })),
        // sorban di kedua bahu
        { ...ringOf(.27, .07), color: '#e9efe6', at: [-.02, .79, 0] },
        ...[-1, 1].flatMap(z => [{ ...ball(.05, .24, .085), color: '#e9efe6', at: [.27, .57, z * .2], rot: [0, 0, .28] }, { ...ball(.053, .03, .088), color: '#2f7d5b', at: [.325, .4, z * .2], rot: [0, 0, .28] }]),
        // tasbih di pinggang
        ...Array.from({ length: 14 }, (_, i) => { const t = i / 14 * Math.PI * 2; return { ...ball(.024), color: '#7a4320', at: [.4, .07 + Math.cos(t) * .12, .13 + Math.sin(t) * .08] }; }),
        { ...ball(.02, .06, .02), color: '#e8c35a', at: [.41, -.1, .13] }
      ]
    })
  },
  {
    key: 'bajak', name: 'Kapten Oyen', note: 'Bajak laut paling ditakuti di empang.', price: 200,
    make: () => ({
      arm: '#f7f4ea', leg: '#5a3a28', foot: '#2a1a14', patch: true,
      head: [
        { ...ball(.6, .05, .66), color: '#231d22', at: [-.04, .3, 0], rot: [0, 0, .06] }, { ...ball(.37, .3, .39), color: '#2e262d', at: [-.05, .36, 0] },
        { ...ball(.06, .23, .46), color: '#231d22', at: [.35, .44, 0], rot: [0, 0, -.12] }, { ...ball(.05, .21, .4), color: '#231d22', at: [-.45, .43, 0], rot: [0, 0, .2] },
        { ...tube(.385, .39, .06, true), color: '#c8281c', at: [-.05, .37, 0] },
        ...Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4; return { ...ball(.028), color: '#f2c230', at: [.375, .445 + .215 * Math.sqrt(1 - t * t * .9), t * .4] }; }),
        { ...ball(.03, .085, .08), color: '#ffffff', at: [.415, .47, 0] }, { ...box(.03, .05, .09), color: '#ffffff', at: [.425, .385, 0] },
        ...[-1, 1].map(z => ({ ...ball(.018, .024, .022), color: '#231d22', at: [.443, .475, z * .032] })),
        { g: new T.TorusGeometry(.06, .016, 6, 14), color: '#f2c230', at: [-.04, -.14, .47] }
      ],
      body: [
        shirt('#f7f4ea', 1.05), ...[.34, .47, .6, .72].map(y => ({ ...ringOf(1, .055), color: '#c8281c', at: [-.012, y, 0], rot: [Math.PI / 2, 0, 0], scale: [BW * 1.05 * Math.sqrt(1 - ((y - .43) / .4) ** 2), BZ * 1.05 * Math.sqrt(1 - ((y - .43) / .4) ** 2), .35] })),
        belt('#2a1a14', .17, .13), { ...box(.05, .15, .17), color: '#f2c230', at: [.35, .17, 0] },
        { ...ball(BW * .75, .36, BZ * 1.16), color: '#7a1f2a', at: [-.17, .46, 0] }
      ]
    })
  },
  {
    key: 'pendekar', name: 'PSHT Serlok Tak Parani', note: 'Kirim lokasi, langsung didatangi.', price: 350,
    make: () => ({
      arm: '#24211f', leg: '#24211f',
      head: [
        { ...ball(.468, .33, .487), color: '#6b3f22', at: [-.05, .19, 0] },
        { ...tube(.468, .475, .09, true), color: '#3b2010', at: [-.015, .19, 0], scale: [.95, 1, 1.02] },
        { ...ball(.13, .12, .13), color: '#6b3f22', at: [-.5, .16, 0] },
        { ...tube(.478, .48, .02, true), color: '#e8c98a', at: [-.015, .235, 0], scale: [.95, 1, 1.02] }, { ...tube(.48, .482, .02, true), color: '#e8c98a', at: [-.015, .145, 0], scale: [.95, 1, 1.02] },
        ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return { ...ball(.02, .024, .035), color: '#e8c98a', at: [-.015 + Math.cos(a) * .452, .19, Math.sin(a) * .487], rot: [0, -a, 0] }; })
      ],
      body: [
        shirt('#24211f', 1.07), { ...ball(.16, .3, .1), color: '#ffe9c9', at: [.235, .58, 0], rot: [0, 0, .25] },
        belt('#c8281c', .19, .13), { ...ball(.05, .19, .06), color: '#c8281c', at: [.33, .03, .12], rot: [0, 0, .15] }, { ...ball(.05, .15, .055), color: '#a81d13', at: [.34, .06, .02] },
        { ...tube(.03, .02, .42), color: '#8a5a2c', at: [-.33, .28, .1], rot: [.9, 0, .3] }, { ...ball(.05, .08, .05), color: '#f2c230', at: [-.36, .42, .28], rot: [.9, 0, 0] }
      ]
    })
  },
  {
    key: 'supaw', name: 'Supaw Meng', note: 'Pahlawan gang. Datang kalau ada bunyi piring makan.', price: 600,
    make: () => ({
      arm: '#5b3fa8', leg: '#5b3fa8', foot: '#1fa79a', paw: '#1fa79a',
      head: [
        { ...ball(.24, .125, .43), color: '#1fa79a', at: [.215, .06, 0] },
        ...[-1, 1].map(z => ({ g: new T.ConeGeometry(.09, .3, 10), color: '#1fa79a', at: [.08, .17, z * .44], rot: [z * .25, 0, .7] })),
        { ...tube(.452, .458, .05, true), color: '#1fa79a', at: [-.03, .07, 0], scale: [.96, 1, 1.02] }
      ],
      body: [
        shirt('#5b3fa8', 1.07), belt('#fff0c9', .17, .09), { ...ball(.06, .07, .07), color: '#ff9f43', at: [.37, .15, 0] },
        // lambang telapak kucing
        { ...ball(.04, .15, .15), color: '#fff0c9', at: [.345, .53, 0], rot: [0, 0, .2] }, { ...ball(.03, .055, .07), color: '#1fa79a', at: [.385, .49, 0] },
        ...[[-.075, .565], [-.027, .605], [.027, .605], [.075, .565]].map(([z, y]) => ({ ...ball(.025, .028, .023), color: '#1fa79a', at: [.375 - (y - .5) * .1, y, z] })),
        // syal dengan dua ekor panjang
        { ...ringOf(.27, .08), color: '#ff9f43', at: [0, .8, 0] },
        ...[-1, 1].flatMap(z => [{ ...ball(.34, .1, .11), color: '#ff9f43', at: [-.52, .7, z * .14], rot: [0, z * .25, .35] }, { ...ball(.1, .06, .1), color: '#fff0c9', at: [-.8, .59, z * .21], rot: [0, z * .25, .35] }])
      ]
    })
  },
  {
    key: 'raja', name: 'Raja Gang', note: 'Mahkota emas dan jubah kebesaran.', price: 1000,
    make: () => ({
      arm: '#7a1f8a', foot: '#f2c230',
      head: [
        { ...tube(.34, .31, .15, true), color: '#f2c230', at: [-.02, .44, 0] }, { ...tube(.325, .3, .13), color: '#a3123a', at: [-.02, .43, 0] },
        ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [{ g: new T.ConeGeometry(.085, .2, 4), color: '#f2c230', at: [-.02 + Math.cos(a) * .335, .59, Math.sin(a) * .335] }, { ...ball(.035), color: i % 2 ? '#e02a4a' : '#4fd0e8', at: [-.02 + Math.cos(a) * .335, .71, Math.sin(a) * .335] }]; }).flat(),
        { ...ball(.03, .05, .05), color: '#e02a4a', at: [.31, .44, 0] }
      ],
      body: [
        shirt('#7a1f8a', 1.04), belt('#f2c230', .18, .09), { ...ball(.04, .06, .06), color: '#e02a4a', at: [.36, .18, 0] },
        cape('#c0182c', .66, .98), { ...cape('#fffaf0', .68, .1), at: [.02, -.13, 0], g: new T.CylinderGeometry(.635, .68, .1, 20, 1, true, Math.PI + .3, Math.PI - .6) },
        { ...ringOf(.29, .1), color: '#fffaf0', at: [0, .8, 0] },
        ...[.3, 1.2, 2.2, 3.3, 4.3, 5.4].map(a => ({ ...ball(.025, .04, .025), color: '#1c1210', at: [Math.cos(a) * .37, .83, Math.sin(a) * .37] })),
        { ...ball(.05, .08, .08), color: '#f2c230', at: [.36, .68, 0] }
      ]
    })
  },
  {
    key: 'kawah', name: 'Pendekar Kawah', note: 'Eksklusif! Darah setengah, berubah jadi Macan Kawah.', price: 2500, formName: 'Macan Kawah',
    make: () => ({
      arm: '#8c1f24', leg: '#3a2a2c', foot: '#241a1c',
      head: [
        // tanduk kayu kecil di ikat anyaman
        { ...tube(.45, .458, .07, true), color: '#5a3a28', at: [0, .25, 0], scale: [.95, 1, 1] },
        ...[-1, 1].map(z => ({ g: new T.ConeGeometry(.06, .3, 8), color: '#e9d3a8', at: [.3, .42, z * .13], rot: [z * .35, 0, -.35] })),
        { ...ball(.035, .055, .055), color: '#ff5a1f', at: [.44, .25, 0] }
      ],
      body: [
        shirt('#8c1f24', 1.07), { ...ball(.12, .3, .1), color: '#ffe9c9', at: [.265, .57, 0], rot: [0, 0, .25] },
        { ...tube(BW * 1.05, BW * 1.28, .3), color: '#8c1f24', at: [0, .07, 0], scale: [1, 1, BZ / BW] }, { ...tube(BW * 1.28, BW * 1.31, .05), color: '#e9d3a8', at: [0, -.07, 0], scale: [1, 1, BZ / BW] },
        belt('#3a2a2c', .21, .14), { ...ball(.045, .085, .085), color: '#ff5a1f', at: [.36, .21, 0] },
        // kalung batu lava dan selendang bulu
        ...Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4 * 1.4; return { ...ball(.045), color: i % 2 ? '#ff5a1f' : '#3a2a2c', at: [Math.cos(t) * .34, .7 - Math.cos(t) * .06, Math.sin(t) * .31] }; }),
        { ...ringOf(.27, .1), color: '#4a3536', at: [-.05, .8, 0] }
      ]
    }),
    /* wujud kedua: bulu arang, retakan lava, surai api */
    form: () => ({
      look: { fur: '#38292d', dark: '#ff4a1c', belly: '#5b3a3a', eye: '#ffb03a' }, arm: '#38292d', paw: '#e0361a', foot: '#e0361a',
      head: [
        ...[0, 1, 2].flatMap(r => Array.from({ length: 9 - r * 2 }, (_, i) => { const n = 9 - r * 2, t = (i / (n - 1) - .5) * 3.5; return { g: new T.ConeGeometry(.1, .42 - r * .04, 7), color: ['#c4261a', '#ff5a1f', '#ff9a3a'][r], at: [-.16 - r * .1, Math.cos(t) * (.42 - r * .07), Math.sin(t) * (.48 - r * .08)], rot: [t, 0, .75] }; })),
        ...[-1, 1].map(z => ({ g: new T.ConeGeometry(.07, .4, 8), color: '#ff5a1f', at: [.26, .46, z * .15], rot: [z * .4, 0, -.35] })),
        ...[-1, 1].map(z => ({ ...box(.03, .2, .025), color: '#ff4a1c', at: [.33, -.12, z * .33], rot: [0, 0, .5] }))
      ],
      body: [
        { ...ball(BW * .8, .37, BZ * .82), color: '#5b3a3a', at: [BW * .27, .36, 0] },
        // retakan lava zigzag di dada dan punggung
        ...[-1, 1].flatMap(k => [[.62, .06, .5], [.5, -.05, -.6], [.38, .06, .55], [.26, -.03, -.5]].map(([y, z, r]) => ({ ...box(.05, .17, .045), color: '#ff4a1c', at: [k * (.355 - Math.abs(y - .42) * .22) + (k > 0 ? .02 : -.01), y, z], rot: [r, 0, 0] }))),
        ...[-1, 1].flatMap(z => [[.56, .4], [.42, -.5], [.28, .45]].map(([y, r]) => ({ ...box(.18, .04, .05), color: '#ff4a1c', at: [0, y, z * (.325 - Math.abs(y - .4) * .2)], rot: [0, 0, r] }))),
        // bahu batu
        ...[-1, 1].flatMap(z => [{ g: new T.DodecahedronGeometry(.18), color: '#241a1c', at: [0, .76, z * .33] }, { g: new T.ConeGeometry(.07, .26, 5), color: '#ff5a1f', at: [-.03, .93, z * .38], rot: [z * .5, 0, .2] }]),
        { ...tube(BW * 1.0, BW * 1.12, .2), color: '#8c1f24', at: [0, .08, 0], scale: [1, 1, BZ / BW] }
      ]
    })
  }
];
