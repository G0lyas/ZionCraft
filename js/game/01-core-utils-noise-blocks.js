'use strict';
/* Qualidade gráfica segura (usada por FX.setQuality em 09 e pelo menu em 12) */
var GFXSAFE = null;
/* ================= VOXELIA — dados, textura, mundo ================= */
const $ = (id) => document.getElementById(id),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  rr = (a, b) => a + Math.random() * (b - a),
  ri = (n) => Math.floor(Math.random() * n),
  pick = (a) => a[ri(a.length)];
const CH = 16,
  WH = 64,
  SEA = 20,
  CS = CH * CH * WH;
let SEED = 1;
/* ---- ruído ---- */
function ih(x, y, z) {
  let h =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 1274126177) ^
    Math.imul(SEED | 0, 1013904223);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const sm = (t) => t * t * (3 - 2 * t);
function n2(x, y) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    fx = sm(x - ix),
    fy = sm(y - iy),
    a = ih(ix, iy, 0),
    b = ih(ix + 1, iy, 0),
    c = ih(ix, iy + 1, 0),
    d = ih(ix + 1, iy + 1, 0);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function n3(x, y, z) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z),
    fx = sm(x - ix),
    fy = sm(y - iy),
    fz = sm(z - iz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(ih(ix, iy, iz), ih(ix + 1, iy, iz), fx), l(ih(ix, iy + 1, iz), ih(ix + 1, iy + 1, iz), fx), fy),
    l(
      l(ih(ix, iy, iz + 1), ih(ix + 1, iy, iz + 1), fx),
      l(ih(ix, iy + 1, iz + 1), ih(ix + 1, iy + 1, iz + 1), fx),
      fy,
    ),
    fz,
  );
}
function fbm(x, y, o) {
  let s = 0,
    a = 0.5,
    f = 1,
    m = 0;
  for (let i = 0; i < o; i++) {
    s += n2(x * f, y * f) * a;
    m += a;
    a *= 0.5;
    f *= 2;
  }
  return s / m;
}
/* ---- blocos ---- */
const B = {
  AIR: 0,
  STONE: 1,
  GRASS: 2,
  DIRT: 3,
  COBBLE: 4,
  SAND: 5,
  GRAVEL: 6,
  LOG: 7,
  PLANKS: 8,
  LEAVES: 9,
  WATER: 10,
  LAVA: 11,
  BEDROCK: 12,
  COAL: 13,
  IRON: 14,
  GOLD: 15,
  DIAMOND: 16,
  GLASS: 17,
  SNOW: 18,
  ICE: 19,
  TABLE: 20,
  FURNACE: 21,
  CHEST: 22,
  TORCH: 23,
  TALLGRASS: 24,
  FLOWER_R: 25,
  FLOWER_Y: 26,
  CACTUS: 27,
  SANDSTONE: 28,
  SLOG: 29,
  SLEAVES: 30,
  WOOL: 31,
  NETHERRACK: 32,
  OBSIDIAN: 33,
  PORTAL: 34,
  SOULSAND: 35,
  GLOWSTONE: 36,
};
const TN = [
  'grass_top',
  'grass_side',
  'dirt',
  'stone',
  'cobble',
  'sand',
  'gravel',
  'log_side',
  'log_top',
  'planks',
  'leaves',
  'water',
  'lava',
  'bedrock',
  'coal',
  'iron',
  'gold',
  'diamond',
  'glass',
  'snow',
  'ice',
  'craft_top',
  'craft_side',
  'craft_front',
  'furn_front',
  'furn_side',
  'furn_top',
  'chest_top',
  'chest_side',
  'chest_front',
  'torch',
  'tallgrass',
  'flower_r',
  'flower_y',
  'cactus_side',
  'cactus_top',
  'sandstone',
  'slog_side',
  'sleaves',
  'wool',
  'netherrack',
  'obsidian',
  'portal',
  'soulsand',
  'glowstone',
  'asphalt',
  'roadline',
  'concrete',
  'sidewalk',
  'brick',
  'window',
  'roof',
  'plaster',
  'door',
  'metal',
  'plaster_p',
  'plaster_b',
  'plaster_y',
  'plaster_g',
  'tank',
  'wheat',
  'farmland',
  'barnwood',
  'door_bot',
  'door_top',
  'zebra',
  'bed_head',
  'bed_foot',
  'bed_side',
  'wardrobe',
  'wood_dark',
  'counter_top',
  'cabinet',
  'stove_front',
  'stove_top',
  'fridge',
  'fridge_top',
  'sink_top',
  'sofa',
  'sofa_top',
  'tv_front',
  'tv_side',
  'bookshelf',
  'table_top',
  'table_side',
  'carpet',
  'tile_floor',
  'grass_dry_top',
  'grass_dry_side',
  'leaves_ac',
  'leaves_j',
  'leaves_b',
  'leaves_p',
  'blog_side',
  'jlog_side',
  'drygrass',
  'fern',
  'bush',
  'vine',
  'zoofence',
  'mud',
  'skullstone',
  'palm_side',
  'marble',
  'darkwood',
  'toilet_top',
  'toilet_side',
  'tub_top',
  'tub_side',
  'billiard_a',
  'billiard_b',
  'billiard_side',
  'tvlux_l',
  'tvlux_m',
  'tvlux_r',
  'pooltile',
  'garagedoor',
  'helipad',
  'lamp_d',
  'chrome',
  'black_gloss',
  'screen_off',
  'ceramic',
  'bath_wall',
  'mirror',
  'mattress',
  'blanket',
  'blanket_r',
  'pillow',
  'fabric_g',
  'fabric_b',
  'fridge_s',
  'oven_front',
  'cooktop',
  'hood',
  'cabinet_w',
  'counter_g',
  'backsplash',
  'parquet',
  'ceiling',
  'wall_w',
  'painting1',
  'painting2',
  'curtain',
  'pot',
  'plant',
  'rug_red',
  'wood_light',
  'washer',
  'frosted',
  'towel',
  'elevator',
  'drawer',
  'poollight',
  'monitor',
  'lampshade',
  'stair_side',
  'crystal',
  'ipe_y',
  'ipe_p',
  'flower_w',
  'flower_pu',
  'flower_b',
  'grass_t',
  'litter',
];
const T = {};
TN.forEach((n, i) => (T[n] = i));
const BD = [];
function def(id, name, t, h, tool, tier, drop, o) {
  BD[id] = Object.assign(
    {
      id,
      name,
      t: Array.isArray(t) ? (t.length === 3 ? t : [t[0], t[0], t[1]]) : [t, t, t],
      h,
      tool: tool || null,
      tier: tier || 0,
      drop: drop === undefined ? id : drop,
      solid: true,
      tr: false,
      cross: false,
      snd: 'stone',
    },
    o || {},
  );
}
def(0, 'Ar', 0, 0, 0, 0, 0, { solid: false, tr: true });
def(1, 'Pedra', T.stone, 1.5, 'pick', 1, 4);
def(2, 'Grama', [T.grass_top, T.dirt, T.grass_side], 0.6, 'shovel', 0, 3, { snd: 'grass' });
def(3, 'Terra', T.dirt, 0.5, 'shovel', 0, 3, { snd: 'dirt' });
def(4, 'Pedregulho', T.cobble, 2, 'pick', 1);
def(5, 'Areia', T.sand, 0.5, 'shovel', 0, 5, { snd: 'sand' });
def(6, 'Cascalho', T.gravel, 0.6, 'shovel', 0, 6, { snd: 'gravel' });
def(7, 'Tronco de carvalho', [T.log_top, T.log_top, T.log_side], 2, 'axe', 0, 7, { snd: 'wood' });
def(8, 'Tábuas', T.planks, 2, 'axe', 0, 8, { snd: 'wood' });
def(9, 'Folhas', T.leaves, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(10, 'Água', T.water, -1, null, 0, null, { solid: false, tr: true, liquid: true, snd: 'water' });
def(11, 'Lava', T.lava, -1, null, 0, null, { solid: false, tr: true, liquid: true, snd: 'water' });
def(12, 'Bedrock', T.bedrock, -1, null, 0, null);
def(13, 'Minério de carvão', T.coal, 3, 'pick', 1, 101);
def(14, 'Minério de ferro', T.iron, 3, 'pick', 2, 105);
def(15, 'Minério de ouro', T.gold, 3, 'pick', 3, 106);
def(16, 'Minério de diamante', T.diamond, 3, 'pick', 3, 104);
def(17, 'Vidro', T.glass, 0.3, null, 0, null, { tr: true, snd: 'glass' });
def(18, 'Neve', T.snow, 0.3, 'shovel', 0, 18, { snd: 'snow' });
def(19, 'Gelo', T.ice, 0.5, 'pick', 0, null, { tr: true, snd: 'glass' });
def(20, 'Bancada', [T.craft_top, T.planks, T.craft_side], 2.5, 'axe', 0, 20, {
  snd: 'wood',
  front: T.craft_front,
  alt: true,
});
def(21, 'Fornalha', [T.furn_top, T.furn_top, T.furn_side], 3.5, 'pick', 1, 21, { front: T.furn_front });
def(22, 'Baú', [T.chest_top, T.chest_top, T.chest_side], 2.5, 'axe', 0, 22, {
  snd: 'wood',
  front: T.chest_front,
});
def(23, 'Tocha', T.torch, 0.05, null, 0, 23, { solid: false, tr: true, cross: true, snd: 'wood' });
def(24, 'Capim', T.tallgrass, 0.05, null, 0, null, { solid: false, tr: true, cross: true, snd: 'grass' });
def(25, 'Flor vermelha', T.flower_r, 0.05, null, 0, 25, {
  solid: false,
  tr: true,
  cross: true,
  snd: 'grass',
});
def(26, 'Flor amarela', T.flower_y, 0.05, null, 0, 26, { solid: false, tr: true, cross: true, snd: 'grass' });
def(27, 'Cacto', [T.cactus_top, T.cactus_side], 0.4, null, 0, 27, { snd: 'cloth' });
def(28, 'Arenito', T.sandstone, 1, 'pick', 1);
def(29, 'Tronco de pinheiro', [T.log_top, T.log_top, T.slog_side], 2, 'axe', 0, 29, { snd: 'wood' });
def(30, 'Folhas de pinheiro', T.sleaves, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(31, 'Lã', T.wool, 0.8, null, 0, 31, { snd: 'cloth' });
def(32, 'Netherrack', T.netherrack, 0.8, 'pick', 0, 32, { snd: 'stone' });
def(33, 'Obsidiana', T.obsidian, 10, 'pick', 4, 33, { snd: 'stone' });
def(34, 'Portal do Nether', T.portal, -1, null, 0, null, {
  solid: false,
  tr: true,
  liquid: true,
  snd: 'glass',
});
def(35, 'Areia das almas', T.soulsand, 0.5, 'shovel', 0, 35, { snd: 'sand' });
def(36, 'Glowstone', T.glowstone, 0.3, null, 0, 36, { snd: 'glass' });
def(37, 'Asfalto', T.asphalt, 1.5, 'pick', 0, 37);
def(38, 'Faixa da rua', [T.roadline, T.asphalt, T.asphalt], 1.5, 'pick', 0, 38);
def(39, 'Concreto', T.concrete, 1.8, 'pick', 0, 39);
def(40, 'Calçada', [T.sidewalk, T.concrete, T.concrete], 1.5, 'pick', 0, 40);
def(41, 'Tijolos', T.brick, 2, 'pick', 0, 41);
def(42, 'Janela de prédio', T.window, 0.3, null, 0, 42, { tr: true, snd: 'glass' });
def(43, 'Telhado', T.roof, 1.2, 'axe', 0, 43, { snd: 'wood' });
def(44, 'Reboco', T.plaster, 1.2, 'pick', 0, 44);
def(45, 'Porta', T.door_bot, 1, 'axe', 0, 45, { door: true, tr: true, snd: 'wood' });
def(46, 'Metal', T.metal, 3, 'pick', 0, 46);
def(47, 'Reboco rosa', T.plaster_p, 1.2, 'pick', 0, 47);
def(48, 'Reboco azul', T.plaster_b, 1.2, 'pick', 0, 48);
def(49, 'Reboco amarelo', T.plaster_y, 1.2, 'pick', 0, 49);
def(50, 'Reboco verde', T.plaster_g, 1.2, 'pick', 0, 50);
def(51, "Caixa d'água", T.tank, 1, 'pick', 0, 51);
def(52, 'Trigo', T.wheat, 0.05, null, 0, 52, { solid: false, tr: true, cross: true, snd: 'grass' });
def(53, 'Terra arada', [T.farmland, T.dirt, T.dirt], 0.6, 'shovel', 0, 3, { snd: 'dirt' });
def(54, 'Madeira de celeiro', T.barnwood, 2, 'axe', 0, 54, { snd: 'wood' });
Object.assign(B, {
  ASPHALT: 37,
  ROADLINE: 38,
  CONCRETE: 39,
  SIDEWALK: 40,
  BRICK: 41,
  WINDOW: 42,
  ROOF: 43,
  PLASTER: 44,
  DOOR: 45,
  METAL: 46,
  PLASTER_P: 47,
  PLASTER_B: 48,
  PLASTER_Y: 49,
  PLASTER_G: 50,
  TANK: 51,
  WHEAT: 52,
  FARMLAND: 53,
  BARNWOOD: 54,
});
def(55, 'Porta aberta', T.door_bot, 1, 'axe', 0, 45, { door: true, solid: false, tr: true, snd: 'wood' });
def(56, 'Faixa de pedestre', [T.zebra, T.asphalt, T.asphalt], 1.5, 'pick', 0, 56);
const BX_BED = [[0, 0, 0, 1, 0.5625, 1]],
  BX_TABLE = [
    [0, 0.82, 0, 1, 1, 1],
    [0.06, 0, 0.06, 0.18, 0.82, 0.18],
    [0.82, 0, 0.06, 0.94, 0.82, 0.18],
    [0.06, 0, 0.82, 0.18, 0.82, 0.94],
    [0.82, 0, 0.82, 0.94, 0.82, 0.94],
  ],
  BX_CHAIR = [
    [0.15, 0.42, 0.15, 0.85, 0.52, 0.85],
    [0.15, 0.52, 0.15, 0.85, 1.1, 0.25],
    [0.17, 0, 0.17, 0.27, 0.42, 0.27],
    [0.73, 0, 0.17, 0.83, 0.42, 0.27],
    [0.17, 0, 0.73, 0.27, 0.42, 0.83],
    [0.73, 0, 0.73, 0.83, 0.42, 0.83],
  ],
  BX_SOFA = [
    [0, 0, 0, 1, 0.5, 1],
    [0, 0.5, 0, 1, 1, 0.3],
    [0, 0.5, 0.3, 0.12, 0.72, 1],
    [0.88, 0.5, 0.3, 1, 0.72, 1],
  ],
  BX_TV = [
    [0.35, 0, 0.35, 0.65, 0.1, 0.65],
    [0.46, 0.1, 0.46, 0.54, 0.3, 0.54],
    [-0.08, 0.3, 0.43, 1.08, 1, 0.57],
  ];
def(57, 'Cama (cabeceira)', [T.bed_head, T.wood_dark, T.bed_side], 0.3, 'axe', 0, 57, {
  boxes: BX_BED,
  tr: true,
  snd: 'wood',
});
def(58, 'Cama (pés)', [T.bed_foot, T.wood_dark, T.bed_side], 0.3, 'axe', 0, 57, {
  boxes: BX_BED,
  tr: true,
  snd: 'wood',
});
def(59, 'Guarda-roupa', [T.wood_dark, T.wood_dark, T.wood_dark], 1.5, 'axe', 0, 59, {
  front: T.wardrobe,
  snd: 'wood',
});
def(60, 'Bancada de cozinha', [T.counter_top, T.wood_dark, T.wood_dark], 1.5, 'pick', 0, 60, {
  front: T.cabinet,
});
def(61, 'Fogão', [T.stove_top, T.metal, T.fridge_top], 1.5, 'pick', 0, 61, { front: T.stove_front });
def(62, 'Geladeira', [T.fridge_top, T.fridge_top, T.fridge_top], 1.5, 'pick', 0, 62, { front: T.fridge });
def(63, 'Pia', [T.sink_top, T.wood_dark, T.wood_dark], 1.5, 'pick', 0, 63, { front: T.cabinet });
def(64, 'Sofá', [T.sofa_top, T.sofa, T.sofa], 0.6, 'axe', 0, 64, { boxes: BX_SOFA, tr: true, snd: 'wood' });
def(65, 'Televisão', [T.tv_side, T.tv_side, T.tv_side], 0.6, 'pick', 0, 65, {
  boxes: BX_TV,
  front: T.tv_front,
  tr: true,
  snd: 'glass',
});
def(66, 'Estante de livros', [T.planks, T.planks, T.bookshelf], 1.5, 'axe', 0, 66, { snd: 'wood' });
def(67, 'Mesa', [T.table_top, T.table_top, T.table_side], 1, 'axe', 0, 67, {
  boxes: BX_TABLE,
  tr: true,
  snd: 'wood',
});
def(68, 'Cadeira', [T.table_top, T.table_top, T.table_side], 0.8, 'axe', 0, 68, {
  boxes: BX_CHAIR,
  tr: true,
  snd: 'wood',
});
def(69, 'Tapete', [T.carpet, T.carpet, T.carpet], 0.1, null, 0, 69, {
  boxes: [[0, 0, 0, 1, 0.0625, 1]],
  solid: false,
  tr: true,
  snd: 'grass',
});
def(70, 'Piso de cerâmica', [T.tile_floor, T.tile_floor, T.tile_floor], 1.5, 'pick', 0, 70);
Object.assign(B, {
  DOOR_OPEN: 55,
  ZEBRA: 56,
  BED_HEAD: 57,
  BED_FOOT: 58,
  WARDROBE: 59,
  COUNTER: 60,
  STOVE: 61,
  FRIDGE: 62,
  SINK: 63,
  SOFA: 64,
  TV: 65,
  BOOKSHELF: 66,
  DTABLE: 67,
  CHAIR: 68,
  CARPET: 69,
  TILEF: 70,
});
def(71, 'Grama seca', [T.grass_dry_top, T.dirt, T.grass_dry_side], 0.6, 'shovel', 0, 3, { snd: 'grass' });
def(72, 'Folhas de acácia', T.leaves_ac, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(73, 'Folhas da selva', T.leaves_j, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(74, 'Folhas de palmeira', T.leaves_p, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(75, 'Folhas de bétula', T.leaves_b, 0.2, null, 0, null, { tr: true, snd: 'grass' });
def(76, 'Tronco de bétula', [T.log_top, T.log_top, T.blog_side], 2, 'axe', 0, 76, { snd: 'wood' });
def(77, 'Tronco da selva', [T.log_top, T.log_top, T.jlog_side], 2, 'axe', 0, 77, { snd: 'wood' });
def(78, 'Tronco de palmeira', [T.log_top, T.log_top, T.palm_side], 2, 'axe', 0, 78, { snd: 'wood' });
def(79, 'Capim seco', T.drygrass, 0.05, null, 0, null, { solid: false, tr: true, cross: true, snd: 'grass' });
def(80, 'Samambaia', T.fern, 0.05, null, 0, null, { solid: false, tr: true, cross: true, snd: 'grass' });
def(81, 'Arbusto', T.bush, 0.05, null, 0, null, { solid: false, tr: true, cross: true, snd: 'grass' });
def(82, 'Cipó', T.vine, 0.05, null, 0, null, { solid: false, tr: true, cross: true, snd: 'grass' });
def(83, 'Grade do zoológico', T.zoofence, 3, 'pick', 0, 83, { tr: true, snd: 'stone' });
def(84, 'Lama', T.mud, 0.5, 'shovel', 0, 84, { snd: 'dirt' });
def(85, 'Pedra da caveira', T.skullstone, 3, 'pick', 1, 85, { snd: 'stone' });
Object.assign(B, {
  GRASS_DRY: 71,
  LEAVES_AC: 72,
  LEAVES_J: 73,
  LEAVES_P: 74,
  LEAVES_B: 75,
  BLOG: 76,
  JLOG: 77,
  PALM_LOG: 78,
  DRYGRASS: 79,
  FERN: 80,
  BUSH: 81,
  VINE: 82,
  ZOOFENCE: 83,
  MUD: 84,
  SKULLSTONE: 85,
});
[9, 30, 72, 73, 74, 75].forEach((i) => (BD[i].lf = 1));
def(86, 'Mármore', T.marble, 2, 'pick', 0, 86, { snd: 'stone' });
def(87, 'Madeira nobre', T.darkwood, 2, 'axe', 0, 87, { snd: 'wood' });
def(88, 'Vaso sanitário', [T.toilet_top, T.toilet_side, T.toilet_side], 1, 'pick', 0, 88, {
  boxes: [
    [0.25, 0, 0.15, 0.75, 0.38, 0.75],
    [0.2, 0.38, 0.12, 0.8, 0.46, 0.8],
    [0.22, 0.46, 0.72, 0.78, 1, 0.95],
  ],
  tr: true,
  snd: 'glass',
});
def(89, 'Banheira', [T.tub_top, T.tub_side, T.tub_side], 1, 'pick', 0, 89, {
  boxes: [[0, 0, 0, 1, 0.6, 1]],
  tr: true,
  snd: 'glass',
});
def(90, 'Mesa de bilhar', [T.billiard_a, T.billiard_side, T.billiard_side], 1.5, 'axe', 0, 90, {
  boxes: [
    [0, 0.72, 0, 1, 0.95, 1],
    [0.06, 0, 0.06, 0.22, 0.72, 0.22],
    [0.06, 0, 0.78, 0.22, 0.72, 0.94],
  ],
  tr: true,
  snd: 'wood',
});
def(91, 'Mesa de bilhar', [T.billiard_b, T.billiard_side, T.billiard_side], 1.5, 'axe', 0, 90, {
  boxes: [
    [0, 0.72, 0, 1, 0.95, 1],
    [0.78, 0, 0.06, 0.94, 0.72, 0.22],
    [0.78, 0, 0.78, 0.94, 0.72, 0.94],
  ],
  tr: true,
  snd: 'wood',
});
def(92, 'TV de luxo', [T.darkwood, T.darkwood, T.tvlux_l], 0.6, 'pick', 0, 93, {
  boxes: [[0, 0, 0.44, 1, 1, 0.56]],
  tr: true,
  snd: 'glass',
});
def(93, 'TV de luxo', [T.darkwood, T.darkwood, T.tvlux_m], 0.6, 'pick', 0, 93, {
  boxes: [[0, 0, 0.44, 1, 1, 0.56]],
  tr: true,
  snd: 'glass',
});
def(94, 'TV de luxo', [T.darkwood, T.darkwood, T.tvlux_r], 0.6, 'pick', 0, 93, {
  boxes: [[0, 0, 0.44, 1, 1, 0.56]],
  tr: true,
  snd: 'glass',
});
def(95, 'Azulejo de piscina', T.pooltile, 1.5, 'pick', 0, 95);
def(96, 'Portão da garagem', T.garagedoor, 2, 'pick', 0, 96, { snd: 'stone' });
def(97, 'Heliponto', T.helipad, 2, 'pick', 0, 97);
Object.assign(B, {
  MARBLE: 86,
  DARKWOOD: 87,
  TOILET: 88,
  BATHTUB: 89,
  BILLIARD_A: 90,
  BILLIARD_B: 91,
  TVLUX_L: 92,
  TVLUX_M: 93,
  TVLUX_R: 94,
  POOLTILE: 95,
  GARAGEDOOR: 96,
  HELIPAD: 97,
});
