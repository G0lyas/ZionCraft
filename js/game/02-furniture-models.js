'use strict';
/* ===== MÓVEIS E PEÇAS DE CASA (modelos com várias peças, textura recortada por peça, colisão de verdade) =====
   caixa: [x0,y0,z0,x1,y1,z1, (frente antiga), textura, textura do topo, textura da frente, classe de luz]
   a frente do móvel aponta para +z (meta gira: 0 +x, 1 -x, 4 +z, 5 -z) */
const BX = (x0, y0, z0, x1, y1, z1, t, top, fr, cl) => [
  x0,
  y0,
  z0,
  x1,
  y1,
  z1,
  0,
  t,
  top == null ? null : top,
  fr == null ? null : fr,
  cl == null ? null : cl,
];
const LIT = 12,
  MIRC = 13,
  SCRN = 15;
/* existentes, refeitos com peças */
Object.assign(BD[57], {
  boxes: [
    BX(0.02, 0, 0.02, 0.12, 0.12, 0.12, T.darkwood),
    BX(0.88, 0, 0.02, 0.98, 0.12, 0.12, T.darkwood),
    BX(0, 0.12, 0, 1, 0.3, 1, T.darkwood),
    BX(0, 0.12, 0, 1, 1.08, 0.09, T.darkwood, null, T.fabric_g),
    BX(0.02, 0.3, 0.09, 0.98, 0.52, 1, T.mattress),
    BX(0.1, 0.52, 0.14, 0.9, 0.66, 0.44, T.pillow),
    BX(-0.005, 0.4, 0.5, 1.005, 0.56, 1, T.blanket),
  ],
  cb: [
    [0, 0, 0, 1, 0.56, 1],
    [0, 0.56, 0, 1, 1.08, 0.09],
  ],
  name: 'Cama (cabeceira)',
});
Object.assign(BD[58], {
  boxes: [
    BX(0.02, 0, 0.88, 0.12, 0.12, 0.98, T.darkwood),
    BX(0.88, 0, 0.88, 0.98, 0.12, 0.98, T.darkwood),
    BX(0, 0.12, 0, 1, 0.3, 1, T.darkwood),
    BX(0.02, 0.3, 0, 0.98, 0.5, 0.9, T.mattress),
    BX(-0.005, 0.36, 0, 1.005, 0.56, 0.94, T.blanket),
    BX(0, 0.12, 0.92, 1, 0.5, 1, T.darkwood),
  ],
  cb: [[0, 0, 0, 1, 0.56, 1]],
  name: 'Cama (pés)',
});
Object.assign(BD[60], { t: [T.counter_g, T.wood_dark, T.cabinet_w], front: T.cabinet_w });
Object.assign(BD[61], { t: [T.cooktop, T.metal, T.chrome], front: T.oven_front });
Object.assign(BD[62], {
  boxes: [
    BX(0.03, 0, 0.04, 0.97, 1, 0.94, T.fridge_s, T.chrome, T.fridge_s),
    BX(0.8, 0.12, 0.94, 0.86, 0.9, 1, T.chrome),
  ],
  cb: [[0.03, 0, 0.04, 0.97, 1, 1]],
  name: 'Geladeira inox',
});
Object.assign(BD[63], {
  boxes: [
    BX(0, 0, 0, 1, 0.62, 1, T.cabinet_w, null, T.cabinet_w),
    BX(0, 0.62, 0.8, 1, 0.88, 1, T.cabinet_w),
    BX(0, 0.62, 0, 1, 0.88, 0.16, T.cabinet_w),
    BX(0, 0.62, 0.16, 0.14, 0.88, 0.8, T.cabinet_w),
    BX(0.86, 0.62, 0.16, 1, 0.88, 0.8, T.cabinet_w),
    BX(0.14, 0.62, 0.16, 0.86, 0.7, 0.8, T.chrome),
    BX(0, 0.88, 0, 1, 0.94, 0.16, T.counter_g),
    BX(0, 0.88, 0.8, 1, 0.94, 1, T.counter_g),
    BX(0, 0.88, 0.16, 0.14, 0.94, 0.8, T.counter_g),
    BX(0.86, 0.88, 0.16, 1, 0.94, 0.8, T.counter_g),
    BX(0.46, 0.94, 0.04, 0.54, 1.22, 0.1, T.chrome),
    BX(0.46, 1.16, 0.04, 0.54, 1.22, 0.36, T.chrome),
  ],
  cb: [[0, 0, 0, 1, 0.94, 1]],
  name: 'Pia de cozinha',
});
Object.assign(BD[64], {
  dyn: sofaBoxes(T.fabric_g, T.fabric_b),
  cb: [
    [0, 0, 0.06, 1, 0.5, 1],
    [0, 0.5, 0, 1, 0.98, 0.3],
  ],
  name: 'Sofá',
});
Object.assign(BD[65], {
  boxes: [
    BX(0.22, 0, 0.3, 0.78, 0.04, 0.66, T.black_gloss),
    BX(0.46, 0.04, 0.44, 0.54, 0.34, 0.5, T.black_gloss),
    BX(-0.14, 0.3, 0.44, 1.14, 1.02, 0.52, T.black_gloss, null, T.screen_off),
  ],
  cb: [[0, 0, 0.3, 1, 1, 0.6]],
  prop: 'tv',
  name: 'Televisão',
});
Object.assign(BD[67], {
  boxes: [
    BX(0, 0.8, 0, 1, 0.88, 1, T.wood_light),
    BX(0.06, 0, 0.06, 0.16, 0.8, 0.16, T.darkwood),
    BX(0.84, 0, 0.06, 0.94, 0.8, 0.16, T.darkwood),
    BX(0.06, 0, 0.84, 0.16, 0.8, 0.94, T.darkwood),
    BX(0.84, 0, 0.84, 0.94, 0.8, 0.94, T.darkwood),
  ],
  cb: [
    [0, 0.8, 0, 1, 0.88, 1],
    [0.06, 0, 0.06, 0.94, 0.8, 0.94],
  ],
});
Object.assign(BD[68], {
  boxes: [
    BX(0.15, 0.44, 0.15, 0.85, 0.52, 0.85, T.fabric_b, T.fabric_b),
    BX(0.15, 0.52, 0.12, 0.85, 1.08, 0.2, T.wood_light, null, T.fabric_b),
    BX(0.17, 0, 0.17, 0.25, 0.44, 0.25, T.wood_light),
    BX(0.75, 0, 0.17, 0.83, 0.44, 0.25, T.wood_light),
    BX(0.17, 0, 0.75, 0.25, 0.44, 0.83, T.wood_light),
    BX(0.75, 0, 0.75, 0.83, 0.44, 0.83, T.wood_light),
  ],
  cb: [
    [0.15, 0, 0.15, 0.85, 0.52, 0.85],
    [0.15, 0.52, 0.12, 0.85, 1.08, 0.2],
  ],
});
Object.assign(BD[88], {
  boxes: [
    BX(0.33, 0, 0.3, 0.67, 0.3, 0.8, T.ceramic),
    BX(0.25, 0.3, 0.22, 0.75, 0.44, 0.88, T.ceramic),
    BX(0.25, 0.44, 0.24, 0.75, 0.48, 0.88, T.ceramic, T.ceramic),
    BX(0.2, 0.44, 0, 0.8, 0.92, 0.22, T.ceramic),
    BX(0.18, 0.92, 0, 0.82, 0.96, 0.24, T.ceramic),
    BX(0.46, 0.96, 0.08, 0.54, 0.98, 0.15, T.chrome),
  ],
  cb: [
    [0.25, 0, 0.0, 0.75, 0.48, 0.88],
    [0.2, 0.48, 0, 0.8, 0.96, 0.24],
  ],
  name: 'Vaso sanitário',
});
Object.assign(BD[89], { dyn: tubBoxes, cb: null, name: 'Banheira' });
for (const [id, l, r] of [
  [92, 0.04, 1],
  [93, 0, 1],
  [94, 0, 0.96],
])
  Object.assign(BD[id], {
    t: [T.black_gloss, T.black_gloss, T.black_gloss],
    boxes: [BX(l, 0, 0, r, 1, 0.07, T.black_gloss, null, T.screen_off)],
    cb: [[0, 0, 0, 1, 1, 0.08]],
    prop: id === 93 ? 'tvlux' : null,
    drop: 93,
  });
/* novos */
def(98, 'Luminária de teto', [T.lamp_d, T.lamp_d, T.chrome], 0.3, null, 0, 98, {
  solid: false,
  tr: true,
  snd: 'glass',
  lamp: 1,
  ly: 0.82,
  boxes: [
    BX(0.3, 0.94, 0.3, 0.7, 1, 0.7, T.chrome),
    BX(0.2, 0.86, 0.2, 0.8, 0.94, 0.8, T.lamp_d, null, null, LIT),
  ],
});
def(99, 'Ventilador de teto', [T.darkwood, T.darkwood, T.darkwood], 0.5, null, 0, 99, {
  solid: false,
  tr: true,
  snd: 'wood',
  lamp: 0.75,
  ly: 0.6,
  prop: 'fan',
  boxes: [
    BX(0.47, 0.8, 0.47, 0.53, 1, 0.53, T.chrome),
    BX(0.36, 0.68, 0.36, 0.64, 0.8, 0.64, T.black_gloss),
    BX(0.4, 0.6, 0.4, 0.6, 0.68, 0.6, T.lamp_d, null, null, LIT),
  ],
});
def(141, 'Escada de madeira', [T.parquet, T.darkwood, T.stair_side], 1.5, 'axe', 0, 141, {
  tr: true,
  snd: 'wood',
  boxes: [BX(0, 0, 0, 1, 0.5, 1, T.stair_side, T.parquet), BX(0, 0.5, 0.5, 1, 1, 1, T.stair_side, T.parquet)],
});
def(142, 'Escada de mármore', [T.marble, T.marble, T.marble], 2, 'pick', 0, 142, {
  tr: true,
  snd: 'stone',
  boxes: [BX(0, 0, 0, 1, 0.5, 1, T.marble), BX(0, 0.5, 0.5, 1, 1, 1, T.marble)],
});
def(254, 'Degrau de canto (caracol)', [T.marble, T.marble, T.marble], 2, 'pick', 0, 142, {
  tr: true,
  snd: 'stone',
  boxes: [BX(0, 0, 0, 1, 0.5, 1, T.marble), BX(0.5, 0.5, 0.5, 1, 1, 1, T.marble)],
});
def(143, 'Guarda-corpo de vidro', [T.glass, T.glass, T.glass], 0.5, null, 0, 143, {
  tr: true,
  snd: 'glass',
  boxes: [
    BX(0, 0, 0.02, 1, 0.92, 0.07, T.glass, null, null, 8),
    BX(0, 0.92, 0, 1, 1, 0.09, T.chrome),
    BX(0, 0, 0, 0.06, 0.92, 0.09, T.chrome),
    BX(0.94, 0, 0, 1, 0.92, 0.09, T.chrome),
  ],
  cb: [[0, 0, 0, 1, 1, 0.1]],
});
def(144, 'Espelho', [T.chrome, T.chrome, T.chrome], 0.3, null, 0, 144, {
  solid: false,
  tr: true,
  snd: 'glass',
  boxes: [
    BX(0.06, 0.1, 0, 0.94, 0.98, 0.035, T.chrome),
    BX(0.1, 0.14, 0.035, 0.9, 0.94, 0.05, T.mirror, null, null, MIRC),
  ],
});
def(146, 'Box de banho', [T.ceramic, T.ceramic, T.ceramic], 0.5, null, 0, 146, {
  tr: true,
  snd: 'glass',
  dyn: showerBoxes,
  cb: null,
});
def(147, 'Pia de banheiro', [T.marble, T.wood_light, T.wood_light], 1, 'pick', 0, 147, {
  tr: true,
  snd: 'stone',
  boxes: [
    BX(0.05, 0, 0, 0.95, 0.78, 0.7, T.wood_light, null, T.drawer),
    BX(0, 0.78, 0, 1, 0.84, 0.74, T.marble),
    BX(0.27, 0.84, 0.12, 0.73, 0.97, 0.6, T.ceramic),
    BX(0.46, 0.84, 0.02, 0.54, 1.08, 0.08, T.chrome),
    BX(0.46, 1.02, 0.02, 0.54, 1.08, 0.24, T.chrome),
  ],
  cb: [[0, 0, 0, 1, 0.97, 0.74]],
});
def(148, 'Criado-mudo com abajur', [T.darkwood, T.darkwood, T.darkwood], 1, 'axe', 0, 148, {
  tr: true,
  snd: 'wood',
  lamp: 0.5,
  ly: 0.86,
  boxes: [
    BX(0.1, 0, 0.05, 0.9, 0.56, 0.86, T.darkwood, null, T.drawer),
    BX(0.4, 0.56, 0.33, 0.6, 0.6, 0.53, T.chrome),
    BX(0.48, 0.6, 0.41, 0.52, 0.8, 0.45, T.chrome),
    BX(0.3, 0.78, 0.25, 0.7, 1.02, 0.61, T.lampshade, null, null, LIT),
  ],
  cb: [[0.1, 0, 0.05, 0.9, 0.56, 0.86]],
});
def(149, 'Mesa de centro', [T.darkwood, T.darkwood, T.darkwood], 1, 'axe', 0, 149, {
  tr: true,
  snd: 'wood',
  boxes: [
    BX(0.04, 0.34, 0.1, 0.96, 0.42, 0.9, T.darkwood),
    BX(0.08, 0.08, 0.14, 0.92, 0.12, 0.86, T.wood_light),
    BX(0.06, 0, 0.12, 0.14, 0.34, 0.2, T.darkwood),
    BX(0.86, 0, 0.12, 0.94, 0.34, 0.2, T.darkwood),
    BX(0.06, 0, 0.8, 0.14, 0.34, 0.88, T.darkwood),
    BX(0.86, 0, 0.8, 0.94, 0.34, 0.88, T.darkwood),
  ],
  cb: [[0.04, 0, 0.1, 0.96, 0.42, 0.9]],
});
def(151, 'Quadro (paisagem)', [T.darkwood, T.darkwood, T.darkwood], 0.3, null, 0, 151, {
  solid: false,
  tr: true,
  snd: 'wood',
  boxes: [BX(0.05, 0.08, 0, 0.95, 0.92, 0.05, T.darkwood, null, T.painting1)],
});
def(152, 'Quadro (abstrato)', [T.darkwood, T.darkwood, T.darkwood], 0.3, null, 0, 152, {
  solid: false,
  tr: true,
  snd: 'wood',
  boxes: [BX(0.05, 0.08, 0, 0.95, 0.92, 0.05, T.darkwood, null, T.painting2)],
});
def(153, 'Vaso de planta', [T.pot, T.pot, T.pot], 0.3, null, 0, 153, {
  tr: true,
  snd: 'grass',
  boxes: [
    BX(0.3, 0, 0.3, 0.7, 0.42, 0.7, T.pot, T.dirt),
    BX(0.12, 0.42, 0.12, 0.88, 1, 0.88, T.plant),
    BX(0.02, 0.58, 0.32, 0.98, 0.92, 0.68, T.plant),
    BX(0.32, 0.58, 0.02, 0.68, 0.92, 0.98, T.plant),
  ],
  cb: [[0.3, 0, 0.3, 0.7, 0.42, 0.7]],
});
def(154, 'Coifa', [T.hood, T.hood, T.hood], 1, 'pick', 0, 154, {
  solid: false,
  tr: true,
  snd: 'stone',
  boxes: [
    BX(0.36, 0.55, 0, 0.64, 1, 0.28, T.chrome),
    BX(0.04, 0.3, 0, 0.96, 0.56, 0.62, T.hood, T.chrome, T.hood),
  ],
});
def(155, 'Armário aéreo', [T.cabinet_w, T.cabinet_w, T.cabinet_w], 1, 'axe', 0, 155, {
  solid: false,
  tr: true,
  snd: 'wood',
  boxes: [BX(0, 0.08, 0, 1, 1, 0.5, T.cabinet_w, T.cabinet_w, T.cabinet_w)],
});
def(156, 'Micro-ondas', [T.black_gloss, T.black_gloss, T.black_gloss], 1, 'pick', 0, 156, {
  tr: true,
  snd: 'stone',
  boxes: [BX(0.12, 0, 0.25, 0.88, 0.46, 0.92, T.black_gloss, T.chrome, T.oven_front)],
  cb: [[0.12, 0, 0.25, 0.88, 0.46, 0.92]],
});
def(157, 'Máquina de lavar', [T.ceramic, T.ceramic, T.ceramic], 1.5, 'pick', 0, 157, {
  front: T.washer,
  snd: 'stone',
});
def(158, 'Lustre de cristal', [T.crystal, T.crystal, T.crystal], 0.3, null, 0, 158, {
  solid: false,
  tr: true,
  snd: 'glass',
  lamp: 1.25,
  ly: 0.5,
  boxes: [
    BX(0.47, 0.72, 0.47, 0.53, 1, 0.53, T.chrome),
    BX(0.22, 0.5, 0.22, 0.78, 0.72, 0.78, T.crystal, null, null, LIT),
    BX(0.32, 0.28, 0.32, 0.68, 0.5, 0.68, T.crystal, null, null, LIT),
    BX(0.42, 0.14, 0.42, 0.58, 0.28, 0.58, T.lamp_d, null, null, LIT),
  ],
});
def(159, 'Cortina', [T.curtain, T.curtain, T.curtain], 0.2, null, 0, 159, {
  solid: false,
  tr: true,
  snd: 'grass',
  boxes: [
    BX(0, 0, 0.02, 0.3, 0.96, 0.1, T.curtain),
    BX(0.7, 0, 0.02, 1, 0.96, 0.1, T.curtain),
    BX(0, 0.96, 0, 1, 1, 0.06, T.chrome),
  ],
});
def(234, 'Piso de madeira', T.parquet, 1.5, 'axe', 0, 234, { snd: 'wood' });
def(235, 'Forro de gesso', T.ceiling, 1, 'pick', 0, 235);
def(236, 'Parede pintada', T.wall_w, 1.2, 'pick', 0, 236);
def(237, 'Azulejo de banheiro', [T.wall_w, T.wall_w, T.wall_w], 1.2, 'pick', 0, 237, { front: T.bath_wall });
def(238, 'Azulejo de cozinha', [T.wall_w, T.wall_w, T.wall_w], 1.2, 'pick', 0, 238, { front: T.backsplash });
def(239, 'Luz da piscina', T.poollight, 1.5, 'pick', 0, 239, { lamp: 0.85, ly: 0.5 });
def(240, 'Tapete persa', T.rug_red, 0.1, null, 0, 240, {
  boxes: [BX(0, 0, 0, 1, 0.04, 1, T.rug_red)],
  solid: false,
  tr: true,
  snd: 'grass',
});
def(241, 'Cômoda', [T.darkwood, T.darkwood, T.darkwood], 1.5, 'axe', 0, 241, {
  tr: true,
  snd: 'wood',
  boxes: [BX(0, 0, 0.06, 1, 0.64, 0.94, T.darkwood, null, T.drawer)],
  cb: [[0, 0, 0.06, 1, 0.64, 0.94]],
});
def(243, 'Banqueta', [T.chrome, T.chrome, T.chrome], 0.5, 'pick', 0, 243, {
  tr: true,
  snd: 'stone',
  boxes: [
    BX(0.3, 0, 0.3, 0.7, 0.04, 0.7, T.chrome),
    BX(0.46, 0.04, 0.46, 0.54, 0.66, 0.54, T.chrome),
    BX(0.32, 0.3, 0.32, 0.68, 0.33, 0.68, T.chrome),
    BX(0.27, 0.66, 0.27, 0.73, 0.74, 0.73, T.black_gloss),
  ],
  cb: [[0.27, 0, 0.27, 0.73, 0.74, 0.73]],
});
def(244, 'Forno de embutir', [T.chrome, T.chrome, T.chrome], 1.5, 'pick', 0, 244, { front: T.oven_front });
def(245, 'Escrivaninha com computador', [T.wood_light, T.wood_light, T.wood_light], 1, 'axe', 0, 245, {
  tr: true,
  snd: 'wood',
  boxes: [
    BX(0, 0.72, 0, 1, 0.78, 1, T.wood_light),
    BX(0.02, 0, 0.05, 0.08, 0.72, 0.95, T.wood_light),
    BX(0.92, 0, 0.05, 0.98, 0.72, 0.95, T.wood_light),
    BX(0.45, 0.78, 0.12, 0.55, 0.86, 0.2, T.black_gloss),
    BX(0.18, 0.86, 0.1, 0.82, 1.28, 0.14, T.black_gloss, null, T.monitor),
    BX(0.3, 0.78, 0.45, 0.7, 0.8, 0.62, T.black_gloss),
    BX(0.76, 0.78, 0.5, 0.84, 0.81, 0.62, T.black_gloss),
  ],
  cb: [
    [0, 0.72, 0, 1, 0.78, 1],
    [0.02, 0, 0.05, 0.08, 0.72, 0.95],
    [0.92, 0, 0.05, 0.98, 0.72, 0.95],
  ],
  prop: 'pc',
});
def(246, 'Porta do elevador', [T.concrete, T.concrete, T.concrete], 3, 'pick', 0, 246, { front: T.elevator });
def(247, 'Toalheiro', [T.chrome, T.chrome, T.chrome], 0.2, null, 0, 247, {
  solid: false,
  tr: true,
  snd: 'grass',
  boxes: [BX(0.08, 0.78, 0, 0.92, 0.82, 0.08, T.chrome), BX(0.14, 0.3, 0.03, 0.86, 0.8, 0.1, T.towel)],
});
def(248, 'Poltrona', [T.fabric_b, T.fabric_b, T.fabric_b], 0.6, 'axe', 0, 248, {
  tr: true,
  snd: 'wood',
  boxes: [
    BX(0.05, 0.12, 0.08, 0.95, 0.42, 0.95, T.fabric_b),
    BX(0.05, 0.42, 0.02, 0.95, 1, 0.26, T.fabric_b),
    BX(0.05, 0.42, 0.26, 0.2, 0.7, 0.95, T.fabric_b),
    BX(0.8, 0.42, 0.26, 0.95, 0.7, 0.95, T.fabric_b),
    BX(0.2, 0.42, 0.26, 0.8, 0.52, 0.92, T.fabric_g),
    BX(0.1, 0, 0.12, 0.16, 0.12, 0.18, T.darkwood),
    BX(0.84, 0, 0.12, 0.9, 0.12, 0.18, T.darkwood),
    BX(0.1, 0, 0.86, 0.16, 0.12, 0.92, T.darkwood),
    BX(0.84, 0, 0.86, 0.9, 0.12, 0.92, T.darkwood),
  ],
  cb: [
    [0.05, 0, 0.02, 0.95, 0.52, 0.95],
    [0.05, 0.52, 0.02, 0.95, 1, 0.26],
  ],
});
def(249, 'Cama infantil (cabeceira)', [T.blanket_r, T.wood_light, T.wood_light], 0.3, 'axe', 0, 249, {
  tr: true,
  snd: 'wood',
  boxes: [
    BX(0, 0, 0, 1, 0.28, 1, T.wood_light),
    BX(0, 0.28, 0, 1, 0.96, 0.09, T.wood_light),
    BX(0.04, 0.28, 0.09, 0.96, 0.48, 1, T.mattress),
    BX(0.14, 0.48, 0.14, 0.86, 0.6, 0.42, T.pillow),
    BX(0.02, 0.36, 0.5, 0.98, 0.52, 1, T.blanket_r),
  ],
  cb: [
    [0, 0, 0, 1, 0.52, 1],
    [0, 0.52, 0, 1, 0.96, 0.09],
  ],
});
def(250, 'Cama infantil (pés)', [T.blanket_r, T.wood_light, T.wood_light], 0.3, 'axe', 0, 249, {
  tr: true,
  snd: 'wood',
  boxes: [
    BX(0, 0, 0, 1, 0.28, 1, T.wood_light),
    BX(0.04, 0.28, 0, 0.96, 0.46, 0.92, T.mattress),
    BX(0.02, 0.32, 0, 0.98, 0.52, 0.94, T.blanket_r),
    BX(0, 0.28, 0.92, 1, 0.6, 1, T.wood_light),
  ],
  cb: [[0, 0, 0, 1, 0.52, 1]],
});
def(251, 'Piso de madeira (laje)', [T.parquet, T.ceiling, T.ceiling], 1.5, 'axe', 0, 234, { snd: 'wood' });
def(252, 'Piso de mármore (laje)', [T.marble, T.ceiling, T.ceiling], 2, 'pick', 0, 86);
def(253, 'Laje com forro', [T.concrete, T.ceiling, T.concrete], 2, 'pick', 0, 253);
BD[97].t = [T.helipad, T.ceiling, T.concrete];
Object.assign(B, {
  FLOORC_P: 251,
  FLOORC_M: 252,
  LAJE: 253,
  LAMP: 98,
  FAN: 99,
  STAIR_W: 141,
  STAIR_M: 142,
  STAIR_C: 254,
  RAIL: 143,
  MIRROR: 144,
  SHOWER: 146,
  BSINK: 147,
  NSTAND: 148,
  COFFEE: 149,
  PAINT1: 151,
  PAINT2: 152,
  PLANT: 153,
  HOOD: 154,
  WCAB: 155,
  MICRO: 156,
  WASHER: 157,
  CHAND: 158,
  CURTAIN: 159,
  PARQUET: 234,
  CEIL: 235,
  WALLW: 236,
  BATHWALL: 237,
  BACKSPL: 238,
  POOLLIGHT: 239,
  RUG: 240,
  DRESSER: 241,
  STOOL: 243,
  OVEN: 244,
  DESK: 245,
  ELEV: 246,
  TOWEL: 247,
  ARMCH: 248,
  KBED_H: 249,
  KBED_F: 250,
});
BD[B.GLOWSTONE].lamp = 1;
BD[B.GLOWSTONE].ly = 0.5;

/* ---- formas que se ligam aos vizinhos (sofá em L com braço só nas pontas, banheira, box) ---- */
function mDir(m, lx, lz) {
  /* direção local (lx,lz) do móvel girado por m -> direção no mundo */ const a = rotXZ(
      0.5 + lx * 0.5,
      0.5 + lz * 0.5,
      m,
    ),
    o = rotXZ(0.5, 0.5, m);
  return [Math.round((a[0] - o[0]) * 2), Math.round((a[1] - o[1]) * 2)];
}
function nbId(wx, y, wz, m, lx, lz) {
  const d = mDir(m, lx, lz);
  return getB(wx + d[0], y, wz + d[1]);
}
function sofaBoxes(fab, cush) {
  return (wx, y, wz, m) => {
    const sm = (lx) => {
        const d = mDir(m, lx, 0),
          v = metaB.get(bk(wx + d[0], y, wz + d[1]));
        return getB(wx + d[0], y, wz + d[1]) === 64 && (v === undefined ? 4 : v) === m;
      },
      L = sm(-1),
      R = sm(1);
    const a = L ? 0 : 0.14,
      b = R ? 1 : 0.86,
      r = [
        BX(0, 0.1, 0.06, 1, 0.42, 1, fab),
        BX(0, 0.42, 0, 1, 0.98, 0.3, fab),
        BX(a, 0.42, 0.3, b, 0.54, 0.98, cush),
        BX(0.04, 0, 0.1, 0.1, 0.1, 0.16, T.darkwood),
        BX(0.9, 0, 0.1, 0.96, 0.1, 0.16, T.darkwood),
        BX(0.04, 0, 0.9, 0.1, 0.1, 0.96, T.darkwood),
        BX(0.9, 0, 0.9, 0.96, 0.1, 0.96, T.darkwood),
      ];
    if (!L) r.push(BX(0, 0.42, 0.3, 0.14, 0.72, 1, fab));
    if (!R) r.push(BX(0.86, 0.42, 0.3, 1, 0.72, 1, fab));
    return r;
  };
}
function tubBoxes(wx, y, wz, m) {
  const r = [BX(0, 0, 0, 1, 0.14, 1, T.ceramic)],
    w = 0.13,
    h = 0.62;
  const n = (lx, lz) => nbId(wx, y, wz, m, lx, lz) === 89;
  if (!n(-1, 0)) r.push(BX(0, 0, 0, w, h, 1, T.ceramic));
  if (!n(1, 0)) r.push(BX(1 - w, 0, 0, 1, h, 1, T.ceramic));
  if (!n(0, -1)) r.push(BX(0, 0, 0, 1, h, w, T.ceramic));
  if (!n(0, 1)) r.push(BX(0, 0, 1 - w, 1, h, 1, T.ceramic));
  if (!n(-1, 0) && !n(0, -1)) {
    r.push(BX(0.42, 0.62, 0.02, 0.5, 0.72, 0.2, T.chrome));
    r.push(BX(0.6, 0.62, 0.03, 0.68, 0.68, 0.1, T.chrome));
  }
  r.push(BX(w, 0.14, w, 1 - w, 0.38, 1 - w, T.water));
  return r;
}
function showerBoxes(wx, y, wz, m) {
  const r = [BX(0, 0, 0, 1, 0.07, 1, T.ceramic)],
    op = (lx, lz) => {
      const id = nbId(wx, y, wz, m, lx, lz);
      return id > 0 && !BD[id].tr;
    };
  if (!op(0, 1))
    r.push(
      BX(0, 0.07, 0.93, 0.5, 1, 0.98, T.frosted, null, null, 8),
      BX(0, 0.07, 0.92, 0.04, 1, 0.99, T.chrome),
    );
  if (!op(1, 0)) r.push(BX(0.93, 0.07, 0, 0.98, 1, 1, T.frosted, null, null, 8));
  if (!op(-1, 0)) r.push(BX(0.02, 0.07, 0, 0.07, 1, 1, T.frosted, null, null, 8));
  r.push(
    BX(0.47, 0.2, 0, 0.53, 0.97, 0.05, T.chrome),
    BX(0.36, 0.93, 0.04, 0.64, 0.97, 0.34, T.chrome),
    BX(0.4, 0.55, 0.02, 0.6, 0.6, 0.06, T.chrome),
  );
  return r;
}
for (const id of [146, 89]) BD[id].cbDyn = true;
def(116, 'Folhas de ipê amarelo', T.ipe_y, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(117, 'Folhas de ipê rosa', T.ipe_p, 0.2, null, 0, null, { tr: true, snd: 'grass' });
BD[116].lf = 1;
BD[117].lf = 1;
const LUXC = [
  BX(0.42, 0.96, 0.42, 0.58, 1, 0.58, T.chrome),
  BX(0.13, 0.9, 0.13, 0.87, 0.96, 0.87, T.chrome),
  BX(0.16, 0.82, 0.16, 0.84, 0.9, 0.84, T.lamp_d, null, null, LIT),
  BX(0.3, 0.77, 0.3, 0.7, 0.82, 0.7, T.lamp_d, null, null, LIT),
];
const SCON = [
  BX(0.38, 0.28, 0, 0.62, 0.74, 0.05, T.chrome),
  BX(0.47, 0.46, 0.05, 0.53, 0.52, 0.24, T.chrome),
  BX(0.32, 0.5, 0.14, 0.68, 0.9, 0.46, T.lampshade, null, null, LIT),
];
Object.assign(BD[98], {
  name: 'Luminária de luxo',
  lamp: 1.35,
  dyn: (wx, y, wz, m) => {
    const r = metaB.get(bk(wx, y, wz));
    if (r >= 6 && r <= 9) {
      const mm = [0, 1, 4, 5][r - 6];
      return SCON.map((b) => {
        const c0 = rotXZ(b[0], b[2], mm),
          c1 = rotXZ(b[3], b[5], mm),
          q = b.slice();
        q[0] = Math.min(c0[0], c1[0]);
        q[2] = Math.min(c0[1], c1[1]);
        q[3] = Math.max(c0[0], c1[0]);
        q[5] = Math.max(c0[1], c1[1]);
        return q;
      });
    }
    return LUXC;
  },
  lyF: (wx, y, wz) => {
    const r = metaB.get(bk(wx, y, wz));
    return r >= 6 ? 0.66 : 0.84;
  },
});
def(118, 'Margarida', T.flower_w, 0.05, null, 0, 118, { solid: false, tr: true, cross: true, snd: 'grass' });
def(119, 'Lavanda', T.flower_pu, 0.05, null, 0, 119, { solid: false, tr: true, cross: true, snd: 'grass' });
def(145, 'Flor azul', T.flower_b, 0.05, null, 0, 145, { solid: false, tr: true, cross: true, snd: 'grass' });
def(242, 'Capim alto', T.grass_t, 0.05, null, 0, null, { solid: false, tr: true, cross: true, snd: 'grass' });
def(255, 'Folhas caídas', T.litter, 0.1, null, 0, null, {
  boxes: [BX(0, 0, 0, 1, 0.03, 1, T.litter)],
  solid: false,
  tr: true,
  snd: 'grass',
});
Object.assign(B, {
  IPE_Y: 116,
  IPE_P: 117,
  FLOWER_W: 118,
  FLOWER_PU: 119,
  FLOWER_B: 145,
  GRASS_T: 242,
  LITTER: 255,
});

/* ---- itens ---- */
const MATS = [
  ['Madeira', 1, 59, 2, 4, 8],
  ['Pedra', 2, 131, 4, 5, 4],
  ['Ferro', 3, 250, 6, 6, 102],
  ['Ouro', 1, 32, 12, 4, 103],
  ['Diamante', 4, 1561, 8, 7, 104],
];
const IT = {};
const item = (id, name, o) => (IT[id] = Object.assign({ id, name, stack: 64 }, o || {}));
item(100, 'Graveto');
item(101, 'Carvão');
item(102, 'Barra de ferro');
item(103, 'Barra de ouro');
item(104, 'Diamante');
item(105, 'Ferro bruto');
item(106, 'Ouro bruto');
item(107, 'Carvão vegetal');
item(108, 'Carne bovina crua', { food: 3 });
item(109, 'Bife', { food: 8 });
item(110, 'Carne de porco crua', { food: 3 });
item(111, 'Costeleta cozida', { food: 8 });
item(112, 'Carne de carneiro crua', { food: 2 });
item(113, 'Carneiro cozido', { food: 6 });
item(114, 'Frango cru', { food: 2 });
item(115, 'Frango cozido', { food: 6 });
item(140, 'Maçã', { food: 4 });
item(150, 'Isqueiro', { stack: 1 });
const TOOLN = ['Picareta', 'Machado', 'Pá', 'Espada'],
  TOOLK = ['pick', 'axe', 'shovel', 'sword'];
MATS.forEach((m, mi) =>
  TOOLK.forEach((k, ki) => {
    const id = 120 + ki * 5 + mi;
    item(id, TOOLN[ki] + ' de ' + m[0].toLowerCase(), {
      stack: 1,
      tool: k,
      tier: m[1],
      dur: m[2],
      spd: m[3],
      dmg: k === 'sword' ? m[4] : k === 'axe' ? m[4] - 1 : m[4] - 2,
      mat: mi,
      mcol: ['#a8814a', '#8a8a8a', '#e0e0e0', '#f2d23a', '#4ae0d0'][mi],
    });
  }),
);
const itemDef = (id) => (BD[id] ? { id, name: BD[id].name, stack: 64, block: true } : IT[id]);
const isTool = (id) => id >= 120 && id <= 139;
/* ---- atlas procedural ---- */
const ATL = document.createElement('canvas');
ATL.width = 128;
ATL.height = 512;
const AVG = [];
(function buildAtlas() {
  const g = ATL.getContext('2d'),
    R = (i, x, y, k) => ih(x + i * 57, y + k * 13, i * 7 + 5);
  const put = (i, fn) => {
    const im = g.createImageData(16, 16);
    let sr = 0,
      sg = 0,
      sb = 0,
      n = 0;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const c = fn(
          x,
          y,
          () => R(i, x, y, 0),
          (k) => R(i, x, y, k),
        );
        const o = (y * 16 + x) * 4;
        im.data[o] = c[0];
        im.data[o + 1] = c[1];
        im.data[o + 2] = c[2];
        im.data[o + 3] = c.length > 3 ? c[3] : 255;
        if (im.data[o + 3] > 100) {
          sr += c[0];
          sg += c[1];
          sb += c[2];
          n++;
        }
      }
    g.putImageData(im, (i % 8) * 16, Math.floor(i / 8) * 16);
    AVG[i] = n ? [(sr / n) | 0, (sg / n) | 0, (sb / n) | 0] : [128, 128, 128];
  };
  const nz = (b, v) => (x, y, r) => {
    const k = (r() - 0.5) * 2 * v;
    return [b[0] + k, b[1] + k, b[2] + k];
  };
  const ore = (c) => (x, y, r, r2) => {
    const s = nz([125, 125, 125], 12)(x, y, r);
    const bl = (Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13) % 5 === 0 && r2(1) > 0.25;
    return bl ? [c[0] + r() * 20, c[1] + r() * 20, c[2] + r() * 20] : s;
  };
  put(T.grass_top, nz([98, 162, 58], 20));
  put(T.dirt, nz([134, 96, 67], 14));
  put(T.stone, nz([125, 125, 125], 12));
  put(T.grass_side, (x, y, r, r2) => {
    const d = 2 + Math.floor(r2(2) * 3);
    return y < d ? nz([98, 162, 58], 20)(x, y, r) : nz([134, 96, 67], 14)(x, y, r);
  });
  put(T.cobble, (x, y, r) => {
    const e = (x + Math.floor(y / 4) * 5) % 7 === 0 || y % 5 === 0;
    const v = nz([118, 118, 118], 18)(x, y, r);
    return e ? [v[0] - 35, v[1] - 35, v[2] - 35] : v;
  });
  put(T.sand, nz([219, 207, 142], 8));
  put(T.gravel, (x, y, r, r2) => {
    const k = r2(3) > 0.5 ? 20 : -20;
    return nz([134, 126, 126], 22)(x, y, r).map((v) => v + k * 0.4);
  });
  put(T.log_side, (x, y, r) => {
    const s = x % 4 === 0 ? -22 : 0;
    return nz([104, 82, 50], 8)(x, y, r).map((v) => v + s);
  });
  put(T.log_top, (x, y, r) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    return d > 6 ? nz([104, 82, 50], 8)(x, y, r) : Math.floor(d) % 2 ? [170, 138, 84] : [150, 120, 70];
  });
  put(T.planks, (x, y, r) => {
    const s = y % 4 === 3 ? -26 : 0;
    return nz([164, 132, 80], 8)(x, y, r).map((v) => v + s);
  });
  put(T.leaves, (x, y, r, r2) => (r2(4) < 0.16 ? [0, 0, 0, 0] : nz([56, 120, 40], 24)(x, y, r)));
  put(T.water, (x, y, r) => [44 + r() * 14, 90 + r() * 14, 200, 175]);
  put(T.lava, (x, y, r, r2) => [225 + r() * 30, 95 + r2(2) * 90, 15, 255]);
  put(T.bedrock, nz([62, 62, 62], 30));
  put(T.coal, ore([30, 30, 30]));
  put(T.iron, ore([216, 175, 147]));
  put(T.gold, ore([252, 238, 75]));
  put(T.diamond, ore([92, 219, 213]));
  put(T.glass, (x, y) =>
    x === 0 || y === 0 || x === 15 || y === 15
      ? [200, 230, 235, 255]
      : (x + y) % 9 === 0
        ? [230, 245, 250, 150]
        : [200, 230, 240, 40],
  );
  put(T.snow, nz([246, 249, 252], 5));
  put(T.ice, (x, y, r) => [150 + r() * 14, 190 + r() * 10, 242, 210]);
  const tb = (x, y, r) => nz([164, 132, 80], 8)(x, y, r);
  put(T.craft_top, (x, y, r) =>
    x % 8 === 0 || y % 8 === 0 || x === 15 || y === 15 ? [100, 76, 40] : tb(x, y, r),
  );
  put(T.craft_side, (x, y, r) =>
    y < 3 ? [120, 92, 52] : x % 5 === 2 && y > 5 && y < 13 ? [90, 70, 40] : tb(x, y, r),
  );
  put(T.craft_front, (x, y, r) =>
    y < 3
      ? [120, 92, 52]
      : (x > 2 && x < 6 && y > 5 && y < 12) || (x > 9 && x < 13 && y > 5 && y < 12)
        ? [70, 70, 76]
        : tb(x, y, r),
  );
  const cb = nz([118, 118, 118], 16);
  put(T.furn_side, cb);
  put(T.furn_top, (x, y, r) => (x < 2 || y < 2 || x > 13 || y > 13 ? [90, 90, 90] : cb(x, y, r)));
  put(T.furn_front, (x, y, r) =>
    x > 3 && x < 12 && y > 3 && y < 12
      ? x > 4 && x < 11 && y > 5 && y < 11
        ? [28, 26, 26]
        : [70, 70, 70]
      : y > 12 && x > 3 && x < 12
        ? [210, 120, 30]
        : cb(x, y, r),
  );
  put(T.chest_top, (x, y, r) =>
    x === 0 || y === 0 || x === 15 || y === 15 ? [70, 48, 22] : nz([160, 112, 50], 8)(x, y, r),
  );
  put(T.chest_side, (x, y, r) =>
    x === 0 || x === 15 || y === 0 || y === 15
      ? [70, 48, 22]
      : y === 6
        ? [60, 40, 18]
        : nz([160, 112, 50], 8)(x, y, r),
  );
  put(T.chest_front, (x, y, r) =>
    x === 0 || x === 15 || y === 0 || y === 15
      ? [70, 48, 22]
      : y === 6
        ? [60, 40, 18]
        : x > 6 && x < 9 && y > 5 && y < 9
          ? [220, 220, 230]
          : nz([160, 112, 50], 8)(x, y, r),
  );
  put(T.torch, (x, y) =>
    x >= 7 && x <= 8 && y >= 5 ? (y < 8 ? [255, 200 + (8 - y) * 6, 60] : [110, 80, 40]) : [0, 0, 0, 0],
  );
  put(T.tallgrass, (x, y, r, r2) => {
    const b = x % 3 === 0 || x % 5 === 2;
    const h = 3 + Math.floor(r2(5) * 7);
    return b && y > h ? [70 + r() * 40, 150 + r() * 40, 50] : [0, 0, 0, 0];
  });
  const fl = (c) => (x, y) => {
    if (x === 8 && y > 8) return [60, 130, 40];
    if (
      x >= 6 &&
      x <= 10 &&
      y >= 4 &&
      y <= 8 &&
      !(x === 6 && (y === 4 || y === 8)) &&
      !(x === 10 && (y === 4 || y === 8))
    )
      return c;
    return [0, 0, 0, 0];
  };
  put(T.flower_r, fl([220, 30, 40]));
  put(T.flower_y, fl([250, 220, 40]));
  put(T.cactus_side, (x, y, r) =>
    x === 0 || x === 15
      ? [20, 80, 30]
      : x % 4 === 2 && y % 4 === 1
        ? [220, 230, 200]
        : nz([34, 120, 48], 10)(x, y, r),
  );
  put(T.cactus_top, (x, y, r) =>
    Math.abs(x - 7.5) > 5.5 || Math.abs(y - 7.5) > 5.5 ? [20, 80, 30] : nz([50, 150, 60], 10)(x, y, r),
  );
  put(T.sandstone, (x, y, r) => (y % 8 === 0 ? [196, 180, 120] : nz([218, 205, 150], 8)(x, y, r)));
  put(T.slog_side, (x, y, r) => nz([62, 44, 26], 8)(x, y, r).map((v) => v + (x % 4 === 0 ? -14 : 0)));
  put(T.sleaves, (x, y, r, r2) => (r2(4) < 0.12 ? [0, 0, 0, 0] : nz([36, 86, 52], 18)(x, y, r)));
  put(T.wool, nz([236, 236, 236], 6));
})();

/* ---- texturas melhoradas (sobrescreve as básicas com mais detalhe) ---- */
(function enhanceAtlas() {
  const g = ATL.getContext('2d');
  const H = (i, x, y, k) => ih(x + i * 57 + k * 5, y + k * 13 + i * 3, i * 7 + 5 + k * 131);
  const vn = (i, x, y, sx, sy, k) => {
    const gx = x / sx,
      gy = y / sy,
      ix = Math.floor(gx),
      iy = Math.floor(gy),
      fx = sm(gx - ix),
      fy = sm(gy - iy),
      PX = Math.max(1, Math.round(16 / sx)),
      PY = Math.max(1, Math.round(16 / sy));
    const h = (a, b) =>
      ih((((a % PX) + PX) % PX) + i * 31 + k * 7, (((b % PY) + PY) % PY) + k * 17, i * 3 + k * 11);
    return lerp(lerp(h(ix, iy), h(ix + 1, iy), fx), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), fx), fy);
  };
  const put = (i, fn) => {
    const im = g.createImageData(16, 16);
    let sr = 0,
      sg = 0,
      sb = 0,
      n = 0;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const c = fn(x, y),
          o = (y * 16 + x) * 4;
        im.data[o] = c[0];
        im.data[o + 1] = c[1];
        im.data[o + 2] = c[2];
        im.data[o + 3] = c.length > 3 ? c[3] : 255;
        if (im.data[o + 3] > 100) {
          sr += c[0];
          sg += c[1];
          sb += c[2];
          n++;
        }
      }
    g.putImageData(im, (i % 8) * 16, Math.floor(i / 8) * 16);
    AVG[i] = n ? [(sr / n) | 0, (sg / n) | 0, (sb / n) | 0] : [128, 128, 128];
  };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const stoneF = (i) => (x, y) => {
    const a = vn(i, x, y, 4, 4, 1),
      b = vn(i, x, y, 2, 2, 2),
      r = H(i, x, y, 0);
    let k = 0.8 + a * 0.2 + b * 0.14 + (r - 0.5) * 0.1;
    if (H(i, x, y, 3) > 0.93) k *= 0.78;
    return mul([128, 128, 130], k);
  };
  const dirtF = (i) => (x, y) => {
    const a = vn(i, x, y, 4, 4, 1),
      b = vn(i, x, y, 2, 2, 2),
      r = H(i, x, y, 0);
    let c = mul([134, 96, 67], 0.78 + a * 0.22 + b * 0.16 + (r - 0.5) * 0.1);
    if (H(i, x, y, 3) > 0.935) c = [150, 146, 140];
    else if (H(i, x, y, 4) > 0.93) c = mul(c, 0.72);
    return c;
  };
  const oreF = (i, oc) => {
    const sf = stoneF(T.stone),
      cs = [];
    for (let n = 0; n < 5; n++)
      cs.push([2 + H(i, n, 1, 5) * 12, 2 + H(i, n, 2, 5) * 12, 1.2 + H(i, n, 3, 5) * 1.1]);
    return (x, y) => {
      let hit = 0;
      for (const c of cs) {
        const d = Math.hypot(x - c[0], y - c[1]);
        if (d < c[2]) hit = 1;
        else if (d < c[2] + 0.7 && hit < 1) hit = 0.4;
      }
      const base = sf(x, y);
      if (hit === 1) return mul(oc, 0.8 + H(i, x, y, 6) * 0.4);
      if (hit > 0) return mul(base, 0.8);
      return base;
    };
  };
  const cobF = (i, pal, vr) => {
    const cs = [];
    for (let cy = 0; cy < 4; cy++)
      for (let cx = 0; cx < 4; cx++)
        cs.push([
          cx * 4 + 1.5 + H(i, cx, cy, 1) * 2.4,
          cy * 4 + 1.5 + H(i, cx, cy, 2) * 2.4,
          0.75 + H(i, cx, cy, 3) * 0.45,
        ]);
    return (x, y) => {
      const gx = Math.floor(x / 4),
        gy = Math.floor(y / 4);
      let m1 = 99,
        m2 = 99,
        id = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const cxx = gx + dx,
            cyy = gy + dy,
            idx = ((cyy + 4) % 4) * 4 + ((cxx + 4) % 4),
            c = cs[idx],
            ox = cxx < 0 ? -16 : cxx > 3 ? 16 : 0,
            oy = cyy < 0 ? -16 : cyy > 3 ? 16 : 0;
          const d = Math.hypot(x + 0.5 - (c[0] + ox), y + 0.5 - (c[1] + oy)) / c[2];
          if (d < m1) {
            m2 = m1;
            m1 = d;
            id = idx;
          } else if (d < m2) m2 = d;
        }
      const e = m2 - m1;
      let c = mul(pal, 0.78 + H(i, id, 7, 9) * vr + (H(i, x, y, 0) - 0.5) * 0.1);
      c[0] += (H(i, id, 1, 8) - 0.5) * vr * 30;
      c[2] -= (H(i, id, 2, 8) - 0.5) * vr * 30;
      if (e < 0.2) c = mul(c, 0.55);
      else if (e < 0.34) c = mul(c, 0.82);
      return c;
    };
  };
  put(T.stone, stoneF(T.stone));
  put(T.dirt, dirtF(T.dirt));
  put(T.grass_top, (x, y) => {
    const i = T.grass_top,
      a = vn(i, x, y, 4, 4, 1),
      b = vn(i, x, y, 2, 2, 2),
      r = H(i, x, y, 0),
      k = 0.72 + a * 0.3 + b * 0.2 + (r - 0.5) * 0.14;
    let c = [92 * k + (b - 0.5) * 14, 158 * k + (a - 0.5) * 16, 52 * k];
    if (H(i, x, y, 3) > 0.9) c = mul(c, 1.18);
    return c;
  });
  const df = dirtF(T.dirt);
  put(T.grass_side, (x, y) => {
    const i = T.grass_side,
      d = 2 + Math.floor(H(i, x, 0, 7) * 3.6) + (H(i, x + 3, 0, 8) > 0.7 ? 1 : 0);
    if (y < d) {
      const k = 0.72 + vn(i, x, y, 4, 4, 1) * 0.3 + (H(i, x, y, 0) - 0.5) * 0.14;
      let c = [92 * k, 158 * k, 52 * k];
      if (y === d - 1) c = mul(c, 0.82);
      return c;
    }
    return df(x, y);
  });
  put(T.cobble, cobF(T.cobble, [124, 124, 126], 0.36));
  put(T.gravel, cobF(T.gravel, [136, 128, 122], 0.6));
  put(T.sand, (x, y) => {
    const i = T.sand,
      k = 0.9 + vn(i, x, y, 4, 4, 1) * 0.12 + (H(i, x, y, 0) - 0.5) * 0.1;
    let c = mul([221, 208, 146], k);
    if (H(i, x, y, 3) > 0.92) c = mul(c, 0.86);
    return c;
  });
  put(T.planks, (x, y) => {
    const i = T.planks,
      b = Math.floor(y / 4),
      ly = y % 4,
      bk = 0.9 + H(i, b, 0, 4) * 0.2,
      gr = vn(i, x, y, 8, 1, 2) * 0.2 + vn(i, x, y, 16, 2, 3) * 0.1;
    let c = mul([168, 134, 80], bk * (0.84 + gr) + (H(i, x, y, 0) - 0.5) * 0.05);
    if (ly === 3) c = mul(c, 0.68);
    else if (ly === 0) c = mul(c, 1.06);
    if (x === (b * 7 + 3) % 16) c = mul(c, 0.7);
    if ((x === 1 || x === 14) && ly === 1) c = mul(c, 0.6);
    return c;
  });
  put(T.log_side, (x, y) => {
    const i = T.log_side;
    let k = 0.62 + vn(i, x, y, 1, 8, 1) * 0.36 + vn(i, x, y, 2, 4, 2) * 0.14 + (H(i, x, y, 0) - 0.5) * 0.08;
    if (H(i, x, 0, 5) > 0.72) k *= 0.72;
    return mul([108, 84, 50], k);
  });
  put(T.log_top, (x, y) => {
    const i = T.log_top,
      d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)),
      dd = Math.hypot(x - 7.5, y - 7.5);
    if (d > 6.2) return mul([100, 78, 46], 0.62 + vn(i, x, y, 1, 8, 1) * 0.3);
    const ring = 0.5 + 0.5 * Math.sin(dd * 2.1 + H(i, x, y, 0) * 0.5);
    return mul([176, 144, 88], 0.82 + ring * 0.2 + (H(i, x, y, 1) - 0.5) * 0.06);
  });
  const lvF = (i, base, holes) => (x, y) => {
    if (H(i, x, y, 4) < holes) return [0, 0, 0, 0];
    const k = 0.62 + vn(i, x, y, 4, 4, 1) * 0.5 + vn(i, x, y, 2, 2, 2) * 0.3;
    let c = mul(base, k);
    if (H(i, x, y, 3) > 0.88) c = mul(c, 1.3);
    else if (H(i, x, y, 5) > 0.8) c = mul(c, 0.7);
    return c;
  };
  put(T.leaves, lvF(T.leaves, [62, 132, 42], 0.15));
  put(T.sleaves, lvF(T.sleaves, [40, 92, 58], 0.12));
  put(T.snow, (x, y) => {
    const i = T.snow;
    let c = mul([247, 250, 253], 0.95 + vn(i, x, y, 4, 4, 1) * 0.05 + (H(i, x, y, 0) - 0.5) * 0.03);
    if (H(i, x, y, 3) > 0.9) c = [225, 235, 248];
    return c;
  });
  put(T.sandstone, (x, y) => {
    const i = T.sandstone,
      b = y % 8;
    let c = mul([219, 206, 150], 0.92 + vn(i, x, y, 8, 2, 1) * 0.12 + (H(i, x, y, 0) - 0.5) * 0.06);
    if (b === 0) c = mul(c, 0.82);
    else if (b === 7) c = mul(c, 1.04);
    return c;
  });
  put(T.bedrock, (x, y) => {
    const i = T.bedrock,
      k = 0.35 + vn(i, x, y, 2, 2, 1) * 0.5 + H(i, x, y, 0) * 0.25;
    let c = [k * 95, k * 95, k * 98];
    if (H(i, x, y, 3) > 0.85) c = mul(c, 0.45);
    return c;
  });
  put(T.ice, (x, y) => {
    const i = T.ice,
      k = 0.92 + vn(i, x, y, 8, 2, 1) * 0.14 + (H(i, x, y, 0) - 0.5) * 0.04;
    return [150 * k, 192 * k, 244 * k, 205];
  });
  put(T.coal, oreF(T.coal, [34, 34, 38]));
  put(T.iron, oreF(T.iron, [222, 176, 148]));
  put(T.gold, oreF(T.gold, [252, 226, 70]));
  put(T.diamond, oreF(T.diamond, [84, 226, 218]));
})();
